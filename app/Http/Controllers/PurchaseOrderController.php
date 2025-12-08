<?php

namespace App\Http\Controllers;

use App\Models\Devis;
use App\Models\Devis_Detail;
use App\Models\Project;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class PurchaseOrderController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        //
        //$query = PurchaseOrder::with(['project.client', 'client', 'devis', 'creator']);
        $query = PurchaseOrder::with([
            'project.client',
            'client',
            'devis',
            'creator'
        ])->withCount('items');
        // فلترة حسب project_id إذا موجود
        if ($request->has('project_id')) {
            $query->where('project_id', $request->project_id);
        }
        // فلترة حسب client_id إذا موجود
        if ($request->has('client_id')) {
            $query->whereHas('client', function ($q) use ($request) {
                $q->where('id', $request->client_id);
            });
        }
        // لو فيه باراميتر ?search=... نفّذ البحث
        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('number', 'like', "%{$search}%")
                    ->orWhere('date', 'like', "%{$search}%")
                    ->orWhere('status', 'like', "%{$search}%")
                    ->orWhereHas('project', function ($q2) use ($search) {
                        $q2->where('name', 'like', "%{$search}%")
                            ->orWhereHas('client', function ($q3) use ($search) {
                                $q3->where('name', 'like', "%{$search}%");
                            });
                    });
            });
        }

        // رجّع النتيجة
        return $query->orderBy('created_at', 'desc')->paginate($request->input('per_page', 10));

    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'project_id' => 'required|exists:projects,id',
            'client_id'  => 'required|exists:clients,id',
            'devis_id'   => 'nullable|exists:devis,id',
            'number'     => 'required|string|unique:purchase_orders,number',
            'date'       => 'required|date',
            'tva_rate'    => 'nullable|numeric|min:0|max:100',
        ]);
        //  إضافة الـ user الحالي (لو تستخدم auth)
            $validated['created_by'] = auth()->id();
            // نحدد قواعد التحقق حسب وجود project_id أو client_id
            if ( $request->has('project_id') && $request->project_id ) {
                $project = Project::findOrFail($request->project_id);
            } else {

                // 2) إنشاء المشروع
                $project = Project::create([
                    'client_id'   => $validated['client_id'],
                    'name'        => $validated['name'],
                    'description' => $validated['description'] ?? null,
                    'created_by'  => $validated['created_by'],
                ]);
            }
            // 3) إنشاء الـ devis مربوط بالمشروع الجديد
            $PurchaseOrder = PurchaseOrder::create(attributes: [
                'project_id'   => $project->id,
                'client_id'   =>  $validated['client_id'],
                'number'       => $validated['number'],
                'total_ht'     => 0,            // مبدئياً
                'total_ttc'    => 0,            // مبدئياً
                'tva_rate'     => $validated['tva_rate'],  // أو نسبة افتراضية
                'date'         => $validated['date'],
                'created_by'   => $validated['created_by'],
            ]);

            return response()->json([
                'message' => 'Bon de commande créés avec succès!',
                'PurchaseOrder' => $PurchaseOrder,
            ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, PurchaseOrder $purchaseorder)
    {
        $validated = $request->validate([
            'project_id' => 'required|exists:projects,id',
            'client_id'  => 'required|exists:clients,id',
            'devis_id'   => 'nullable|exists:devis,id',
            'number'       => 'required|string|unique:purchase_orders,number,' . $purchaseorder->id,
            'date'       => 'required|date',
            'tva_rate'    => 'nullable|numeric|min:0|max:100',
        ]);

        // تحديث معلومات الـ purchaseOrder
        $purchaseorder->update([
            'number' => $validated['number'],
            'date'   => $validated['date'],
            'tva_rate'   => $validated['tva_rate'],
        ]);

        return response()->json([
            'message' => 'Bon de commande mis à jour avec succès!',
            'purchaseOrder'   => $purchaseorder->load('project.client', 'creator'), // إرجاع المعلومات المحدثة
        ]);
    }
    public function updateStatus(Request $request, PurchaseOrder $purchaseorder)
    {
        $validated = $request->validate([
            'status' => 'required|string|in:Draft,Approved,Partially Delivered,Delivered,Canceled'
        ]);

            // 🛑 تحقق: إذا كان باغي يوافق (Approved) والـ purchaseorder فارغ (ما عندوش details)
        if ($validated['status'] === 'Approved' && $purchaseorder->items()->count() === 0) {
            return response()->json([
                'errors' => 'Impossible d\'approuver un Bon de commande vide (sans détails).'
            ], 422); // Unprocessable Entity
        }

        // ✅ إذا كلشي OK → حدث الحالة
        $purchaseorder->update([
            'status' => $validated['status'],
        ]);


        return response()->json([
            'message' => 'Status updated successfully',
            'status' => $purchaseorder->status,
        ]);
    }
    /**
     * Remove the specified resource from storage.
     */
    public function destroy(PurchaseOrder $purchaseorder)
    {

        if ($purchaseorder->status === 'Approved') {
            return response()->json([
                'message' => 'Impossible de supprimer un Bon de commande approuvé.'
            ], 403);
        }
         // إذا عندو Factures (Invoices) مرتبطة
        if ($purchaseorder->devis()->exists()) {
            return response()->json([
                'message' => 'Impossible de supprimer ce Bon de commande car il est lié à un devis.'
            ], 403);
        }
        try {
            // حذف نهائي (force delete)
            $purchaseorder->forceDelete();

            return response()->json([
                'message' => 'Bon de commande supprimé définitivement avec succès.',
            ]);
        } catch (\Illuminate\Database\QueryException $e) {
            // التحقق من خطأ الـ FK (SQLSTATE 23000)
            if ($e->getCode() === "23000") {
                return response()->json([
                    'message' => "Impossible de supprimer ce Bon de commande car il contient des détails liés."
                ], 403); // 409 Conflict
            }

            // غير ذلك → رسالة عامة
            return response()->json([
                'message' => "Erreur lors de la suppression du Bon de commande.",
                'error'   => $e->getMessage()
            ], status: 500);
        }
    }
    /**
     * نجيب آخر رقم Devis مع عمل format جديد
     */
    public function latestNumber()
    {

        // نجيب أعلى رقم موجود
        $lastNumber = PurchaseOrder::selectRaw('MAX(CAST(SUBSTRING(number, 5) AS UNSIGNED)) as max_number')->first()->max_number;

        $number = $lastNumber ? $lastNumber + 1 : 1;

        $numberStr = 'BC-' . str_pad($number, 3, '0', STR_PAD_LEFT);

        return response()->json(['number' => $numberStr]);
    }
    /**
     * Display all devis that are not attached to any purchaseorder.
    */
    public function freeDevis()
    {
        // جلب جميع Devis اللي ما عندهاش أي purchaseorder
        $devis = Devis::doesntHave('purchaseOrders')->get();

        return response()->json([
            'count' => $devis->count(),
            'free_devis' => $devis,
        ]);
    }
    /**
     * attach Devis.
    */
    public function attachDevis(Request $request, $purchase_order_id)
    {
        $po = PurchaseOrder::findOrFail($purchase_order_id);

        // empêcher l’attachement d’un devis s’il possède déjà un BC
        if ($po->devis_id) {
            return response()->json([
                'message' => 'Ce Bon de commande possède déjà un devis',
            ], 400);
        }

        $request->validate([
            'devis_id' => 'required|exists:devis,id',
        ]);

        $devis = Devis::findOrFail($request->devis_id);

        // empêcher d’associer un devis déjà utilisé
        if ($devis->purchaseOrders()->exists()) {
            return response()->json([
                "message" => "Ce devis est déjà utilisé."
            ], 400);
        }

        $po->devis_id = $devis->id;
        $po->save();

        // copier les lignes نحو BC
        foreach ($devis->details as $item) {
            PurchaseOrderItem::create([
                'purchase_order_id' => $po->id,
                'item_type' => $item->item_type,
                'item_id' => $item->item_id,
                'quantity'       => $item->quantity,
                'unit_price'     => $item->unit_price,
                'total'     => $item->total_price,
                'created_by'     => auth()->id(),
            ]);
        }
        $total_ht = PurchaseOrderItem::where('purchase_order_id', $purchase_order_id)->sum('total');
        $tva_rate = $PurchaseOrder->tva_rate ?? 20;
        $total_ttc = $total_ht + ($total_ht * $tva_rate / 100);
        // ✅ إذا كلشي OK → حدث الحالة
        $po->update([
            'status' => "Approved",
            'total_ht'  => $total_ht,
            'total_ttc' => $total_ttc,
        ]);

        return response()->json([
            'message' => 'Devis attached successfully',
        ]);
    }
    public function createDevis(Request $request, $id)
    {
        $po = PurchaseOrder::with('items', 'project', 'client')->findOrFail($id);

        // لا يمكن إنشاء Devis إذا لا توجد items
        if ($po->items()->count() == 0) {
            return response()->json(['message' => 'Cette commande ne contient aucun item.'], 400);
        }

        return DB::transaction(function() use ($po, $request) {
            // توليد رقم Devis — عدّل المنطق إذا عندك helper
            $last = Devis::latest('id')->first();
            $nextNumber = $last ? 'DEV-'.str_pad($last->id + 1, 3, '0', STR_PAD_LEFT) : 'DEV-0001';

            $today = now()->toDateString();

            // إعداد الـ Devis
            $devis = Devis::create([
                'project_id'    => $po->project_id ?? null,
                'number'        => $nextNumber,
                'date'          => $today,
                'expiration_date' => now()->addDays(15)->toDateString(),
                'total_amount'  => 0, // سنتحكم بعد إضافة التفاصيل
                'tva_rate'      => $po->tva_rate ?? 20.00,
                'total_ht'      => 0,
                'total_ttc'     => 0,
                'status'        => "Sent",
                'created_by'    => auth()->id() ?? $po->created_by,
            ]);

            $total_ht = 0;

            // نسخ كل items من PO إلى devis_details
            foreach ($po->items as $item) {
                // خزّن الحقول حسب جدول devis_details عندك
                $detail = Devis_Detail::create([
                    'devis_id'    => $devis->id,
                    'item_type'   => $item->item_type,
                    'item_id'     => $item->item_id,
                    'quantity'    => $item->quantity,
                    'unit_price'  => $item->unit_price,
                    'total_price' => $item->total ?? ($item->quantity * $item->unit_price),
                    'created_by'  => auth()->id() ?? $item->created_by,
                ]);

                $total_ht += $detail->total_price;
            }

            $tva_rate = $devis->tva_rate ?? 20.00;
            $total_tva = $total_ht * ($tva_rate / 100);
            $total_ttc = $total_ht + $total_tva;

            // حدث Devis بالـ totals
            $devis->update([
                'total_amount' => $total_ttc,
                'total_ht'     => $total_ht,
                'total_ttc'    => $total_ttc,
            ]);

            // اربط الـ PurchaseOrder بالـ Devis
            $po->devis_id = $devis->id;
            $po->status = 'Approved';
            $po->total_ht = $total_ht;
            $po->total_ttc = $total_ttc;
            $po->save();

            return response()->json([
                'message' => 'Devis créé avec succès à partir de la commande.',
                'devis' => $devis->load('details')
            ]);
        });
    }
}
