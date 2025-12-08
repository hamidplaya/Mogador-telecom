<?php

namespace App\Http\Controllers;

use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use Illuminate\Http\Request;

class PurchaseOrderItemController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(PurchaseOrder $purchaseorder)
    {
        // تحميل العلاقات الضرورية
        $purchaseorder->load([
            'project.client',
            'client',
            'devis',
            'creator',
            'items',                    // تحميل items
            'items.item',               // تحميل service/equipment حسب النوع
        ]);

        return response()->json([
            'purchase_order' => $purchaseorder,
            'items' => $purchaseorder->items,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // 1) تحقق من البيانات
        $validated = $request->validate([
            'purchase_order_id'    => 'required|exists:purchase_orders,id',
            'item_type'   => 'required|in:Service,Equipment',
            'item_id'     => 'required|integer',
            'quantity'    => 'required|numeric|min:1',
            'unit_price'  => 'required|numeric|min:0',
        ]);

        // 3) أنشئ السطر
        $detail = PurchaseOrderItem::create([
            'purchase_order_id'    => $validated['purchase_order_id'],
            'created_by'  => auth()->id(),
            'item_type'   => $validated['item_type'],
            'item_id'     => $validated['item_id'],
            'quantity'    => $validated['quantity'],
            'unit_price'  => $validated['unit_price'],
        ]);

        // 4) إعادة حساب المجاميع
        $PurchaseOrder = PurchaseOrder::findOrFail($validated['purchase_order_id']);
        $total_ht = PurchaseOrderItem::where('purchase_order_id', $PurchaseOrder->id)->sum('total');
        $tva_rate = $PurchaseOrder->tva_rate ;
        $total_ttc = $total_ht + ($total_ht * $tva_rate / 100);

        $PurchaseOrder->update([
            'total_ht'  => $total_ht,
            'total_ttc' => $total_ttc,
        ]);

        return response()->json([
            'message' => 'Bon de commande detail created successfully',
            'detail'  => $detail,
            'updated_devis' => [
                'total_ht'  => $total_ht,
                'total_ttc' => $total_ttc,
            ],
        ], 201);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, PurchaseOrder $purchaseorder, PurchaseOrderItem $purchaseorderitems)
    {
        //
        $validated = $request->validate([
            'purchase_order_id'    => 'required|exists:purchase_orders,id',
            'item_type'   => 'required|in:Service,Equipment',
            'item_id'     => 'required|integer',
            'quantity'    => 'required|numeric|min:1',
            'unit_price'  => 'required|numeric|min:0',
        ]);

        $purchaseorderitems->update([
            'item_type'   => $validated['item_type'],
            'item_id'     => $validated['item_id'],
            'quantity'    => $validated['quantity'],
            'unit_price'  => $validated['unit_price'],
        ]);

        // 4) إعادة حساب المجاميع
        $PurchaseOrder = PurchaseOrder::findOrFail($validated['purchase_order_id']);
        $total_ht = PurchaseOrderItem::where('purchase_order_id', $PurchaseOrder->id)->sum('total');
        $tva_rate = $PurchaseOrder->tva_rate ;
        $total_ttc = $total_ht + ($total_ht * $tva_rate / 100);

        $PurchaseOrder->update([
            'total_ht'  => $total_ht,
            'total_ttc' => $total_ttc,
        ]);

        return response()->json([
            'message' => 'Bon de commande détail créé avec succès.',
            'detail' => $purchaseorderitems
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(PurchaseOrder $purchaseorder, PurchaseOrderItem $purchaseorderitems)
    {
        $purchase_order_id = $purchaseorderitems->purchase_order_id;

        $purchaseorderitems->forceDelete();

        $PurchaseOrder = PurchaseOrder::findOrFail($purchase_order_id);

        $total_ht = PurchaseOrderItem::where('purchase_order_id', $PurchaseOrder->id)->sum('total');
        $tva_rate = $PurchaseOrder->tva_rate ?? 20;
        $total_ttc = $total_ht + ($total_ht * $tva_rate / 100);

        $PurchaseOrder->update([
            'total_ht'  => $total_ht,
            'total_ttc' => $total_ttc,
        ]);

        return response()->json([
            'message' => 'Bon de commande détail supprimé avec succès.',
            'updated_total_ht'  => $total_ht,
            'updated_total_ttc' => $total_ttc,
        ]);
    }
}
