<?php

namespace App\Http\Controllers;

use App\Models\BankAccount;
use Illuminate\Http\Request;

class BankAccountController extends Controller
{
    public function index(Request $request)
    {
        // تقدر تزيد pagination/filters حسب الحاجة
        $search = $request->query('search');
        $perPage = $request->query('per_page', 10);

        $query = BankAccount::query()->with('creator');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%$search%")
                   ->orWhere('bank_name', 'LIKE', "%$search%")
                   ->orWhere('account_number', 'LIKE', "%$search%");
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

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'           => 'required|string|max:255',
            'bank_name'      => 'required|string|max:255',
            'account_number' => 'required|string|max:255',
            'currency'       => 'nullable|string|max:10',
            'opening_balance'=> 'nullable|numeric',
            'is_active'      => 'nullable|boolean',
        ]);
        $validated['created_by'] = auth()->id();

        // 2) Create the record
        $bankAccount = BankAccount::create([
            'name'               => $validated['name'],
            'bank_name'          => $validated['bank_name'],
            'account_number'     => $validated['account_number'], // في البداية المتبقي = المبلغ المعطى
            'currency'           => $validated['currency']?? "MAD",
            'created_by'         => $validated['created_by'],
            'opening_balance'    => $validated['opening_balance'] ?? 0,
            'is_active'          => $validated['is_active'] ?? 1,
        ]);

        // 3) Response
        return response()->json([
            'message' => 'Compte bancaire created successfully',
            'data' => $bankAccount
        ], 201);
    }

    public function update(Request $request, BankAccount $bankaccount)
    {
        $validated = $request->validate([
            'name'           => 'sometimes|required|string|max:255',
            'bank_name'      => 'sometimes|required|string|max:255',
            'account_number' => 'sometimes|required|string|max:255',
            'currency'       => 'sometimes|nullable|string|max:10',
            'opening_balance'=> 'sometimes|nullable|numeric',
            'is_active'      => 'sometimes|boolean',
        ]);

        $bankaccount->update($validated);

        return response()->json(['message' => 'Compte bancaire mise à jour avec succès.']);
    }

    public function destroy(BankAccount $bankaccount)
    {
        try {
            // حذف نهائي (force delete)
            $bankaccount->forceDelete();

            return response()->json([
                'message' => 'Compte bancaire supprimée avec succès.',
            ]);
        } catch (\Illuminate\Database\QueryException $e) {
            // التحقق من خطأ الـ FK (SQLSTATE 23000)
            if ($e->getCode() === "23000") {
                return response()->json([
                    'message' => "Impossible de supprimer ce Compte bancaire car il contient des paiments liés."
                ], 403); // 409 Conflict
            }

            // غير ذلك → رسالة عامة
            return response()->json([
                'message' => "Erreur lors de la suppression de Compte bancaire.",
                'error'   => $e->getMessage()
            ], status: 500);
        }
    }
}
