<?php

namespace App\Http\Controllers;

use App\Models\Service;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        //Services
        $query = Service::with('creator');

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
                'unit_cost' => 'required|numeric|min:0',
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
            'unit_cost' => 'required|numeric|min:0',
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
        //
        $service->delete();

        return response()->json([
            'message' => 'Service deleted (soft delete) successfully.'
        ]);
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
