<?php

namespace App\Http\Controllers;

use App\Models\ProjectTask;
use App\Models\ProjectTaskVehicle;
use App\Models\Vehicle;
use Illuminate\Http\Request;

class VehicleDashboardController extends Controller
{
    /**
     * Display a listing of the stats BY ID vehicle.
     */
    public function stats($vehicleId)
    {

        $vehicle = Vehicle::with(['creator'])->findOrFail($vehicleId);

        // عدد المهام اللي استعملت فيها هاد السيارة
        $totalTasks = ProjectTaskVehicle::where('vehicle_id', $vehicleId)->count();

        // عدد المشاريع المختلفة اللي دخلت فيها هاد السيارة
        $totalProjects = ProjectTaskVehicle::where('vehicle_id', $vehicleId)
            ->with('task')
            ->get()
            ->pluck('task.project_id')
            ->unique()
            ->count();

        // عدد الفنيين اللي استعملوها
        $totalTechnicians = ProjectTaskVehicle::where('vehicle_id', $vehicleId)
            ->pluck('technician_id')
            ->unique()
            ->count();

        // مجموع الساعات اللي تخدّمت فيها (من المهام المرتبطة)
        $totalHours = ProjectTask::whereIn('id',
                            ProjectTaskVehicle::where('vehicle_id', $vehicleId)
                            ->pluck('project_task_id')
                        )->sum('hours_worked');

        return response()->json([
            'vehicle' => $vehicle->name,
            'license_plate' => $vehicle->license_plate,
            'description' => $vehicle->description,
            'total_tasks' => $totalTasks,
            'total_projects' => $totalProjects,
            'total_technicians' => $totalTechnicians,
            'total_hours' => $totalHours,
        ]);
    }
    /**
     * Display a listing of the Tasks BY ID vehicle.
     */
    public function tasks($vehicleId)
    {

        // نجيب السيارة مع جميع المهام المرتبطة بها
        $vehicle = Vehicle::with([
            'taskVehicles.task.project',   // المشروع المرتبط بالمهمة
            'taskVehicles.task.creator',   // الشخص اللي أنشأ المهمة
            'taskVehicles.task.technician' // الفني المسؤول
        ])->findOrFail($vehicleId);

        // نجمع المهام من خلال العلاقة الوسيطة taskVehicles
        $tasks = $vehicle->taskVehicles->map(function ($tv) {
            return $tv->task;
        });

        return response()->json([
            'vehicle' => $vehicle,
            'tasks'   => $tasks,
        ]);

    }
}
