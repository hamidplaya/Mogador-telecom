<?php

namespace App\Http\Controllers;

use App\Models\BankTransaction;
use Illuminate\Http\Request;

class BankTransactionController extends Controller
{
     /**
     * Display a listing of the resource.
     *
     * GET /api/bank-transactions
     * + فلترة:
     *   - bank_account_id
     *   - payment_id
     *   - date_from, date_to
     */
    public function index(Request $request)
    {
        $search = $request->query('search');
        $perPage = $request->query('per_page', 10);

        $query = BankTransaction::query()->with(['bankAccount', 'payment.invoice.devis.project.client', 'creator']);

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('type', 'LIKE', "%$search%")
                ->orWhere('reference', 'LIKE', "%$search%")
                ->orWhere('description', 'LIKE', "%$search%")
                ->orWhereHas('bankAccount', function ($q2) use ($search) {
                    $q2->where('name', 'LIKE', "%$search%")
                        ->orWhere('bank_name', 'LIKE', "%$search%")
                        ->orWhere('account_number', 'LIKE', "%$search%");
                })
                ->orWhereHas('payment', function ($q2) use ($search) {
                    $q2->where('method', 'LIKE', "%$search%")
                        ->orWhereHas('invoice', function ($q3) use ($search) {
                            $q3->where('number', 'LIKE', "%$search%");
                        });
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

    /**
     * Store a newly created resource in storage.
     *
     * POST /api/bank-transactions
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'bank_account_id'  => 'required|exists:bank_accounts,id',
            'payment_id'       => 'nullable|exists:payments,id',
            'transaction_date' => 'required|date',
            'type'             => 'required|in:credit,debit',
            'amount'           => 'required|numeric|min:0',
            'description'      => 'nullable|string|max:1000',
            'reference'        => 'nullable|string|max:255',
        ]);

        $validated['created_by'] = auth()->id();

        $transaction = BankTransaction::create($validated);

        // نرجعها مع العلاقات باش الفرونت يستافد مباشرة
        //$transaction->load(['bankAccount', 'payment.invoice', 'creator']);

        return response()->json([
            'message'     => 'Transaction créée avec succès.',
            'transaction' => $transaction,
        ], 201);
    }

    /**
     * Update the specified resource in storage.
     *
     * PUT/PATCH /api/bank-transactions/{banktransaction}
     */
    public function update(Request $request, BankTransaction $banktransaction)
    {
        $validated = $request->validate([
            'bank_account_id'  => 'sometimes|required|exists:bank_accounts,id',
            'payment_id'       => 'sometimes|nullable|exists:payments,id',
            'transaction_date' => 'sometimes|required|date',
            'type'             => 'sometimes|required|in:credit,debit',
            'amount'           => 'sometimes|required|numeric|min:0',
            'description'      => 'sometimes|nullable|string|max:1000',
            'reference'        => 'sometimes|nullable|string|max:255',
        ]);

        $banktransaction->update($validated);

        //$bankTransaction->load(['bankAccount', 'payment.invoice', 'creator']);

        return response()->json([
            'message'     => 'Transaction mise à jour avec succès.',
            'transaction' => $banktransaction,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     *
     * DELETE /api/bank-transactions/{banktransaction}
     */
    public function destroy(BankTransaction $banktransaction)
    {
        try {
            // حذف نهائي (force delete)
            $banktransaction->forceDelete();

            return response()->json([
                'message' => 'Transaction supprimée avec succès.',
            ]);
        } catch (\Illuminate\Database\QueryException $e) {
            // التحقق من خطأ الـ FK (SQLSTATE 23000)
            if ($e->getCode() === "23000") {
                return response()->json([
                    'message' => "Impossible de supprimer cette Transaction car il contient des donnees liés."
                ], 403); // 409 Conflict
            }

            // غير ذلك → رسالة عامة
            return response()->json([
                'message' => "Erreur lors de la suppression de Transaction.",
                'error'   => $e->getMessage()
            ], status: 500);
        }
    }
}
