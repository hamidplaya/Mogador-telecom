<?php

namespace App\Http\Controllers;

use App\Models\Devis_Detail;
use App\Models\Equipment;
use Illuminate\Http\Request;

class EquipmentController extends Controller
{
    /**
     * Display a listing of the resource.Equipment
     */
    public function index(Request $request)
    {
            // --- 1️⃣ تحميل المعدات مع المنشئ
        $query = Equipment::with('creator');

        // --- 2️⃣ البحث إذا تم تمريره
        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%");
            });
        }

        // --- 3️⃣ جلب جميع المعدات
        $equipments = $query->orderBy('id', 'desc')->get();

        // --- 4️⃣ تجميع الإحصائيات
        $equipmentStats = [];

        foreach ($equipments as $equipment) {
            $details = \App\Models\Devis_Detail::where('item_type', 'Equipment')
                ->where('item_id', $equipment->id)
                ->get();

            $usageCount = $details->count(); // كم مرة استُخدم
            $totalQuantity = $details->sum('quantity'); // الكمية الإجمالية
            $totalRevenue = $details->sum('total_price'); // مجموع الأسعار
            $averageUnitPrice = $details->avg('unit_price'); // متوسط سعر الوحدة

            $equipmentStats[] = [
                'id' => $equipment->id,
                'name' => $equipment->name,
                'unit_cost' => $equipment->unit_cost,
                'quantity' => $equipment->quantity,
                'creator' => $equipment->creator?->name,
                'usage_count' => $usageCount,
                'total_quantity' => $totalQuantity,
                'total_revenue' => $totalRevenue,
                'average_unit_price' => $averageUnitPrice,
            ];
        }
        return response()->json($equipmentStats);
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
                'unit_cost' => 'nullable|numeric|min:0',
                'quantity' => 'nullable|numeric|min:0',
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
            'unit_cost' => 'nullable|numeric|min:0',
            'quantity' => 'nullable|numeric|min:0',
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
        try {
            // 🔍 التحقق إن كان هذا الـ Equipment مستخدم في devis__details
            $isUsed = Devis_Detail::where('item_type', 'Equipment')
                ->where('item_id', $equipment->id)
                ->exists();

            if ($isUsed) {
                return response()->json([
                    'message' => '❌ Cette equipment est déjà utilisé dans un devis et ne peut pas être supprimé.'
                ], 409);
            }

            // 🗑️ حذف نهائي (force delete) أو soft delete حسب احتياجك
            $equipment->forceDelete();

            return response()->json([
                'message' => '✅ Equipment supprimé avec succès.'
            ]);
        }
        catch (\Illuminate\Database\QueryException $e) {
            if ($e->getCode() === "23000") {
                // خطأ FK → عنده devis أو مصاريف مرتبطة
                return response()->json([
                    'errors' => "Impossible de supprimer Cette equipment car il contient des données liées."
                ], 403);
            }

            return response()->json([
                'errors' => "Erreur lors de la suppression du equipment.",
                'error'  => $e->getMessage()
            ], 500);
        }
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
