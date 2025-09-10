<?php

namespace App\Http\Controllers;

use App\Models\Equipment;
use Illuminate\Http\Request;

class EquipmentController extends Controller
{
    /**
     * Display a listing of the resource.Equipment
     */
    public function index(Request $request)
    {
        //
        $query = Equipment::with('creator');

        // لو فيه باراميتر ?search=... نفّذ البحث
        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%");
            });
        }

        // رجّع النتيجة
        return $query->paginate($request->input('per_page', 10));
    }
    /**
     * Display a listing of the deleted Equipments.
     */
    public function trashed()
    {
        return Equipment::onlyTrashed()->with('creator')->get();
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
                'name' => 'required|string|max:255',
                'unit_cost' => 'required|numeric|min:0',
                'quantity' => 'required|integer|min:0',
            ]);

            // 2 إضافة الـ user الحالي (لو تستخدم auth)
            $validated['created_by'] = auth()->id();

            // 3 إنشاء العميل
            $equipment = Equipment::create($validated);

            return response()->json([
                'message' => 'Equipment created successfully!',
                'equipment' => $equipment,
            ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Equipment $equipment)
    {
        //
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'unit_cost' => 'required|numeric|min:0',
            'quantity' => 'required|integer|min:0',
        ]);

        $equipment->update($validated);

        return response()->json([
            'message' => 'Equipment updated successfully',
            'equipment' => $equipment,
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Equipment $equipment)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Equipment $equipment)
    {
        //
    }



    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Equipment $equipment)
    {
        //
         $equipment->delete();

        return response()->json([
            'message' => 'Equipment deleted (soft delete) successfully.'
        ]);
    }
    /**
     * Restore the specified resource from storage.
     */
    public function restore($id)
    {
        $equipment = Equipment::withTrashed()->findOrFail($id);
        $equipment->restore();

        return response()->json([
            'message' => 'Equipment restored successfully.',
            'equipment' => $equipment
        ]);
    }
    /**
     * Permanently delete a trashed equipment.
     */
    public function forceDelete($id)
    {
        $equipment = Equipment::onlyTrashed()->findOrFail($id);

        $equipment->forceDelete();

        return response()->json([
            'message' => 'Equipment permanently deleted.'
        ]);
    }
}
