<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PaymentController extends Controller
{
    /**
     * Display a listing of Payments.
     */
    public function index(Request $request)
    {
            $query = Payment::with([
                'client',                 // 🔹 من جدول payments
                'invoice' => function ($q) {
                    $q->withSum('payments', 'amount'); // ✅ هنا نستخدم withSum داخل علاقة invoice
                },
                'invoice.devis.project.client',         // 🔹 من داخل الفاتورة
                'cheque',
                'bill',
                'bank',
                'transactions.bankAccount',
            ]);

            // 🔍 بحث عام في الحقول
            if ($search = $request->get('search')) {
                $query->where(function ($q) use ($search) {
                    $q->where('reference', 'like', "%$search%")
                    ->orWhere('method', 'like', "%$search%")
                    ->orWhere('amount', 'like', "%$search%")
                    ->orWhereHas('invoice', fn($i) => $i->where('number', 'like', "%$search%"))
                    ->orWhereHas('invoice.devis.project.client', fn($c) => $c->where('name', 'like', "%$search%"));

                });
            }
            // 🧾 فلترة حسب الفاتورة (invoice_id)
            if ($invoiceId = $request->get('invoice_id')) {
                $query->where('invoice_id', $invoiceId);
            }
            // 📄 Pagination
            $perPage = $request->get('per_page', 10);
            $payments = $query->orderBy('created_at', 'desc')->paginate($perPage);

            return response()->json($payments);

    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage payment.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'invoice_id'   => 'required|exists:invoices,id',
            'client_id'    => 'nullable|exists:clients,id',
            'amount'       => 'required|numeric|min:0.01',
            'payment_date' => 'required|date',
            'method'       => 'required|in:cash,bank,check,bill,card',
            'status'       => 'nullable|in:pending,confirmed,rejected',
            'reference'    => 'nullable|string|max:255',
            'note'         => 'nullable|string',
            'check_number' => 'nullable|string|max:255',
            'bank_name'    => 'nullable|string|max:255',
            'transaction_number' => 'nullable|string|max:255',
            'bill_number'  => 'nullable|string|max:255',
            'issue_date'   => 'nullable|date',
            'due_date'     => 'nullable|date',
            'transfer_date'=> 'nullable|date',
            'check_image'  => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
        ]);

        $invoice = Invoice::with(['devis.project.client'])->findOrFail($validated['invoice_id']);

        // ✅ حاول استخراج client_id إذا ما تبعثش
        if (empty($validated['client_id'])) {
            $validated['client_id'] = $invoice->client_id
                ?? $invoice->devis->first()?->project?->client_id
                ?? $invoice->devis->first()?->client_id;
        }

        // ✅ إذا لم يرسل المبلغ → اجعل المبلغ = total_amount للفاتورة
        if (empty($validated['amount'])) {
            $validated['amount'] = $invoice->total_amount;
        }

        // ✅ إنشاء الدفع
        $validated['created_by'] = auth()->id();

        $payment = Payment::create($validated);

        // ✅ إنشاء التفاصيل حسب نوع الدفع
        switch ($validated['method']) {
            case 'check':
                $checkData = $request->only(['check_number', 'bank_name', 'issue_date', 'due_date']);
                if (!empty($checkData['check_number'])) {
                    if ($request->hasFile('check_image')) {
                        $checkData['check_image'] = $request->file('check_image')->store('checks', 'public');
                    }
                    $payment->cheque()->create(array_merge($checkData, ['created_by' => auth()->id()]));
                    // تحديث reference تلقائيًا
                    $payment->update(['reference' => $checkData['check_number']]);
                }
                break;

            case 'bill':
                $billData = $request->only(['bill_number', 'issue_date', 'due_date']);
                if (!empty($billData['bill_number'])) {
                    $payment->bill()->create(array_merge($billData, ['created_by' => auth()->id()]));
                    $payment->update(['reference' => $billData['bill_number']]);
                }
                break;

            case 'bank':
                $bankData = $request->only(['bank_name', 'transaction_number', 'transfer_date']);
                if (!empty($bankData['transaction_number'])) {
                    $payment->bank()->create(array_merge($bankData, ['created_by' => auth()->id()]));
                    $payment->update(['reference' => $bankData['transaction_number']]);
                }
                break;
        }

        return response()->json([
            'message' => 'Paiement ajouté avec succès',
            'payment' => $payment->load(['invoice','client','cheque','bill','bank']),
        ], 201);
    }
    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Payment $payment)
    {
        $validated = $request->validate([
            'invoice_id'   => 'required|exists:invoices,id',
            'client_id'    => 'nullable|exists:clients,id',
            'amount'       => 'required|numeric|min:0.01',
            'payment_date' => 'required|date',
            'method'       => 'required|in:cash,bank,check,bill,card',
            'status'       => 'nullable|in:pending,confirmed,rejected',
            'reference'    => 'nullable|string|max:255',
            'note'         => 'nullable|string',
            'check_number' => 'nullable|string|max:255',
            'bank_name'    => 'nullable|string|max:255',
            'transaction_number' => 'nullable|string|max:255',
            'bill_number'  => 'nullable|string|max:255',
            'issue_date'   => 'nullable|date',
            'due_date'     => 'nullable|date',
            'transfer_date'=> 'nullable|date',
            //'check_image'  => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
        ]);

        $invoice = Invoice::with(['devis.project.client'])->findOrFail($validated['invoice_id']);

        // ✅ تأكيد وجود client_id
        if (empty($validated['client_id'])) {
            $validated['client_id'] = $invoice->client_id
                ?? $invoice->devis->first()?->project?->client_id
                ?? $invoice->devis->first()?->client_id;
        }

        // ✅ تحديث بيانات الدفع الأساسية
        $validated['updated_by'] = auth()->id();
        $payment->update($validated);

        // ✅ حذف التفاصيل القديمة إذا تغير نوع الدفع
        $oldMethod = $payment->getOriginal('method');
        if ($oldMethod !== $validated['method']) {
            if ($oldMethod === 'check' && $payment->cheque) $payment->cheque()->delete();
            if ($oldMethod === 'bill' && $payment->bill) $payment->bill()->delete();
            if ($oldMethod === 'bank' && $payment->bank) $payment->bank()->delete();
        }

        // ✅ إعادة إنشاء أو تحديث التفاصيل الجديدة
        switch ($validated['method']) {
            case 'check':
                $checkData = $request->only(['check_number', 'bank_name', 'issue_date', 'due_date']);
                if (!empty($checkData['check_number'])) {
                    // تحديث صورة الشيك
                    /*if ($request->hasFile('check_image')) {
                        // حذف القديم
                        if ($payment->cheque && $payment->cheque->check_image) {
                            Storage::disk('public')->delete($payment->cheque->check_image);
                        }
                        $checkData['check_image'] = $request->file('check_image')->store('checks', 'public');
                    }*/
                    if ($payment->cheque) {
                        $payment->cheque()->update($checkData);
                    } else {
                        $payment->cheque()->create(array_merge($checkData, ['created_by' => auth()->id()]));
                    }
                    $payment->update(['reference' => $checkData['check_number']]);
                }
                break;

            case 'bill':
                $billData = $request->only(['bill_number', 'issue_date', 'due_date']);
                if (!empty($billData['bill_number'])) {
                    if ($payment->bill) {
                        $payment->bill()->update($billData);
                    } else {
                        $payment->bill()->create(array_merge($billData, ['created_by' => auth()->id()]));
                    }
                    $payment->update(['reference' => $billData['bill_number']]);
                }
                break;

            case 'bank':
                $bankData = $request->only(['bank_name', 'transaction_number', 'transfer_date']);
                if (!empty($bankData['transaction_number'])) {
                    if ($payment->bank) {
                        $payment->bank()->update($bankData);
                    } else {
                        $payment->bank()->create(array_merge($bankData, ['created_by' => auth()->id()]));
                    }
                    $payment->update(['reference' => $bankData['transaction_number']]);
                }
                break;
        }

        return response()->json([
            'message' => 'Paiement mis à jour avec succès',
            'payment' => $payment->load(['invoice','client','cheque','bill','bank']),
        ]);
    }


    /**
     * Remove the specified resource from storage paiment.
     */
    public function destroy(Payment $payment)
    {
        //
        try {
                    // تحقق من الـ method واحذف العلاقة الخاصة بها أولاً
            switch ($payment->method) {
                case 'check':
                    if ($payment->cheque) {
                        $payment->cheque()->forceDelete();
                    }
                    break;
                case 'bank':
                    if ($payment->bank) {
                        $payment->bank()->forceDelete();
                    }
                    break;
                case 'bill':
                    if ($payment->bill) {
                        $payment->bill()->forceDelete();
                    }
                    break;
            }

            // احذف الـ Payment نفسه
            $payment->forceDelete();

            return response()->json([
                'message' => 'Payment supprimé avec succès.'
            ]);
        } catch (\Illuminate\Database\QueryException $e) {
            if ($e->getCode() === "23000") {
                // خطأ FK → عندو devis
                return response()->json([
                    'message' => "Impossible de supprimer cette facture car il contient des devis ou transactions liées."
                ], 403); // Conflict
            }

            return response()->json([
                'errors' => "Erreur lors de la suppression de facture.",
                'error'   => $e->getMessage()
            ], 500);
        }
    }
     public function checkPhoto(Request $request, Payment $payment)
    {
        $request->validate([
            'check_image' => ['required', 'image', 'max:2048'], // max 2MB
        ]);

        // حذف القديمة إن وجدت
        if ($payment->check_image) {
            Storage::disk('public')->delete($payment->check_image);
        }

        // حفظ الجديدة
        $path = $request->file('check_image')->store('checks', 'public');

        $payment->check_image = $path;
        $payment->save();

        return response()->json([
            'message' => 'Photo de cheque mise à jour avec succès.',
            'payment'    => $payment, // فيه profile_photo_url
        ]);
    }
}
