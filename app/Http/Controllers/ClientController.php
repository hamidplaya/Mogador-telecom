<?php

namespace App\Http\Controllers;

use App\Models\Client;
use Illuminate\Http\Request;
use PhpOffice\PhpSpreadsheet\IOFactory;


class ClientController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {

        // بناء الاستعلام الأساسي مع العلاقات الضرورية
        $query = Client::with('creator')
            ->withCount([
                'projects as total_projects',
            ])
            ->withCount([
                'devis as total_devis',
                'devis as devis_non_factures' => function ($q) {
                    $q->whereDoesntHave('invoices');
                },
            ])
            ->withCount([
                'projects as projets_non_termines' => function ($q) {
                    $q->where('status', '!=', 'Terminé');
                },
            ])
            ->with(['projects.devis.invoices.payments']);

        // البحث
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->orWhere('phone', 'like', "%{$search}%")
                ->orWhere('address', 'like', "%{$search}%");
            });
        }

        $clients = $query->orderBy('id', 'desc')->get();

        // حساب الإحصائيات المالية لكل عميل
        $clients->transform(function ($client) {
            $invoices = $client->projects->flatMap->devis->flatMap->invoices;
            $payments = $invoices->flatMap->payments;

            $total_invoices = $invoices->count();
            $unpaid_invoices = $invoices->where('status', '!=', 'Paid')->count();
            $paid_amount = $payments->sum('amount');
            $total_amount = $invoices->sum('total_amount');
            $remaining = $total_amount - $paid_amount;

            $client->setAttribute('stats', [
                'total_projects' => $client->total_projects ?? 0,
                'projets_non_termines' => $client->projets_non_termines ?? 0,
                'total_devis' => $client->total_devis ?? 0,
                'devis_non_factures' => $client->devis_non_factures ?? 0,
                'total_invoices' => $total_invoices,
                'unpaid_invoices' => $unpaid_invoices,
                'total_amount' => round($total_amount, 2),
                'paid_amount' => round($paid_amount, 2),
                'remaining' => round($remaining, 2),
            ]);

            return $client;
        });

        return $clients;
    }
    /**
     * Display a listing of the deleted clients.
     */
    public function trashed()
    {
        return Client::onlyTrashed()->with('creator')->get();
    }
    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
            // 1 التحقق من المدخلات
            $validated = $request->validate([
                'name' => 'required|string|max:50',
                'phone' => 'nullable|string|size:10|unique:clients,phone',
                'address' => 'nullable|string',
                'email' => 'nullable|email|max:60|unique:clients,email',
            ]);

            // 2 إضافة الـ user الحالي (لو تستخدم auth)
            $validated['created_by'] = auth()->id();

            // 3 إنشاء العميل
            $client = Client::create($validated);

            return response()->json([
                'message' => 'Client created successfully!',
                'client' => $client,
            ]);
        /* return $request ;*/
    }
    /**
     * Import clients depuis Excel
     */
    public function import(Request $request)
    {
        // ✅ التحقق من الملف
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls,csv',
        ]);

        // ✅ تحميل الملف
        $file = $request->file('file');
        $spreadsheet = IOFactory::load($file->getRealPath());
        $sheet = $spreadsheet->getActiveSheet();
        $rows = $sheet->toArray();
        $created_by = auth()->id();

        $imported = 0;
        $skipped = 0;

        foreach ($rows as $index => $row) {
            if ($index === 0) continue; // تخطي الصف الأول (العناوين)

            $name = trim($row[0] ?? '');
            $phone = trim($row[1] ?? '');
            $address = trim($row[2] ?? '');
            $email = trim($row[3] ?? '');

            // 📱 توليد إيميل افتراضي إذا كان فارغًا
            if (!$email) {
            $email = strtolower(str_replace(' ', '_', $name)) . '@fake.local';
            // 📱 توليد رقم هاتف افتراضي إذا كان فارغًا
            if (!$phone) {
                $phone = '06' . str_pad(rand(10000000, 99999999), 8, '0', STR_PAD_LEFT);
            }
}
            // تجاهل الصفوف الفارغة أو بدون اسم أو إيميل
            if (!$name) {
                $skipped++;
                continue;
            }

            Client::updateOrCreate(
                ['email' => $email],
                [
                    'name' => $name,
                    'phone' => $phone,
                    'address' => $address,
                    'created_by' => $created_by,
                ]
            );

            $imported++;
        }

        return response()->json([
            'message' => "Import terminé avec succès.",
            'imported' => $imported,
            'skipped' => $skipped,
        ]);
    }
    /**
     * Display the specified resource.
     */
    public function show(Client $client)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Client $client)
    {
        //
        $validated = $request->validate([
            'name' => 'required|string|max:50',
            'email' => 'nullable|email|max:60|unique:clients,email,' . $client->id,
            'phone' => 'nullable|string|unique:clients,phone,' . $client->id,
            'address' => 'nullable|string|max:255',
        ]);

        $client->update($validated);

        return response()->json([
            'message' => 'Client updated successfully',
            'client' => $client,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Client $client)
    {
        //
        try {
            // حذف نهائي (force delete)
            $client->forceDelete();

            return response()->json([
                'message' => 'Client supprimé définitivement avec succès.',
            ]);
        } catch (\Illuminate\Database\QueryException $e) {
            // التحقق من خطأ الـ FK (SQLSTATE 23000)
            if ($e->getCode() === "23000") {
                return response()->json([
                    'message' => "Impossible de supprimer ce client car il contient des devis, factures ou projets liés."
                ], 403); // 409 Conflict
            }

            // غير ذلك → رسالة عامة
            return response()->json([
                'message' => "Erreur lors de la suppression du devis.",
                'error'   => $e->getMessage()
            ], status: 500);
        }
    }
    /**
     * Restore the specified resource from storage.
     */
    public function restore($id)
    {
        $client = Client::withTrashed()->findOrFail($id);
        $client->restore();

        return response()->json([
            'message' => 'Client restored successfully.',
            'client' => $client
        ]);
    }
    /**
     * Permanently delete a trashed client.
     */
    public function forceDelete($id)
    {
        $client = Client::onlyTrashed()->findOrFail($id);

        $client->forceDelete();

        return response()->json([
            'message' => 'Client permanently deleted.'
        ]);
    }
}
