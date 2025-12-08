<?php

namespace App\Http\Controllers;

use App\Models\DeliveryNote;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DeliveryNoteController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = DeliveryNote::with([
            'project.client',
            'client',
            'purchaseOrders',
            'invoice',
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
            'number'     => 'required|string|unique:delivery_notes,number',
            'date'       => 'required|date',
            'project_id' => 'required|exists:projects,id',
            'client_id'  => 'required|exists:clients,id',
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
            $DeliveryNote = DeliveryNote::create(attributes: [
                'project_id'   => $project->id,
                'client_id'   =>  $validated['client_id'],
                'number'       => $validated['number'],
                'total_ht'     =>  0,            // مبدئياً
                'total_tva'     => 0,            // مبدئياً
                'total_ttc'    =>  0,            // مبدئياً
                'date'         => $validated['date'],
                'created_by'   => $validated['created_by'],
            ]);

            return response()->json([
                'message' => 'Bon de livraison créés avec succès!',
                'DeliveryNote' => $DeliveryNote,
            ]);
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, DeliveryNote $deliverynote)
    {
        $validated = $request->validate([
            'project_id' => 'required|exists:projects,id',
            'client_id'  => 'required|exists:clients,id',
            'number'       => 'required|string|unique:delivery_notes,number,' . $deliverynote->id,
            'date'       => 'required|date',
        ]);

        // تحديث معلومات الـ purchaseOrder
        $deliverynote->update([
            'number' => $validated['number'],
            'date'   => $validated['date'],
        ]);

        return response()->json([
            'message' => 'Bon de livraison mis à jour avec succès!',
            'purchaseOrder'   => $deliverynote->load('project.client', 'creator'), // إرجاع المعلومات المحدثة
        ]);
    }
    public function updateStatus(Request $request, DeliveryNote $deliverynote)
    {
        $validated = $request->validate([
            'status' => 'required|string|in:Draft,Delivered,Confirmed'
        ]);

            // 🛑 تحقق: إذا كان باغي يوافق (Approved) والـ livraison فارغ (ما عندوش details)
        if ($validated['status'] === 'Approved' && $deliverynote->items()->count() === 0) {
            return response()->json([
                'errors' => 'Impossible d\'approuver un Bon de livraison vide (sans détails).'
            ], 422); // Unprocessable Entity
        }

        // ✅ إذا كلشي OK → حدث الحالة
        $deliverynote->update([
            'status' => $validated['status'],
        ]);


        return response()->json([
            'message' => 'Status updated successfully',
            'status' => $deliverynote->status,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(DeliveryNote $deliverynote)
    {
        if ($deliverynote->status === 'Confirmed') {
            return response()->json([
                'message' => 'Impossible de supprimer un Bon de livraison Confirmé.'
            ], 403);
        }
         // إذا عندو  (purchaseOrders) مرتبطة
        if ($deliverynote->purchaseOrders()->exists()) {
            return response()->json([
                'message' => 'Impossible de supprimer ce Bon de livraison car il est lié à une Bon de commande.'
            ], 403);
        }
         // إذا عندو  (invoice) مرتبطة
        if ($deliverynote->invoice()->exists()) {
            return response()->json([
                'message' => 'Impossible de supprimer ce Bon de livraison car il est lié à une Facture.'
            ], 403);
        }
        try {
            // حذف نهائي (force delete)
            $deliverynote->forceDelete();

            return response()->json([
                'message' => 'Bon de livraison supprimé définitivement avec succès.',
            ]);
        } catch (\Illuminate\Database\QueryException $e) {
            // التحقق من خطأ الـ FK (SQLSTATE 23000)
            if ($e->getCode() === "23000") {
                return response()->json([
                    'message' => "Impossible de supprimer ce Bon de livraison car il contient des détails liés."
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
     * نجيب آخر رقم BL مع عمل format جديد
     */
    public function latestNumber()
    {

        // نجيب أعلى رقم موجود
        $lastNumber = DeliveryNote::selectRaw('MAX(CAST(SUBSTRING(number, 5) AS UNSIGNED)) as max_number')->first()->max_number;

        $number = $lastNumber ? $lastNumber + 1 : 1;

        $numberStr = 'BL-' . str_pad($number, 3, '0', STR_PAD_LEFT);

        return response()->json(['number' => $numberStr]);
    }
}
