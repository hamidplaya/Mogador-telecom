<?php

namespace App\Http\Controllers;

use App\Models\Client;
use Illuminate\Http\Request;

class ClientController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        //return Client::all();
        //return Client::with('creator')->get();
         // جملة البداية
        $query = Client::with('creator');

        // لو فيه باراميتر ?search=... نفّذ البحث
        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->orWhere('phone', 'like', "%{$search}%")
                ->orWhere('address', 'like', "%{$search}%");
            });
        }

        // رجّع النتيجة
        //return $query->get();
        return $query->paginate($request->input('per_page', 10));
    }
    /**
     * Display a listing of the deleted clients.
     */
    public function trashed()
    {
        return Client::onlyTrashed()->with('creator')->get();
    }
    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
            // 1 التحقق من المدخلات
            $validated = $request->validate([
                'name' => 'required|string|max:50',
                'phone' => 'nullable|string|size:10|unique:clients,phone',
                'address' => 'nullable|string',
                'email' => 'required|email|max:60|unique:clients,email',
            ]);

            // 2 إضافة الـ user الحالي (لو تستخدم auth)
            $validated['created_by'] = auth()->id();

            // 3 إنشاء العميل
            $client = Client::create($validated);

            return response()->json([
                'message' => 'Client created successfully!',
                'client' => $client,
            ]);
        /* return $request ;*/
    }

    /**
     * Display the specified resource.
     */
    public function show(Client $client)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Client $client)
    {
        //
        $validated = $request->validate([
            'name' => 'required|string|max:50',
            'email' => 'required|email|max:60|unique:clients,email,' . $client->id,
            'phone' => 'nullable|string|unique:clients,phone,' . $client->id,
            'address' => 'nullable|string|max:255',
        ]);

        $client->update($validated);

        return response()->json([
            'message' => 'Client updated successfully',
            'client' => $client,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Client $client)
    {
        //
        $client->delete();

        return response()->json([
            'message' => 'Client deleted (soft delete) successfully.'
        ]);
    }
    /**
     * Restore the specified resource from storage.
     */
    public function restore($id)
    {
        $client = Client::withTrashed()->findOrFail($id);
        $client->restore();

        return response()->json([
            'message' => 'Client restored successfully.',
            'client' => $client
        ]);
    }
    /**
     * Permanently delete a trashed client.
     */
    public function forceDelete($id)
    {
        $client = Client::onlyTrashed()->findOrFail($id);

        $client->forceDelete();

        return response()->json([
            'message' => 'Client permanently deleted.'
        ]);
    }
}
