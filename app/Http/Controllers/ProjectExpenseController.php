<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectExpense;
use App\Services\AdvanceService;
use App\Services\ProjectCostService;
use Illuminate\Http\Request;

class ProjectExpenseController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {

        $projectId = $request->get('project_id');
        $search = $request->get('search');
        $perPage = $request->get('per_page', 10); // عدد العناصر في الصفحة الافتراضي = 10

        // ✅ قاعدة الاستعلام الأساسية
        //$query = ProjectExpense::with('project.client');
        $query = ProjectExpense::with(['project.client', 'advance.technician', 'fuelVouchers.vehicle']);
        // ✅ إذا أرسل project_id → جلب مصاريف المشروع المحدد
        if ($projectId) {
            $project = Project::find($projectId);

            if (!$project) {
                return response()->json([
                    'message' => "Projet non trouvé.",
                ], 404);
            }

            // جلب النفقات الخاصة بالمشروع
            $query = $query->where('project_id', $projectId);

            // تحديث تكاليف المشروع
            ProjectCostService::updateProjectCosts($projectId);
        }

        // ✅ فلترة بالبحث (اسم المشروع أو الوصف أو الملاحظات)
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('description', 'like', "%{$search}%")
                ->orWhere('type', 'like', "%{$search}%")
                ->orWhere('title', 'like', "%{$search}%")
                ->orWhereHas('project', function ($p) use ($search) {
                    $p->where('name', 'like', "%{$search}%")
                    ->orWhereHas('client', function ($p) use ($search) {
                        $p->where('name', 'like', "%{$search}%");
                    });
                })
                ->orWhereHas('advance', function ($a) use ($search) {
                    $a->where('note', 'like', "%{$search}%")
                        ->orWhereHas('technician', function ($t) use ($search) {
                            $t->where('name', 'like', "%{$search}%");
                        });
                });
            });
        }
        // ✅ ترتيب من الأحدث إلى الأقدم
        $query->orderBy('created_at', 'desc');

        // ✅ تنفيذ الاستعلام مع pagination
        $expenses = $query->paginate($perPage);
        // ✅ إذا لم توجد أي مصاريف
        if ($expenses->total() === 0 && isset($project)) {
            $expenses->setCollection(collect([
                ['project' => $project]
            ]));
        }

        return response()->json($expenses);

    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
        $validated = $request->validate([
            'project_id'   => 'required|exists:projects,id',
            'advance_id'   => 'nullable|exists:advances,id',
            'fuel_voucher_id'   => 'nullable|exists:fuel_vouchers,id',
            'type'         => 'required|in:Service,Equipment,Material,Transport,Other',
            'title'        => 'nullable|string|max:50',
            'description'  => 'nullable|string',
            'amount'       => 'required|numeric|min:0',
            'expense_date' => 'required|date',
        ]);
        // جلب المشروع مع الديفيس
        $project = Project::with('devis')->findOrFail($request->project_id);

        // 🔒 الشرط 1: خاص المشروع يكون عندو Devis Approved
        if ($project->devis()->where('status', 'Approved')->count() === 0) {
            return response()->json([
                'errors' => '❌ لا يمكن إضافة مصاريف. المشروع ليس عنده أي Devis مقبول.',
            ], 422);
        }

        // 🔒 الشرط 2: خاص المشروع يكون In Progress
        if ($project->status !== 'In Progress') {
            return response()->json([
                'errors' => '❌ لا يمكن إضافة مصاريف. المشروع ليس في حالة In Progress.',
            ], 422);
        }
        $validated['created_by'] = auth()->id();

        $expense = ProjectExpense::create($validated);
        // تحديث remaining للسلفة
        if ($request->advance_id) {
            AdvanceService::updateRemaining($request->advance_id);
        }

        ProjectCostService::updateProjectCosts($request->project_id);

        return response()->json([
            'message' => 'Dépense ajoutée avec succès.',
            'data' => $expense,
        ], 201);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, ProjectExpense $projectExpense)
    {
        //
        $validated = $request->validate([
            //'advance_id'   => 'nullable|exists:advances,id',
            'type'         => 'required|in:Service,Equipment,Material,Transport,Other',
            'title'        => 'nullable|string|max:50',
            'description'  => 'nullable|string',
            'amount'       => 'required|numeric|min:0',
            'expense_date' => 'required|date',
        ]);
        $advanceid = $projectExpense->advance_id;
        $projectExpense->update($validated);
        // تحديث remaining للسلفة
        if ($advanceid) {
            AdvanceService::updateRemaining($advanceid);
        }
        ProjectCostService::updateProjectCosts($request->project_id);

        return response()->json([
            'message' => 'Dépense mis à jour avec succès!',
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(ProjectExpense $projectExpense)
    {
        //
        $projectId = $projectExpense->project_id;
        $advanceid = $projectExpense->advance_id;
        $projectExpense->forceDelete();

        // تحديث remaining للسلفة
        if ($advanceid) {
            AdvanceService::updateRemaining($advanceid);
        }
        ProjectCostService::updateProjectCosts($projectId);

        return response()->json([
            'message' => 'Dépense deleted successfully.',
        ]);
    }
}
