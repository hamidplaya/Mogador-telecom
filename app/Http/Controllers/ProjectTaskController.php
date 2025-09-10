<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectTask;
use App\Models\ProjectTaskVehicle;
use App\Services\ProjectCostService;
use Illuminate\Http\Request;

class ProjectTaskController extends Controller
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

        // جلب المهام الخاصة بالمشروع مع بيانات الفني المرتبط بكل مهمة
        $Tasks = ProjectTask::with('technician', 'taskVehicles.vehicle')->where('project_id', $projectId)->get();

        ProjectCostService::updateProjectCosts($projectId);

        return response()->json([
            'project' => $project,
            'Tasks' => $Tasks,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
        $validated = $request->validate([
            'project_id' => 'required|exists:projects,id',
            'technician_id' => 'required|exists:technicians,id',
            'task_date' => 'required|date',
            'description' => 'nullable|string|max:500',
            'hours_worked' => 'required|numeric|min:0',
            'hourly_rate' => 'required|numeric|min:0',
        ]);

        // التحقق من شروط المشروع
        $project = Project::with('devis')->findOrFail($request->project_id);

        // الشرط 1: لازم يكون عندو Devis Approved
        if ($project->devis()->where('status', 'Approved')->count() === 0) {
            return response()->json([
                'errors' => '❌ لا يمكن إضافة مهمة. المشروع ليس عنده أي Devis مقبول.',
            ], 422);
        }

        // الشرط 2: لازم يكون المشروع In Progress
        if ($project->status !== 'In Progress') {
            return response()->json([
                'errors' => '❌ لا يمكن إضافة مهمة. المشروع ليس في حالة In Progress.',
            ], 422);
        }

        $validated['total_cost'] = $validated['hours_worked'] * $validated['hourly_rate'];
        $validated['created_by'] = auth()->id();

        $task = ProjectTask::create($validated);

        // إذا وُجد vehicle_id، اربط المهمة بالمركبة
        if ($request->filled('vehicle_id')) {
            ProjectTaskVehicle::create([
                'project_task_id' => $task->id,
                'vehicle_id' => $request->vehicle_id,
                'technician_id' => $request->technician_id,
                'created_by' => $validated['created_by'],
            ]);
        }

        ProjectCostService::updateProjectCosts($request->project_id);

        return response()->json(['message' => 'Tâche ajoutée avec succès']);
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
    public function update(Request $request, ProjectTask $projectTask)
    {
        //
        $validated = $request->validate([
            'technician_id' => ['required', 'exists:technicians,id'],
            'task_date' => ['required', 'date'],
            'project_id' => ['required', 'exists:projects,id'],
            'description' => ['nullable', 'string'],
            'hours_worked' => ['required', 'numeric', 'min:0'],
            'hourly_rate' => ['required', 'numeric', 'min:0'],
            'total_cost' => ['required', 'numeric', 'min:0'],
        ]);

            // جلب المشروع المرتبط بالمهمة
        $project = Project::with('devis')->findOrFail($request->project_id);

        // الشرط 1: لازم يكون عنده Devis Approved
        if ($project->devis()->where('status', 'Approved')->count() === 0) {
            return response()->json([
                'errors' => '❌ لا يمكن تعديل المهمة. المشروع ليس عنده أي Devis مقبول.',
            ], 422);
        }

        // الشرط 2: لازم يكون المشروع In Progress
        if ($project->status !== 'In Progress') {
            return response()->json([
                'errors' => '❌ لا يمكن تعديل المهمة. المشروع ليس في حالة In Progress.',
            ], 422);
        }


        $projectTask->update($validated);

        // تحديث/إضافة في جدول project_task_vehicles
        $existing = ProjectTaskVehicle::where('project_task_id', $projectTask->id)->first();

        if ($request->filled('vehicle_id')) {
            // تحديث أو إنشاء سجل المركبة
            if ($existing) {
                if ($existing->vehicle_id != $request->vehicle_id) {
                    $existing->update([
                        'vehicle_id' => $request->vehicle_id,
                        'technician_id' => $request->technician_id,
                    ]);
                }
            } else {
                ProjectTaskVehicle::create([
                    'project_task_id' => $projectTask->id,
                    'vehicle_id' => $request->vehicle_id,
                    'technician_id' => $request->technician_id,
                    'created_by' => auth()->id(),
                ]);
            }
        } elseif ($existing) {
            // إذا لم يتم إرسال vehicle_id وتم إيجاد سجل → احذف نهائيًا
            $existing->forceDelete();
        }

        ProjectCostService::updateProjectCosts($request->project_id);


        return response()->json([
            'message' => 'Project Task mis à jour avec succès!',
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(ProjectTask $projectTask)
    {
        //
        $projectId = $projectTask->project_id;
        $projectTask->forceDelete();

        ProjectCostService::updateProjectCosts($projectId);

        return response()->json([
            'message' => 'Task deleted successfully.',
        ]);
    }
}
