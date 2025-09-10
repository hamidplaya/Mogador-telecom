<?php

namespace App\Http\Controllers;

use App\Models\Vehicle;
use Illuminate\Http\Request;

class VehicleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        //
        $query = Vehicle::with('creator');

        // لو فيه باراميتر ?search=... نفّذ البحث
        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                ->orWhere('license_plate', 'like', "%{$search}%");
            });
        }

        // رجّع النتيجة
        //return $query->get();
        return $query->paginate($request->input('per_page', 10));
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
        $vehicle->delete();

        return response()->json([
            'message' => 'Vehicle deleted (soft delete) successfully.'
        ]);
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
