<?php

namespace App\Http\Controllers;

use App\Models\ProjectTaskVehicle;
use App\Models\Technician;
use Illuminate\Http\Request;

class TechnicianController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {

        $query = Technician::with('creator')
            ->withCount('tasks') // عدد المهام
            ->withSum('tasks as total_hours', 'hours_worked') // مجموع الساعات
            ->withSum('tasks as total_cost', 'total_cost'); // مجموع التكلفة

        // 🔍 البحث بالاسم أو البريد أو الهاتف
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        // ⚙️ جلب النتيجة
        $technicians = $query->orderBy('id', 'desc')->get();

        // 📊 معلومات إضافية (عدد المركبات، آخر مشروع، الخ)
        $technicians->each(function ($tech) {
            $tech->vehicles_count = ProjectTaskVehicle::where('technician_id', $tech->id)->distinct('vehicle_id')->count('vehicle_id');

            // آخر مهمة (يمكن منها استخراج آخر مشروع)
            $lastTask = $tech->tasks()->with('project')->latest('task_date')->first();
            $tech->last_project = $lastTask?->project?->name ?? null;
            $tech->last_task_date = $lastTask?->task_date ?? null;
        });

        return response()->json($technicians);
    }
    /**
     * Display a listing of the deleted Technicians.
     */
    public function trashed()
    {
        return Technician::onlyTrashed()->with('creator')->get();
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
                'type_level' => 'required|in:junior,mid,senior',
                'phone' => 'nullable|string|size:10|unique:technicians,phone',
                'email' => 'nullable|email|max:60|unique:technicians,email',
                'address' => 'nullable|string',
            ]);

            // 2 إضافة الـ user الحالي (لو تستخدم auth)
            $validated['created_by'] = auth()->id();

            // 3 إنشاء Technician
            $technician = Technician::create($validated);

            return response()->json([
                'message' => 'Technician created successfully!',
                'technician' => $technician,
            ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Technician $technician)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Technician $technician)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Technician $technician)
    {
        //
        $validated = $request->validate([
            'name' => 'required|string|max:50',
            'type_level' => 'required|in:junior,mid,senior',
            'email' => 'nullable|email|max:60|unique:technicians,email,' . $technician->id,
            'phone' => 'nullable|string|size:10|unique:technicians,phone,' . $technician->id,
            'address' => 'nullable|string|max:255',
        ]);

        $technician->update($validated);

        return response()->json([
            'message' => 'technician updated successfully',
            'technician' => $technician,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Technician $technician)
    {
        //
        try {
            // حذف نهائي (force delete)
            $technician->forceDelete();

            return response()->json([
                'message' => 'Technician deleted (soft delete) successfully.'
            ]);
        } catch (\Illuminate\Database\QueryException $e) {
            if ($e->getCode() === "23000") {
                // خطأ FK → عندو devis أو مصاريف مرتبطة
                return response()->json([
                    'errors' => "Impossible de supprimer ce Technician car il contient des taches liées."
                ], 403); // Conflict
            }

            return response()->json([
                'errors' => "Erreur lors de la suppression du Technician.",
                'error'   => $e->getMessage()
            ], 500);
        }
    }
    /**
     * Restore the specified resource from storage.
     */
    public function restore($id)
    {
        $Technician = Technician::withTrashed()->findOrFail($id);
        $Technician->restore();

        return response()->json([
            'message' => 'Technician restored successfully.',
            'technician' => $Technician
        ]);
    }
    /**
     * Permanently delete a trashed client.
     */
    public function forceDelete($id)
    {
        $Technician = Technician::onlyTrashed()->findOrFail($id);

        $Technician->forceDelete();

        return response()->json([
            'message' => 'Technician permanently deleted.'
        ]);
    }
}
