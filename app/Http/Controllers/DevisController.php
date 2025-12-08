<?php

namespace App\Http\Controllers;

use App\Models\Devis;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DevisController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        //$query = Devis::with(['project.client', 'invoices',"purchaseOrders"]);
        $query = Devis::with(['project.client', 'invoices', 'purchaseOrders'])
              ->withCount('purchaseOrders');
        // فلترة حسب project_id إذا موجود
        if ($request->has('project_id')) {
            $query->where('project_id', $request->project_id);
        }
        // فلترة حسب client_id إذا موجود
        if ($request->has('client_id')) {
            $query->whereHas('project.client', function ($q) use ($request) {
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
        // ✅ فلترة اختيارية للمنتهي/non-expiré
        if ($request->has('expired')) {
            $today = now()->toDateString();

            if ($request->expired == '1') {
                // فقط المنتهي
                $query->whereDate('expiration_date', '<', $today);
            } elseif ($request->expired == '0') {
                // فقط غير المنتهي أو بدون تاريخ
                $query->where(function($q) use ($today) {
                    $q->whereNull('expiration_date')
                    ->orWhereDate('expiration_date', '>=', $today);
                });
            }
        }
        // رجّع النتيجة
        return $query->orderBy('created_at', 'desc')->paginate($request->input('per_page', 10));
    }
    /**
     * نجيب آخر رقم Devis مع عمل format جديد
     */
    public function latestNumber()
    {
        // نجيب آخر Devis
        /*$lastDevis = Devis::orderBy('id', 'desc')->first();
        if (!$lastDevis) {
            $number = 1;
        } else {
            $lastNumber = (int) preg_replace('/\D/', '', $lastDevis->number);
            $number = $lastNumber + 1;
        }
        $numberStr = 'DEV-' . str_pad($number, 3, '0', STR_PAD_LEFT);
        return response()->json(['number' => $numberStr]);*/
        // نجيب أعلى رقم موجود
        $lastNumber = Devis::selectRaw('MAX(CAST(SUBSTRING(number, 5) AS UNSIGNED)) as max_number')->first()->max_number;

        $number = $lastNumber ? $lastNumber + 1 : 1;

        $numberStr = 'DEV-' . str_pad($number, 3, '0', STR_PAD_LEFT);

        return response()->json(['number' => $numberStr]);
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
        // 1 التحقق من المدخلات
            $validated = $request->validate([
                'client_id'    => 'required|exists:clients,id',
                'name' => 'required|string|max:50',
                'description'  => 'nullable|string',
                'number'       => 'required|string|unique:devis,number',
                'date'         => 'required|date',
                'expiration_date' => 'required|date|after_or_equal:date',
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
            $Devis = Devis::create(attributes: [
                'project_id'   => $project->id,
                'number'       => $validated['number'],
                'total_amount' => 0,            // مبدئياً
                'total_ht'     => 0,            // مبدئياً
                'total_ttc'    => 0,            // مبدئياً
                'tva_rate'     => $validated['tva_rate'],  // أو نسبة افتراضية
                'date'         => $validated['date'],
                'expiration_date' => $validated['expiration_date'],
                'created_by'   => $validated['created_by'],
            ]);

            // 3 إنشاء العميل
            //$Devis = Devis::create($validated);

            return response()->json([
                'message' => 'Devis created successfully!',
                'Devis' => $Devis,
            ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Devis $devis)
    {
        // التحقق من صحة المدخلات
        $validated = $request->validate([
            'client_id'    => 'required|exists:clients,id',
            'name'         => 'required|string|max:50',
            'description'  => 'nullable|string',
            'number'       => 'required|string|unique:devis,number,' . $devis->id,
            'date'         => 'required|date',
            'expiration_date' => 'required|date|after_or_equal:date',
            'tva_rate'    => 'nullable|numeric|min:0|max:100',
        ]);

        // تحديث معلومات المشروع المرتبط
        $project = $devis->project;
        $project->update([
            'client_id'   => $validated['client_id'],
            'name'        => $validated['name'],
            'description' => $validated['description'] ?? null,
        ]);

        // تحديث معلومات الـ devis
        $devis->update([
            'number' => $validated['number'],
            'date'   => $validated['date'],
            'expiration_date' => $validated['expiration_date'],
            'tva_rate'   => $validated['tva_rate'],
        ]);

        return response()->json([
            'message' => 'Devis mis à jour avec succès!',
            'Devis'   => $devis->load('project.client', 'creator'), // إرجاع المعلومات المحدثة
        ]);

    }
    public function updateStatus(Request $request, Devis $devis)
    {
        $validated = $request->validate([
            'status' => 'required|string|in:Sent,Approved,Rejected',
        ]);

            // 🛑 تحقق: إذا كان باغي يوافق (Approved) والـ devis فارغ (ما عندوش details)
        if ($validated['status'] === 'Approved' && $devis->details()->count() === 0) {
            return response()->json([
                'errors' => 'Impossible d\'approuver un devis vide (sans détails).'
            ], 422); // Unprocessable Entity
        }

        // ✅ إذا كلشي OK → حدث الحالة
        $devis->update([
            'status' => $validated['status'],
        ]);
        // تحديث حالة المشروع بناءً على حالات Devis
        $project = $devis->project;
            // تحقق من كل الـ devis المرتبطة بالمشروع
        $hasApproved = $project->devis()->where('status', 'Approved')->exists();
        $allRejected = $project->devis()->count() > 0 &&
                    $project->devis()->where('status', '!=', 'Rejected')->count() === 0;

        if ($hasApproved) {
            $project->update(['status' => 'In Progress']);
        } elseif ($allRejected) {
            $project->update(['status' => 'Canceled']);
        }else{
            $project->update(['status' => 'Draft']);
        }

        return response()->json([
            'message' => 'Status updated successfully',
            'status' => $devis->status,
            'project_status' => $project->status,
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Devis $devis)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Devis $devis)
    {
        //
    }


    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Devis $devis)
    {

        if ($devis->status === 'Approved') {
            return response()->json([
                'message' => 'Impossible de supprimer un devis approuvé.'
            ], 403);
        }
         // إذا عندو Factures (Invoices) مرتبطة
        if ($devis->invoices()->exists()) {
            return response()->json([
                'message' => 'Impossible de supprimer ce devis car il est lié à une facture.'
            ], 403);
        }
        try {
            // حذف نهائي (force delete)
            $devis->forceDelete();

            return response()->json([
                'message' => 'Devis supprimé définitivement avec succès.',
            ]);
        } catch (\Illuminate\Database\QueryException $e) {
            // التحقق من خطأ الـ FK (SQLSTATE 23000)
            if ($e->getCode() === "23000") {
                return response()->json([
                    'message' => "Impossible de supprimer ce devis car il contient des détails liés."
                ], 403); // 409 Conflict
            }

            // غير ذلك → رسالة عامة
            return response()->json([
                'message' => "Erreur lors de la suppression du devis.",
                'error'   => $e->getMessage()
            ], status: 500);
        }
    }
}
