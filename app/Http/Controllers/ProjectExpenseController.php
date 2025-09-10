<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectExpense;
use App\Services\ProjectCostService;
use Illuminate\Http\Request;

class ProjectExpenseController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        //
        // جلب project_id من الطلب
        $projectId = $request->get('project_id');

        // جلب المشروع مع التحقق من وجوده
        $project = Project::findOrFail($projectId);

        // جلب النفقات الخاصة بالمشروع
        $expenses = ProjectExpense::where('project_id', $projectId)->get();

        ProjectCostService::updateProjectCosts($projectId);

        return response()->json([
            'project' => $project,
            'ProjectExpense' => $expenses,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
        $validated = $request->validate([
            'project_id'   => 'required|exists:projects,id',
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

        ProjectCostService::updateProjectCosts($request->project_id);

        return response()->json([
            'message' => 'Dépense ajoutée avec succès.',
            'data' => $expense,
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, ProjectExpense $projectExpense)
    {
        //
        $validated = $request->validate([
            'type'         => 'required|in:Service,Equipment,Material,Transport,Other',
            'title'        => 'nullable|string|max:50',
            'description'  => 'nullable|string',
            'amount'       => 'required|numeric|min:0',
            'expense_date' => 'required|date',
        ]);

        $projectExpense->update($validated);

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
        $projectExpense->forceDelete();

        ProjectCostService::updateProjectCosts($projectId);

        return response()->json([
            'message' => 'Dépense deleted successfully.',
        ]);
    }
}
