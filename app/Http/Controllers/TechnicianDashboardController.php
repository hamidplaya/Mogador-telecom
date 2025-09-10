<?php

namespace App\Http\Controllers;

use App\Models\Technician;
use Illuminate\Http\Request;

class TechnicianDashboardController extends Controller
{
    //
    public function stats($technicienId)
    {
        $technicien = Technician::with(['tasks.taskVehicles'])->findOrFail($technicienId);

        $totalTasks     = $technicien->tasks()->count();
        $totalHours     = $technicien->tasks()->sum('hours_worked');
        $totalCost      = $technicien->tasks()->sum('total_cost');

        // إذا عندك حقل status في المهام
        /*$tasksCompleted = $technicien->tasks()->where('status', 'Completed')->count();
        $tasksInProgress= $technicien->tasks()->where('status', 'In Progress')->count();
        $tasksPending   = $technicien->tasks()->where('status', 'Pending')->count();*/

        // عدد المركبات المستعملة
        $vehiclesUsed   = $technicien->tasks()
                            ->withCount('taskVehicles')
                            ->get()
                            ->sum('task_vehicles_count');

        return response()->json([
            'technicien'        => $technicien->name,
            'total_tasks'       => $totalTasks,
            'total_hours'       => $totalHours,
            'total_cost'        => $totalCost,
            /*'tasks_completed'   => $tasksCompleted,
            'tasks_in_progress' => $tasksInProgress,
            'tasks_pending'     => $tasksPending,*/
            'vehicles_used'     => $vehiclesUsed,
        ]);
    }
    /**
     * Display a listing of the Tasks BY ID technician.
     */
    public function tasks($technicienId)
    {

        $technician = Technician::with([
            'tasks.project',
            'tasks.creator',
            'tasks.taskVehicles.vehicle', // ← هادي كتجيب كل Vehicles المرتبطة بالمهمة
        ])->findOrFail($technicienId);

        return response()->json([
            'technician' => $technician,
            'tasks' => $technician->tasks,
        ]);

    }
}
