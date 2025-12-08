<?php

namespace App\Http\Controllers;

use App\Models\DeliveryNote;
use App\Models\DeliveryNoteItem;
use Illuminate\Http\Request;

class DeliveryNoteItemController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(DeliveryNote $deliverynote)
    {
        // تحميل العلاقات الضرورية
        $deliverynote->load([
            'project.client',
            'client',
            'purchaseOrders',
            'invoice',
            'creator',
            'items',                    // تحميل items
            'items.item',               // تحميل service/equipment حسب النوع
        ]);

        return response()->json([
            'deliverynote' => $deliverynote,
            'items' => $deliverynote->items,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // 1) تحقق من البيانات
        $validated = $request->validate([
            'delivery_note_id'    => 'required|exists:delivery_notes,id',
            'item_type'   => 'required|in:Service,Equipment',
            'item_id'     => 'required|integer',
            'quantity'    => 'required|numeric|min:1',
            'unit_price'  => 'required|numeric|min:0',
        ]);

        // 3) أنشئ السطر
        $detail = DeliveryNoteItem::create([
            'delivery_note_id'    => $validated['delivery_note_id'],
            'created_by'  => auth()->id(),
            'item_type'   => $validated['item_type'],
            'item_id'     => $validated['item_id'],
            'quantity'    => $validated['quantity'],
            'unit_price'  => $validated['unit_price'],
        ]);

        // 4) إعادة حساب المجاميع
        $DeliveryNote = DeliveryNote::findOrFail($validated['delivery_note_id']);
        $total_ht = DeliveryNoteItem::where('delivery_note_id', $DeliveryNote->id)->sum('total');
        $total_tva = $DeliveryNote->total_tva ;
        $total_ttc = $total_ht + $total_tva;

        $DeliveryNote->update([
            'total_ht'  => $total_ht,
            'total_tva'  => $total_tva,
            'total_ttc' => $total_ttc,
        ]);

        return response()->json([
            'message' => 'Bon de livraison detail created successfully',
            'detail'  => $detail,
            'updated_bl' => [
                'total_ht'  => $total_ht,
                'total_ttc' => $total_ttc,
            ],
        ], 201);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, DeliveryNote $deliverynote,DeliveryNoteItem $deliverynoteitem)
    {
        //
        $validated = $request->validate([
            'delivery_note_id'    => 'required|exists:delivery_notes,id',
            'item_type'   => 'required|in:Service,Equipment',
            'item_id'     => 'required|integer',
            'quantity'    => 'required|numeric|min:1',
            'unit_price'  => 'required|numeric|min:0',
        ]);

        $deliverynoteitem->update([
            'item_type'   => $validated['item_type'],
            'item_id'     => $validated['item_id'],
            'quantity'    => $validated['quantity'],
            'unit_price'  => $validated['unit_price'],
        ]);

        // 4) إعادة حساب المجاميع
        $DeliveryNote = DeliveryNote::findOrFail($validated['delivery_note_id']);
        $total_ht = DeliveryNoteItem::where('delivery_note_id', $DeliveryNote->id)->sum('total');
        $total_tva = $DeliveryNote->total_tva ;
        $total_ttc = $total_ht + $total_tva;

        $DeliveryNote->update([
            'total_ht'  => $total_ht,
            'total_tva'  => $total_tva,
            'total_ttc' => $total_ttc,
        ]);

        return response()->json([
            'message' => 'Bon de livraison détail créé avec succès.',
            'detail' => $deliverynoteitem
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(DeliveryNote $deliverynote, DeliveryNoteItem $deliverynoteitem)
    {
        $delivery_note_id = $deliverynoteitem->delivery_note_id;

        $deliverynoteitem->forceDelete();

        $DeliveryNote = DeliveryNote::findOrFail($delivery_note_id);

        $total_ht = DeliveryNoteItem::where('delivery_note_id', $DeliveryNote->id)->sum('total');
        $total_tva = $DeliveryNote->total_tva ;
        $total_ttc = $total_ht + $total_tva;

        $DeliveryNote->update([
            'total_ht'  => $total_ht,
            'total_tva'  => $total_tva,
            'total_ttc' => $total_ttc,
        ]);

        return response()->json([
            'message' => 'Bon de livraison détail supprimé avec succès.',
            'updated_total_ht'  => $total_ht,
            'updated_total_ttc' => $total_ttc,
        ]);
    }
}
