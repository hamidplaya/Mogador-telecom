<?php

namespace App\Http\Controllers;

use App\Models\Service;
use App\Models\Devis_Detail;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
            // --- 1️⃣ جلب الخدمات مع من أنشأها
        $query = Service::with('creator');

        // --- 2️⃣ البحث إن وجد
        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;
            $query->where('name', 'like', "%{$search}%");
        }

        // --- 3️⃣ جلب كل الخدمات
        $services = $query->orderBy('id', 'desc')->get();

        // --- 4️⃣ جمع الإحصائيات لكل خدمة
        $serviceStats = [];

        foreach ($services as $service) {
            // احسب عدد التفاصيل المرتبطة بالخدمة
            $details = \App\Models\Devis_Detail::where('item_type', 'Service')
                ->where('item_id', $service->id)
                ->get();

            $usageCount = $details->count(); // كم مرة استخدم في الديفيسات
            $totalQuantity = $details->sum('quantity');
            $totalRevenue = $details->sum('total_price');
            $averageUnitPrice = $details->avg('unit_price');

            $serviceStats[] = [
                'id' => $service->id,
                'name' => $service->name,
                'unit_cost' => $service->unit_cost,
                'creator' => $service->creator?->name,
                'usage_count' => $usageCount,
                'total_quantity' => $totalQuantity,
                'total_revenue' => $totalRevenue,
                'average_unit_price' => $averageUnitPrice,
            ];
        }

        // --- 5️⃣ إعادة النتيجة بصيغة JSON جاهزة للواجهة
        return response()->json($serviceStats);


    }
     /**
     * Display a listing of the deleted Services.
     */
    public function trashed()
    {
        return Service::onlyTrashed()->with('creator')->get();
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
                'unit_cost' => 'numeric|min:0',
            ]);

            // 2 إضافة الـ user الحالي (لو تستخدم auth)
            $validated['created_by'] = auth()->id();

            // 3 إنشاء العميل
            $service = Service::create($validated);

            return response()->json([
                'message' => 'Service created successfully!',
                'service' => $service,
            ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Service $service)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Service $service)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Service $service)
    {
        //
        //
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'unit_cost' => 'numeric|min:0',
        ]);

        $service->update($validated);

        return response()->json([
            'message' => 'Service updated successfully',
            'service' => $service,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Service $service)
    {
        try {
            // 🔍 التحقق إن كان هذا الـ Service مستخدم في devis__details
            $isUsed = Devis_Detail::where('item_type', 'Service')
                ->where('item_id', $service->id)
                ->exists();

            if ($isUsed) {
                return response()->json([
                    'message' => '❌ Ce service est déjà utilisé dans un devis et ne peut pas être supprimé.'
                ], 409);
            }

            // 🗑️ حذف نهائي (force delete) أو soft delete حسب احتياجك
            $service->forceDelete();

            return response()->json([
                'message' => '✅ Service supprimé avec succès.'
            ]);
        }
        catch (\Illuminate\Database\QueryException $e) {
            if ($e->getCode() === "23000") {
                // خطأ FK → عنده devis أو مصاريف مرتبطة
                return response()->json([
                    'errors' => "Impossible de supprimer ce service car il contient des données liées."
                ], 403);
            }

            return response()->json([
                'errors' => "Erreur lors de la suppression du Service.",
                'error'  => $e->getMessage()
            ], 500);
        }
    }
    /**
     * Restore the specified resource from storage.
     */
    public function restore($id)
    {
        $service = Service::withTrashed()->findOrFail($id);
        $service->restore();

        return response()->json([
            'message' => 'Service restored successfully.',
            'service' => $service
        ]);
    }
    /**
     * Permanently delete a trashed Service.
     */
    public function forceDelete($id)
    {
        $service = Service::onlyTrashed()->findOrFail($id);

        $service->forceDelete();

        return response()->json([
            'message' => 'Service permanently deleted.'
        ]);
    }
}
