<?php

namespace App\Http\Controllers;

use App\Models\Advance;
use Illuminate\Http\Request;

class AdvanceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $search = $request->query('search');
        $perPage = $request->query('per_page', 10);

        $query = Advance::query()->with('creator', 'technician');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('note', 'LIKE', "%$search%")
                   ->orWhere('status', 'LIKE', "%$search%")
                ->orWhereHas('technician', function ($q2) use ($search) {
                    $q2->where('name', 'LIKE', "%$search%");
                });
            });
        }
        // ⚡ إذا كان per_page = all → رجّع جميع السجلات بدون paginate
        if ($perPage === 'all') {
            return response()->json([
                'data' => $query->orderBy('id', 'DESC')->get(),
                'current_page' => 1,
                'last_page' => 1,
                'per_page' => 'all',
                'total' => $query->count(),
            ]);
        }
        return response()->json(
            $query->orderBy('id', 'DESC')->paginate($perPage)
        );
    }

    public function updateStatus(Request $request, Advance $advance)
    {
        $validated = $request->validate([
            'status' => 'required|string|in:open,closed',
        ]);

        if ($validated['status'] === 'closed' && $advance->expenses()->count() === 0) {
            return response()->json([
                'errors' => 'Impossible de Clôturée une Avance vide (sans depenses).'
            ], 422);
        }

        // ✅ إذا كلشي OK → حدث الحالة
        $advance->update([
            'status' => $validated['status'],
        ]);

        return response()->json([
            'message' => 'Status updated successfully',
            'status' => $advance->status,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // 1) Validate request data
        $validated = $request->validate([
            'technician_id' => 'required|exists:technicians,id',
            'date'          => 'required|date',
            'amount_given'  => 'required|numeric|min:1',
            'note'          => 'nullable|string|max:500',
        ]);
        // 2 إضافة الـ user الحالي (لو تستخدم auth)
            $validated['created_by'] = auth()->id();
        // 2) Create the record
        $advance = Advance::create([
            'technician_id' => $validated['technician_id'],
            'amount_given'  => $validated['amount_given'],
            'remaining'     => $validated['amount_given'], // في البداية المتبقي = المبلغ المعطى
            'date'          => $validated['date'],
            'status'        => 'open',
            'created_by'    => $validated['created_by'],
            'note'          => $validated['note'] ?? null,
        ]);

        // 3) Response
        return response()->json([
            'message' => 'Advance created successfully',
            'data' => $advance
        ], 201);
    }
    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Advance $advance)
    {
        $validated = $request->validate([
            'technician_id' => 'required|exists:technicians,id',
            'amount_given'  => 'required|numeric|min:0',
            'date'          => 'required|date',
            'note'          => 'nullable|string|max:255',
        ]);

        $advance->update($validated);

        return response()->json(['message' => 'Avance mise à jour avec succès.']);
    }
    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }



    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Advance $advance)
    {
        try {
            // حذف نهائي (force delete)
            $advance->forceDelete();

            return response()->json([
                'message' => 'Avance supprimée avec succès.',
            ]);
        } catch (\Illuminate\Database\QueryException $e) {
            // التحقق من خطأ الـ FK (SQLSTATE 23000)
            if ($e->getCode() === "23000") {
                return response()->json([
                    'message' => "Impossible de supprimer cette Avance car il contient des projets liés."
                ], 403); // 409 Conflict
            }

            // غير ذلك → رسالة عامة
            return response()->json([
                'message' => "Erreur lors de la suppression de l'avance.",
                'error'   => $e->getMessage()
            ], status: 500);
        }
    }
}
