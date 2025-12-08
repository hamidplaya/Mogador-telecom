<?php

namespace App\Http\Controllers;

use App\Models\FuelVoucher;
use App\Models\FuelVoucherProjectExpense;
use App\Models\ProjectExpense;
use App\Models\ProjectTaskVehicle;
use App\Services\ProjectCostService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FuelVoucherProjectExpenseController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * GET /fuel-voucher-project-expenses
     * optional filters:
     *   ?fuel_voucher_id=1
     *   ?project_id=10
     */

    public function index(FuelVoucher $fuelvoucher)
    {
        // تحميل العلاقات
        // نحمّل المصاريف المرتبطة بالبون + المشروع
        $fuelvoucher->load([
            'vehicle',
            'projectExpenses.project.client', // باش يجيب معلومات المشروع مع المصروف
        ]);

        return response()->json([
            'fuelVoucher' => $fuelvoucher,
            'expenses'    => $fuelvoucher->projectExpenses, // الاسم الصحيح للعلاقة
        ]);
    }
    public function store(Request $request)
    {
        if ($request->has('items') && is_array($request->items)) {
            $validated = $request->validate([
                'fuel_voucher_id'    => 'required|exists:fuel_vouchers,id',
                'type'               => 'required|in:Service,Equipment,Material,Transport,Other',
                'title'              => 'nullable|string|max:50',
                'description'        => 'nullable|string',
                'expense_date'       => 'required|date',
                'items'              => 'required|array|min:1',
                'items.*.project_id' => 'required|exists:projects,id',
                'items.*.amount'     => 'required|numeric|min:0',
            ]);

            $fuelVoucher = FuelVoucher::with('projectExpenses')->findOrFail($validated['fuel_voucher_id']);

            $alreadyAllocated = $fuelVoucher->projectExpenses->sum('amount');
            $totalNew         = collect($validated['items'])->sum('amount');
            $voucherTotal     = $fuelVoucher->total_amount;

            if ($alreadyAllocated + $totalNew > $voucherTotal + 0.0001) {
                return response()->json([
                    'message' => 'Le montant total des dépenses dépasse le montant du Bon.',
                ], 422);
            }

            $userId = auth()->id();

            DB::transaction(function () use ($validated, $fuelVoucher, $alreadyAllocated, $totalNew, $voucherTotal, $userId) {
                foreach ($validated['items'] as $item) {
                    $expense = ProjectExpense::create([
                        'project_id'      => $item['project_id'],
                        'advance_id'      => null,
                        'fuel_voucher_id' => $validated['fuel_voucher_id'],
                        'type'            => $validated['type'],
                        'title'           => $validated['title'] ?? 'Bon de carburant',
                        'description'     => $validated['description'] ?? 'Répartition bon de carburant',
                        'amount'          => $item['amount'],
                        'expense_date'    => $validated['expense_date'],
                        'created_by'      => $userId,
                    ]);

                    // تحديث تكلفة المشروع
                    ProjectCostService::updateProjectCosts($expense->project_id);
                }

                $newAllocated = $alreadyAllocated + $totalNew;

                $fuelVoucher->update([
                    'is_finished' => ($newAllocated >= $voucherTotal - 0.0001),
                ]);
            });

            return response()->json([
                'message' => 'Dépenses de bon de carburant ajoutées avec succès.',
            ], 201);
        }

        // حالة مصروف واحد
        $validated = $request->validate([
            'project_id'      => 'required|exists:projects,id',
            'fuel_voucher_id' => 'nullable|exists:fuel_vouchers,id',
            'type'            => 'required|in:Service,Equipment,Material,Transport,Other',
            'title'           => 'nullable|string|max:50',
            'description'     => 'nullable|string',
            'amount'          => 'required|numeric|min:0',
            'expense_date'    => 'required|date',
        ]);

        $validated['created_by'] = auth()->id();

        DB::transaction(function () use ($validated) {
            $expense = ProjectExpense::create($validated);

            if ($expense->fuel_voucher_id) {
                $fuelVoucher   = FuelVoucher::with('projectExpenses')->find($expense->fuel_voucher_id);
                $allocated     = $fuelVoucher->projectExpenses->sum('amount');
                $voucherTotal  = $fuelVoucher->total_amount;

                $fuelVoucher->update([
                    'is_finished' => ($allocated >= $voucherTotal - 0.0001),
                ]);
            }

            ProjectCostService::updateProjectCosts($validated['project_id']);
        });

        return response()->json([
            'message' => 'Dépense ajoutée avec succès.',
        ], 201);
    }

    public function update(Request $request, ProjectExpense $fuelvoucherprojectexpense)
    {
        $validated = $request->validate([
            'project_id'      => 'required|exists:projects,id',
            'fuel_voucher_id' => 'nullable|exists:fuel_vouchers,id',
            'type'            => 'required|in:Service,Equipment,Material,Transport,Other',
            'title'           => 'nullable|string|max:50',
            'description'     => 'nullable|string',
            'amount'          => 'required|numeric|min:0',
            'expense_date'    => 'required|date',
        ]);

        $fuelVoucher = $fuelvoucherprojectexpense->fuelVoucher;

        if (!$fuelVoucher) {
            // مصروف ما مرتبطش ببون
            $fuelvoucherprojectexpense->update($validated);
            ProjectCostService::updateProjectCosts($fuelvoucherprojectexpense->project_id);

            return response()->json(['message' => 'Dépense modifiée avec succès.']);
        }

        DB::transaction(function () use ($validated, $fuelvoucherprojectexpense, $fuelVoucher) {

            $oldAmount   = $fuelvoucherprojectexpense->amount;
            $difference  = $validated['amount'] - $oldAmount;

            // مجموع المصاريف بدون هذا المصروف
            $allocatedBefore = $fuelVoucher->projectExpenses()
                ->where('id', '<>', $fuelvoucherprojectexpense->id)
                ->sum('amount');

            $voucherTotal = $fuelVoucher->total_amount;

            if ($allocatedBefore + $validated['amount'] > $voucherTotal + 0.0001) {
                abort(response()->json([
                    'message' => 'Le montant total des dépenses dépasse le montant du Bon.',
                ], 422));
            }

            $fuelvoucherprojectexpense->update($validated);

            $newAllocated = $allocatedBefore + $validated['amount'];

            $fuelVoucher->update([
                'is_finished' => ($newAllocated >= $voucherTotal - 0.0001),
            ]);

            ProjectCostService::updateProjectCosts($fuelvoucherprojectexpense->project_id);
        });

        return response()->json(['message' => 'Dépense modifiée avec succès.']);
    }

    public function destroy(ProjectExpense $fuelvoucherprojectexpense)
    {
        $fuelVoucher = $fuelvoucherprojectexpense->fuelVoucher;
        $projectId   = $fuelvoucherprojectexpense->project_id;

        DB::transaction(function () use ($fuelvoucherprojectexpense, $fuelVoucher, $projectId) {

            $fuelvoucherprojectexpense->forceDelete();

            if ($fuelVoucher) {
                $newAllocated = $fuelVoucher->projectExpenses()->sum('amount');

                $fuelVoucher->update([
                    'is_finished' => ($newAllocated >= $fuelVoucher->total_amount - 0.0001),
                ]);
            }

            ProjectCostService::updateProjectCosts($projectId);
        });

        return response()->json(['message' => 'Dépense supprimée avec succès.']);
    }
     /**
     * رجّع المشاريع اللي استعملات فيها السيارة خلال فترة البون
     */
    public function projectsUsed(Request $request)
    {
        $vehicle_id = $request->get('vehicle_id');
        $startDate  = $request->get('startDate');
        $endDate    = $request->get('endDate');

        if (!$vehicle_id || !$startDate || !$endDate) {
            return response()->json([
                'message' => 'vehicle_id, startDate, endDate ضروريين',
            ], 422);
        }

        // نجيب المهام اللي استعملات فيها السيارة في الفترة المحددة
        $tasksVehicles = ProjectTaskVehicle::with(['vehicle', 'task.project.client'])
            ->where('vehicle_id', $vehicle_id)
            ->whereHas('task', function ($q) use ($startDate, $endDate) {
                $q->whereBetween('task_date', [$startDate, $endDate]);
            })
            ->get();

        // لو ماكاين والو
        if ($tasksVehicles->isEmpty()) {
            return response()->json([
                'projects'        => [],
                'tasks_vehicles'  => [],
            ]);
        }

        // نجمّعو حسب المشروع ونحسبو عدد المرات
        // project_id => [project, uses_count]
        $projectsData = [];

        foreach ($tasksVehicles as $tv) {
            $project = optional($tv->task)->project;

            if (!$project) {
                continue;
            }

            $projectId = $project->id;

            if (!isset($projectsData[$projectId])) {
                $projectsData[$projectId] = [
                    'id'          => $project->id,
                    'name'        => $project->name,
                    'code'        => $project->code,
                    'client'      => $project->client,   // object
                    'vehicle'     => $tv->vehicle,   // vehicle
                    'uses_count'  => 0,
                ];
            }

            $projectsData[$projectId]['uses_count']++;
        }

        // نرجعوهم كـ array values
        $projects = array_values($projectsData);

        return response()->json([
            'projects'        => $projects,
            'tasks_vehicles'  => $tasksVehicles,
        ]);
    }
}
