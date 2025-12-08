<?php

namespace App\Http\Controllers;

use App\Models\Client;

class ClientDashboardController extends Controller
{
    //
    public function stats($clientId)
    {
        // المشاريع الخاصة بالعميل
        $client = Client::findOrFail($clientId);
        // مجموع المدفوعات لكل الفواتير المرتبطة بمشاريع العميل
        $totalPayments = $client->projects()
                ->with('devis.invoices.payments')
                ->get()
                ->flatMap(function ($project) {
                    return $project->devis->flatMap(function ($devis) {
                        return $devis->invoices->flatMap(fn($invoice) => $invoice->payments);
                    });
                })
                ->sum('amount');

        return response()->json([
            'projects_count'      => $client->projects()->count(),
            'devis_count'         => $client->devis()->count(),
            'devis_approved'      => $client->devis()->where('devis.status', 'approved')->count(),
            'devis_rejected'      => $client->devis()->where('devis.status', 'rejected')->count(),
            'total_project_cost'  => $client->projects()->sum('total_cost'),
            'total_devis_amount'  => $client->devis()->sum('total_amount'),

            // ✅ إحصائيات الدفع
            //'payments_count'      => $client->payments()->count() ?? 0,
            'total_payments'      => $totalPayments ?? 0,
        ]);
    }
}
