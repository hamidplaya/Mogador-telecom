<?php

namespace App\Http\Controllers;

use App\Models\Devis;
use App\Models\Devis_Detail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
class DevisDetailController extends Controller
{
    /**
     * Display details for a given Devis ID
     */
    public function index(Devis $devis)
    {
        // تحميل العلاقات الضرورية
        $devis->load([
            'project.client',
            'creator',
            //'details.item'
            'details' => function ($query) {
            $query->with('item')->orderBy('id', 'desc'); // 👈 هنا الترتيب
        }
        ]);

        return response()->json([
            'devis' => $devis,
            'details' => $devis->details, // هذا اختياري لأن التفاصيل مضمّنة داخل $devis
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

        // 1) تحقق من البيانات
        $validated = $request->validate([
            'devis_id'    => 'required|exists:devis,id',
            'item_type'   => 'required|in:Service,Equipment',
            'item_id'     => 'required|integer',
            'quantity'    => 'required|numeric|min:1',
            'unit_price'  => 'required|numeric|min:0',
        ]);

        // 2) احسب السعر الإجمالي للسطر
        $total_price = $validated['quantity'] * $validated['unit_price'];

        // 3) أنشئ السطر
        $detail = Devis_Detail::create([
            'devis_id'    => $validated['devis_id'],
            'created_by'  => auth()->id(),
            'item_type'   => $validated['item_type'],
            'item_id'     => $validated['item_id'],
            'quantity'    => $validated['quantity'],
            'unit_price'  => $validated['unit_price'],
            'total_price' => $total_price,
        ]);

        // 4) إعادة حساب المجاميع
        $devis = Devis::findOrFail($validated['devis_id']);
        $total_ht = Devis_Detail::where('devis_id', $devis->id)->sum('total_price');
        $tva_rate = $devis->tva_rate ;
        $total_ttc = $total_ht + ($total_ht * $tva_rate / 100);

        $devis->update([
            'total_ht'  => $total_ht,
            'total_ttc' => $total_ttc,
            'total_amount' => $total_ttc, // يمكن استخدام TTC كقيمة نهائية
        ]);
        // تحديث جدول projects المرتبط
        $project = $devis->project;
        $project->update([
            'total_cost' => $project->devis()->sum('total_ttc') // جمع كل TTC من كل Devis مرتبط
        ]);

        return response()->json([
            'message' => 'Devis detail created successfully',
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
    public function update(Request $request, Devis_Detail $devis_Detail)
    {
        //
        $validated = $request->validate([
            'item_id'     => 'required|integer',
            'item_type'   => 'required|in:Service,Equipment',
            'quantity'    => 'required|numeric|min:1',
            'unit_price'  => 'required|numeric|min:0',
        ]);


        $total_price = $validated['quantity'] * $validated['unit_price'];

        $devis_Detail->update([
            'item_type'   => $validated['item_type'],
            'item_id'     => $validated['item_id'],
            'quantity'    => $validated['quantity'],
            'unit_price'  => $validated['unit_price'],
            'total_price' => $total_price,
        ]);

        // حساب المجاميع وTVA
        $devis = Devis::findOrFail($devis_Detail->devis_id);

        $total_ht = Devis_Detail::where('devis_id', $devis->id)->sum('total_price');
        $tva_rate = $devis->tva_rate ?? 20; // نسبة TVA الافتراضية
        $total_ttc = $total_ht + ($total_ht * $tva_rate / 100);

        // تحديث جدول devis
        $devis->update([
            'total_ht' => $total_ht,
            'total_ttc' => $total_ttc,
        ]);
        // تحديث جدول projects المرتبط
        $project = $devis->project;
        $project->update([
            'total_cost' => $project->devis()->sum('total_ttc') // جمع كل TTC من كل Devis مرتبط
        ]);

        return response()->json([
            'message' => 'Devis Detail updated successfully.',
            'detail' => $devis_Detail
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Devis_Detail $devis_Detail)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Devis_Detail $devis_Detail)
    {
        //
    }



    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Devis_Detail $devis_Detail)
    {
        $devisId = $devis_Detail->devis_id;

        $devis_Detail->forceDelete();

        $devis = Devis::findOrFail($devisId);

        $total_ht = Devis_Detail::where('devis_id', $devis->id)->sum('total_price');
        $tva_rate = $devis->tva_rate ?? 20;
        $total_ttc = $total_ht + ($total_ht * $tva_rate / 100);

        $devis->update([
            'total_ht'  => $total_ht,
            'total_ttc' => $total_ttc,
            'total_amount' => $total_ttc,
        ]);
        // تحديث جدول projects المرتبط
        $project = $devis->project;
        $project->update([
            'total_cost' => $project->devis()->sum('total_ttc') // جمع كل TTC من كل Devis مرتبط
        ]);

        return response()->json([
            'message' => 'Devis Detail deleted successfully.',
            'updated_total_ht'  => $total_ht,
            'updated_total_ttc' => $total_ttc,
        ]);
    }
}
