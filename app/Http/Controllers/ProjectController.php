<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Project;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        //
         //
        $query = Project::with(['client','devis']);
        // فلترة حسب client_id إذا موجود
        if ($request->has('client_id')) {
            $query->where('client_id', $request->client_id);
        }
        // لو فيه باراميتر ?search=... نفّذ البحث
        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('start_date', 'like', "%{$search}%")
                    ->orWhere('end_date', 'like', "%{$search}%")
                    ->orWhere('status', 'like', "%{$search}%")
                    ->orWhereHas('client', function ($q2) use ($search) {
                        $q2->where('name', 'like', "%{$search}%");
                    })
                    ->orWhereHas('devis', function ($q3) use ($search) {
                        $q3->where('number', 'like', "%{$search}%");
                    });
            });
        }
        //$projects = $query->paginate($request->input('per_page', 10));
        $projects = $query->orderBy('created_at', 'desc')->paginate($request->input('per_page', 10));
            // إذا ما كان فيه أي مشروع → رجّع معلومات الـ Client
        if ($projects->isEmpty() && $request->has('client_id')) {
            $client = Client::find($request->client_id);

            if ($client) {
                return response()->json([
                    "data" => [
                        [
                            /*"id" => null, // ما كاينش project
                            "name" => null,
                            "start_date" => null,
                            "end_date" => null,
                            "status" => null,*/
                            "client" => $client,
                            //"devis" => []
                        ]
                    ],
                    "meta" => [
                        "total" => 0,
                        "per_page" => $request->input('per_page', 10),
                        "current_page" => 1,
                        "last_page" => 1,
                    ]
                ]);
            }
        }
        return $projects;
        // رجّع النتيجة
        //return $query->paginate($request->input('per_page', 10));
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
        //
        $validated = $request->validate([
            'client_id'    => 'required|exists:clients,id',
            'name'         => 'required|string|max:50',
            'description'  => 'nullable|string',
            'total_cost'   => 'nullable|numeric|min:0',
            'total_expenses' => 'nullable|numeric|min:0',
            'start_date'   => 'nullable|date',
            'end_date'     => 'nullable|date|after_or_equal:start_date',
        ]);

        $validated['created_by'] = auth()->id();
        $validated['total_cost'] = $validated['total_cost'] ?? 0;
        $validated['total_expenses'] = $validated['total_expenses'] ?? 0;
        $validated['profit'] = $validated['total_cost'] - $validated['total_expenses'];

        $project = Project::create($validated);

        return response()->json([
            'message' => 'Projet créé avec succès',
            'project' => $project,
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Project $project)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Project $project)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Project $project)
    {
        // التحقق من صحة البيانات
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'client_id' => 'required|exists:clients,id',
        ]);
        // التحديث
        $project->update($validated);

        return response()->json([
            'message' => 'Projet mis à jour avec succès.',
            //'project' => $project->load(['client', 'devis']), // اختياري: إعادة المشروع مع العلاقات
        ]);
    }
    /**
     * Update the status of the specified resource in storage.
     */
    public function updateStatus(Request $request, Project $project)
    {
        $validated = $request->validate([
            'status' => 'required|string|in:Draft,In Progress,Completed,Canceled',
        ]);

        $desiredStatus = $validated['status'];
        $devisList = $project->devis;

        // -----------------------------
        // 1️⃣ مشروع بدون أي devis → ممنوع In Progress أو Completed
        // -----------------------------
        if ($devisList->isEmpty()) {
            if (in_array($desiredStatus, ['In Progress', 'Completed'])) {
                return response()->json([
                    'errors' => 'Impossible de changer le statut. Aucun devis associé au projet.',
                ], 422);
            }
        }

        // -----------------------------
        // 2️⃣ حساب devis المعتمدة
        // -----------------------------
        $approvedCount = $devisList->where('status', 'Approved')->count();
        $totalCount = $devisList->count();

        // -----------------------------
        // 3️⃣ ممنوع الرجوع إلى Draft أو Canceled إذا هناك devis Approved
        // -----------------------------
        if (in_array($desiredStatus, ['Draft', 'Canceled'])) {
            if ($approvedCount > 0) {
                return response()->json([
                    'message' => 'Impossible de changer le statut en Draft ou Annulé car un devis approuvé existe.',
                ], 403);
            }
        }

        // -----------------------------
        // 4️⃣ لا يمكن إنهاء المشروع إلا إذا تمت الموافقة على كل devis
        // -----------------------------
        if ($desiredStatus === 'Completed') {
            if ($approvedCount < $totalCount) {
                return response()->json([
                    'message' => 'Impossible de terminer le projet. Tous les devis doivent être approuvés.',
                ], 403);
            }
        }

        // -----------------------------
        // 5️⃣ لا يمكن البدء إلا بتوفر devis Approved واحد على الأقل
        // -----------------------------
        if ($desiredStatus === 'In Progress') {
            if ($approvedCount === 0) {
                return response()->json([
                    'message' => 'Impossible de démarrer le projet. Aucun devis approuvé.',
                ], 403);
            }
        }

        // -----------------------------
        // 6️⃣ التحديث مسموح
        // -----------------------------
        $project->update([
            'status' => $desiredStatus,
        ]);

        return response()->json([
            'message' => 'Status updated successfully',
            'status' => $project->status,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Project $project)
    {
        // تحقق من الصلاحيات إذا لزم الأمر
        // auth()->user()->can('delete', $project);

        if (in_array($project->status, ['In Progress', 'Completed'])) {
            return response()->json([
                'message' => 'Impossible de supprimer un projet en cours ou terminé.',
            ], 403); // Forbidden
        }

        try {
            // حذف نهائي (force delete)
            $project->forceDelete();

            return response()->json([
                'message' => 'Projet supprimé définitivement avec succès.',
            ]);
        } catch (\Illuminate\Database\QueryException $e) {
            if ($e->getCode() === "23000") {
                // خطأ FK → عندو devis أو مصاريف مرتبطة
                return response()->json([
                    'message' => "Impossible de supprimer ce projet car il contient des devis ou des dépenses liées."
                ], 403); // Conflict
            }

            return response()->json([
                'errors' => "Erreur lors de la suppression du projet.",
                'error'   => $e->getMessage()
            ], 500);
        }

    }
}
