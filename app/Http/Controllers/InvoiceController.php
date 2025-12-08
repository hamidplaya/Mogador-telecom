<?php

namespace App\Http\Controllers;

use App\Models\Devis;
use App\Models\DevisInvoice;
use App\Models\Invoice;
use Illuminate\Http\Request;

class InvoiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {

        $query = Invoice::with(['devis.project.client'])
                        ->withSum('payments', 'amount'); // 🔹 يجلب مجموع المدفوعات

        // لو فيه باراميتر ?search=... نفّذ البحث
        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;


            $query->where(function ($q) use ($search) {
                $q->where('number', 'like', "%{$search}%") // رقم الفاتورة
                    ->orWhere('date', 'like', "%{$search}%")
                    ->orWhere('status', 'like', "%{$search}%")
                    ->orWhere('type', 'like', "%{$search}%")
                    // البحث برقم Devis
                    ->orWhereHas('devis', function ($q2) use ($search) {
                        $q2->where('number', 'like', "%{$search}%")
                            ->orWhereHas('project', function ($q3) use ($search) {
                                $q3->where('name', 'like', "%{$search}%")
                                    ->orWhereHas('client', function ($q4) use ($search) {
                                        $q4->where('name', 'like', "%{$search}%");
                                    });
                            });
                    });
            });
        }

        // رجّع النتيجة
        return $query->orderBy('created_at', 'desc')->paginate($request->input('per_page', 10));
    }
     //
    public function stats($invoiceId)
    {

        $invoice = Invoice::with([
            'devis.project.client',
            'payments' // جلب كل المدفوعات المرتبطة
        ])->findOrFail($invoiceId);

        $totalPaid = $invoice->payments->sum('amount');
        $remaining = $invoice->total_amount - $totalPaid;

        // تحديد حالة الدفع
        if ($totalPaid >= $invoice->total_amount) {
            $paymentStatus = 'paid';
        } elseif ($totalPaid > 0 && $totalPaid < $invoice->total_amount) {
            $paymentStatus = 'partial';
        } else {
            $paymentStatus = 'unpaid';
        }

        // جلب المشاريع المرتبطة
        $projects = $invoice->devis->pluck('project.name')->unique()->values();

        // اسم العميل
        $client = optional($invoice->devis->first()->project->client ?? null)->name;

        // آخر الفواتير لنفس العميل (5 فواتير فقط)
        $lastInvoices = [];
        if ($invoice->devis->first()?->project?->client_id) {
            $clientId = $invoice->devis->first()->project->client_id;
            $lastInvoices = Invoice::whereHas('devis.project', function($q) use ($clientId) {
                    $q->where('client_id', $clientId);
                })
                ->orderBy('date', 'desc')
                ->take(5)
                ->get(['id', 'number', 'total_amount']);
        }

        $stats = [
            'id'            => $invoice->id,
            'number'        => $invoice->number,
            'status'        => $invoice->status,
            'date'          => $invoice->date,
            'total_amount'  => $invoice->total_amount,
            'total_paid'    => $totalPaid,
            'remaining'     => $remaining,
            'payment_state' => $paymentStatus,
            'devis_count'   => $invoice->devis()->count(),
            'projects'      => $projects,
            'client'        => $client,
            'payments'      => $invoice->payments,      // كل المدفوعات
            'last_invoices' => $lastInvoices,           // آخر 5 فواتير للعميل
        ];

        return response()->json($stats);
    }
    /**
     * Display all relations of an invoice by ID.
     */
    public function relations($invoiceId)
    {

        $invoice = Invoice::with([
            'devis.project.client',
            'payments.cheque',   // علاقات الدفع
            'payments.bill',
            'payments.bank',
            //'payments.card'
        ])->findOrFail($invoiceId);

        return response()->json([
            'invoice'   => $invoice,
            'devis'     => $invoice->devis, // جميع الـ Devis المرتبطة
            'projects'  => $invoice->devis->pluck('project')->unique()->values(), // جميع المشاريع المرتبطة
            'clients'   => $invoice->devis->pluck('project.client')->unique()->values(), // جميع العملاء المرتبطين
            'payments'  => $invoice->payments, // 🔹 جميع المدفوعات المرتبطة بالفاتورة
        ]);
    }
    /**
     * Display all devis that are not attached to any invoice.
    */
    public function freeDevis()
    {
        // جلب جميع Devis اللي ما عندهاش أي فاتورة
        $devis = Devis::with('project.client')
            ->whereDoesntHave('invoices') // ما عندهاش أي علاقة في pivot
            ->get();

        return response()->json([
            'count' => $devis->count(),
            'free_devis' => $devis,
        ]);
    }
    public function attachDevis(Request $request, $invoiceId)
    {
        $request->validate([
            'devis_id' => 'required|exists:devis,id',
        ]);

        $invoice = Invoice::findOrFail($invoiceId);

        // تحقق أن الـ devis غير مرتبط مسبقاً
        $devis = Devis::where('id', $request->devis_id)
                    ->whereDoesntHave('invoices')
                    ->firstOrFail();

        $invoice->devis()->attach($devis->id, ['created_by' => auth()->id()]);

        // تحديث total_amount بعد الإضافة
        $invoice->refresh(); // تحديث العلاقة بعد الإضافة
        $invoice->total_amount = $invoice->devis->sum('total_amount');
        $invoice->save();

        return response()->json([
            'message' => "Devis {$devis->number} ajouté à la facture {$invoice->number}",
            'devis' => $devis,
        ]);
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

        $validated = $request->validate([
            'number' => 'required|string|unique:invoices,number',
            'date' => 'required|date',
            'total_amount' => 'required|numeric|min:0',
            'status' => 'required|string|in:Draft,Sent,Paid,Canceled',
            'type' => 'required|string|in:HT,TTC',
            'devis_id' => 'nullable|exists:devis,id',
            'devis_ids' => 'nullable|array',
            'devis_ids.*' => 'exists:devis,id',
        ]);

        $invoice = Invoice::create([
            'number' => $validated['number'],
            'date' => $validated['date'],
            'total_amount' => $validated['total_amount'],
            'status' => $validated['status'] ?? 'Draft',
            'type' => $validated['type'] ?? 'HT',
            'created_by' => auth()->id(),
        ]);

        // 🔹 دعم devis_id واحد
        if (!empty($validated['devis_id'])) {
            $invoice->devis()->attach($validated['devis_id'], [
                'created_by' => auth()->id(),
            ]);
        }

        // 🔹 دعم مصفوفة devis_ids
        if (!empty($validated['devis_ids'])) {
            $attachData = array_fill_keys($validated['devis_ids'], ['created_by' => auth()->id()]);
            $invoice->devis()->attach($attachData);
        }

        return response()->json([
            'message' => 'Invoice created successfully!',
            'invoice' => $invoice->load('devis'),
        ], 201);
    }
    /* * Get the latest invoice number. */
    public function latestNumber(Request $request)
    {
        $type = $request->type; // HT or TTC

        if (!in_array($type, ['HT', 'TTC'])) {
            return response()->json(['error' => 'invalid type'], 400);
        }

        // Prefix حسب النوع
        $prefix = $type === 'HT' ? 'HT-' : 'INV-';

        // استخرج الرقم الأخير من نفس النوع فقط
        $last = Invoice::where('type', $type)
            ->selectRaw("MAX(CAST(SUBSTRING(number, LENGTH('$prefix') + 1) AS UNSIGNED)) as max_number")
            ->first()
            ->max_number;

        $number = $last ? $last + 1 : 1;

        // HT-001 أو INV-001
        $result = $prefix . str_pad($number, 3, '0', STR_PAD_LEFT);

        return response()->json(['number' => $result]);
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
     * Update the specified resource in storage (invoice).
     */
    public function update(Request $request, string $id)
    {
         // ✅ التحقق من البيانات المرسلة
        $validated = $request->validate([
            'number'       => 'sometimes|string|max:255|unique:invoices,number,' . $id,
            'date'         => 'sometimes|date',
            'total_amount' => 'sometimes|numeric|min:0',
            'status' => 'required|string|in:Draft,Sent,Paid,Canceled',
            'type' => 'required|string|in:HT,TTC',
            'devis_ids'    => 'sometimes|array',        // لو حاب تحدث العلاقات
            'devis_ids.*'  => 'exists:devis,id',
        ]);

        // ✅ جلب الفاتورة
        $invoice = Invoice::findOrFail($id);

        // ✅ تحديث الفاتورة نفسها
        $invoice->update($validated);

        // ✅ تحديث العلاقات مع الـ devis (لو جاية في الريكويست)
        if ($request->has('devis_ids')) {
            $invoice->devis()->sync($request->devis_ids);
        }

        return response()->json([
            'message' => 'Invoice updated successfully.',
            'invoice' => $invoice->load(['devis.project.client'])
        ]);
    }
    public function updateStatus(Request $request, Invoice $invoice)
    {
        $validated = $request->validate([
            'status' => 'required|string|in:Draft,Sent,Paid,Canceled',
        ]);

        // ✅ إذا كلشي OK → حدث الحالة
        $invoice->update([
            'status' => $validated['status'],
        ]);


        return response()->json([
            'message' => 'Status updated successfully',
            'status' => $invoice->status,
        ]);
    }
    public function updateDate(Request $request, Invoice $invoice)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            // يمكن إضافة الحقول الأخرى إذا أردت تعديلها هنا أيضًا
        ]);

        $invoice->update($validated);

        return response()->json([
            'message' => 'Invoice updated successfully!',
            'invoice' => $invoice,
        ]);
    }
    /**
     * Remove the specified InoiceDevis.
     */
    public function destroyInoiceDevis(string $id)
    {
         // جلب الـ pivot record
        $pivot = DevisInvoice::findOrFail($id);
         // جلب الفاتورة المرتبطة
        //$invoice = $pivot->invoice()->with('payments')->first();
        $invoice = $pivot->invoice()->with('devis', 'payments')->first();

        // التحقق إن كانت الفاتورة تحتوي على paiements
        if ($invoice && $invoice->payments()->exists()) {
            return response()->json([
                'message' => "Impossible de détacher le devis #{$pivot->devis_id} de la facture #{$pivot->invoice_id} car elle contient déjà des paiements.",
            ], 403);
        }
        // حذف الربط
        $pivot->forceDelete();
         // تحديث total_amount للفاتورة بعد حذف الـ devis
        $invoice->refresh(); // لتحديث العلاقة بعد الحذف
        $newTotal = $invoice->devis->sum('total_amount'); // مجموع مبالغ جميع devis المتبقية
        $invoice->total_amount = $newTotal;
        $invoice->save();
        return response()->json([
            'message' => "Le devis #{$pivot->devis_id} a été détaché de la facture #{$pivot->invoice_id}",
        ]);
    }
    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Invoice $invoice)
    {

        try {
            // حذف الفاتورة نهائيًا
            $invoice->forceDelete();

            // فكّ الارتباط مع devis (pivot table)
            //$invoice->devis()->detach();

            return response()->json([
                'message' => 'la facture a ete supprimé définitivement avec succès.',
            ]);
        } catch (\Illuminate\Database\QueryException $e) {
            if ($e->getCode() === "23000") {
                // خطأ FK → عندو devis
                return response()->json([
                    'message' => "Impossible de supprimer cette facture car il contient des payments liées."
                ], 403); // Conflict
            }

            return response()->json([
                'errors' => "Erreur lors de la suppression de facture.",
                'error'   => $e->getMessage()
            ], 500);
        }
    }
}
