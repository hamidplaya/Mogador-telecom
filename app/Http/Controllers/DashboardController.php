<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Devis;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Project;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    //
    public function index()
    {
        return response()->json([
            'clients_count' => Client::count(),
            'projects_count' => Project::count(),
            'devis_count' => Devis::count(),
            'invoices_count' => Invoice::count(),
            'payments_count' => Payment::count(),
            'devis_non_factures' => Devis::whereDoesntHave('invoices')->count(),
            'factures_non_payees' => Invoice::where('status', '!=', 'paid')->count(),
            'projets_non_termines' => Project::where('status', '!=', 'terminé')->count(),
            'clients_avec_retard' => Client::whereHas('projects', function($q){
                $q->where('status', 'en retard');
            })->count(),
        ]);
    }
    /* get Project States */
    public function getProjectStates()
    {
        // احصائيات حسب الحالة
        $total = Project::count();
        $draft = Project::where('status', 'Draft')->count();
        $inProgress = Project::where('status', 'In Progress')->count();
        $completed = Project::where('status', 'Completed')->count();
        $canceled = Project::where('status', 'Canceled')->count();

        // حساب النسب %
        $percent = function ($count) use ($total) {
            return $total > 0 ? round(($count / $total) * 100, 1) : 0;
        };

        return response()->json([
            'total' => $total,
            'draft' => ['count' => $draft, 'percent' => $percent($draft)],
            'in_progress' => ['count' => $inProgress, 'percent' => $percent($inProgress)],
            'completed' => ['count' => $completed, 'percent' => $percent($completed)],
            'canceled' => ['count' => $canceled, 'percent' => $percent($canceled)],
        ]);
    }
    /* get Devis States */
    public function getDevisStates()
    {
         // احصائيات حسب الحالة
        $total = Devis::count();

        $sent = Devis::where('status', 'Sent')->count();
        $approved = Devis::where('status', 'Approved')->count();
        $rejected = Devis::where('status', 'Rejected')->count();

        // لتجنب القسمة على صفر
        $percent = fn($count) => $total > 0 ? round(($count / $total) * 100, 2) : 0;

        return response()->json([
            'total' => $total,
            'data' => [
                [
                    'label' => 'Devis envoyés',
                    'count' => $sent,
                    'percent' => $percent($sent),
                    'badge' => 'warning',
                ],
                [
                    'label' => 'Devis approuvés',
                    'count' => $approved,
                    'percent' => $percent($approved),
                    'badge' => 'success',
                ],
                [
                    'label' => 'Devis rejetés',
                    'count' => $rejected,
                    'percent' => $percent($rejected),
                    'badge' => 'danger',
                ],
            ]
        ]);
    }
    /* =======================
    * إحصائيات الفواتير حسب الحالة
    * ======================= */
    public function getInvoiceStates()
    {
        $total = Invoice::count();

        // احصاء الحالات
        $states = Invoice::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get();

        // تحويل النتيجة لتنسيق واجهة المستخدم
        $data = $states->map(function ($item) use ($total) {
            $percent = $total > 0 ? round(($item->count / $total) * 100, 2) : 0;

            // نربط كل حالة بلون badge مناسب
            $badge = match ($item->status) {
                'Draft' => 'warning',
                'Sent' => 'info',
                'Paid' => 'success',
                'Canceled' => 'danger',
                default => 'secondary',
            };

            return [
                'label' => $item->status,
                'count' => $item->count,
                'percent' => $percent,
                'badge' => $badge,
            ];
        });

        return response()->json([
            'total' => $total,
            'data' => $data,
        ]);
    }
    /* =======================
    * get Project Lists
    * ======================= */
    public function getProjectLists()
    {
        $projects = Project::with('client:id,name')
            ->orderByDesc('created_at')
            ->take(10) // فقط آخر 10 مشاريع، يمكن تعديلها
            ->get(['id', 'client_id',  'name', 'status', 'total_cost', 'total_expenses', 'profit', 'start_date', 'end_date']);

        // نحسب اللون المناسب حسب الحالة
        $projects = $projects->map(function ($p) {
            $badge = match ($p->status) {
                'Draft' => 'badge-secondary',
                'In Progress' => 'badge-warning',
                'Completed' => 'badge-success',
                'Canceled' => 'badge-danger',
                default => 'badge-light',
            };

            return [
                'id' => $p->id,
                'name' => $p->name,
                'client' => $p->client->name ?? '—',
                'status' => $p->status,
                'badge' => $badge,
                'total_cost' => $p->total_cost,
                'total_expenses' => $p->total_expenses,
                'profit' => $p->profit,
                'start_date' => $p->start_date,
                'end_date' => $p->end_date,
            ];
        });

        return response()->json([
            'total' => $projects->count(),
            'data' => $projects,
        ]);
    }
    public function getProjectChart()
    {
        $data = Project::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get();

        $labels = $data->pluck('status');
        $values = $data->pluck('count');

        return response()->json([
            'labels' => $labels,
            'values' => $values,
        ]);
    }
    public function getMonthlyStats()
    {
        $devis = Devis::selectRaw('MONTH(created_at) as month, COUNT(*) as count')
            ->groupBy('month')
            ->pluck('count', 'month');

        $factures = Invoice::selectRaw('MONTH(created_at) as month, COUNT(*) as count')
            ->groupBy('month')
            ->pluck('count', 'month');

        // ترتيب الأشهر من 1 إلى 12
        $months = collect(range(1, 12))->map(function ($m) {
            return date("M", mktime(0, 0, 0, $m, 1));
        });

        return response()->json([
            'labels' => $months,
            'devis' => $months->map(fn($m, $i) => $devis[$i + 1] ?? 0),
            'factures' => $months->map(fn($m, $i) => $factures[$i + 1] ?? 0),
        ]);
    }
}
