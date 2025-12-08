<?php

namespace App\Http\Controllers;

use App\Models\ProjectTaskVehicle;
use App\Models\Vehicle;
use Illuminate\Http\Request;

class VehicleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
            // --- 1️⃣ تحميل المركبات مع منشئها
        $query = Vehicle::with('creator');

        // --- 2️⃣ البحث إن وُجد
        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                ->orWhere('license_plate', 'like', "%{$search}%");
            });
        }

        // --- 3️⃣ جلب المركبات
        $vehicles = $query->orderBy('id', 'desc')->get();

        // --- 4️⃣ حساب الإحصائيات لكل مركبة
        $vehicleStats = [];

        foreach ($vehicles as $vehicle) {
            // كل المهام المرتبطة بالمركبة من جدول ProjectTaskVehicle
            $taskVehicles = ProjectTaskVehicle::with(['task.project', 'technician'])
                ->where('vehicle_id', $vehicle->id)
                ->get();

            $tasksCount = $taskVehicles->count(); // عدد المهام
            $uniqueTechnicians = $taskVehicles->pluck('technician_id')->unique()->count(); // عدد الفنيين المختلفين
            $uniqueProjects = $taskVehicles
                ->pluck('task.project_id')
                ->filter()
                ->unique()
                ->count(); // عدد المشاريع المختلفة

            // يمكنك إضافة حسابات إضافية هنا مثل المدة أو التكلفة إذا كانت متوفرة في task
            $vehicleStats[] = [
                'id' => $vehicle->id,
                'name' => $vehicle->name,
                'license_plate' => $vehicle->license_plate,
                'description' => $vehicle->description,
                'creator' => $vehicle->creator?->name,
                'tasks_count' => $tasksCount,
                'unique_technicians' => $uniqueTechnicians,
                'unique_projects' => $uniqueProjects,
            ];
        }

        // --- 5️⃣ إعادة البيانات بصيغة JSON
        return response()->json($vehicleStats);

    }
    /**
     * Display a listing of the deleted Vehicles.
     */
    public function trashed()
    {
        return Vehicle::onlyTrashed()->with('creator')->get();
    }
    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
        // 1 التحقق من المدخلات
            $validated = $request->validate([
                'name' => 'required|string|max:50',
                'license_plate' => 'nullable|string|max:25|unique:vehicles,license_plate',
                'description' => 'nullable|string',
            ]);

            // 2 إضافة الـ user الحالي (لو تستخدم auth)
            $validated['created_by'] = auth()->id();

            // 3 إنشاء العميل
            $Vehicle = Vehicle::create($validated);

            return response()->json([
                'message' => 'Vehicle created successfully!',
                'Vehicle' => $Vehicle,
            ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Vehicle $vehicle)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Vehicle $vehicle)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Vehicle $vehicle)
    {
        //
        $validated = $request->validate([
            'name' => 'required|string|max:50',
            'license_plate' => 'nullable|string|max:25|unique:vehicles,license_plate,' . $vehicle->id,
            'description' => 'nullable|string',
        ]);

        $vehicle->update($validated);

        return response()->json([
            'message' => 'Vehicle updated successfully',
            'vehicle' => $vehicle,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Vehicle $vehicle)
    {
        //
        try {
            // حذف نهائي (force delete)
            $vehicle->forceDelete();

            return response()->json([
                'message' => 'Vehicle deleted (soft delete) successfully.'
            ]);
        } catch (\Illuminate\Database\QueryException $e) {
            if ($e->getCode() === "23000") {
                // خطأ FK → عندو devis أو مصاريف مرتبطة
                return response()->json([
                    'errors' => "Impossible de supprimer ce Vehicle car il contient des taches liées."
                ], 403); // Conflict
            }

            return response()->json([
                'errors' => "Erreur lors de la suppression du Vehicle.",
                'error'   => $e->getMessage()
            ], 500);
        }
    }
    /**
     * Restore the specified resource from storage.
     */
    public function restore($id)
    {
        $Vehicle = Vehicle::withTrashed()->findOrFail($id);
        $Vehicle->restore();

        return response()->json([
            'message' => 'Vehicle restored successfully.',
            'Vehicle' => $Vehicle
        ]);
    }
    /**
     * Permanently delete a trashed Vehicle.
     */
    public function forceDelete($id)
    {
        $Vehicle = Vehicle::onlyTrashed()->findOrFail($id);

        $Vehicle->forceDelete();

        return response()->json([
            'message' => 'Vehicle permanently deleted.'
        ]);
    }

}
