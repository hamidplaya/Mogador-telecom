<?php

namespace App\Http\Controllers;

use App\Models\Project;
use Illuminate\Http\Request;

class ProjectDashboardsController extends Controller
{
    //
    public function index(Project $project)
    {
        // مثال: إرجاع بيانات عامة حول المشروع
        return response()->json([
            'project' => $project,
            'total_cost' => $project->total_cost,
            'total_expenses' => $project->total_expenses,
            'profit' => $project->profit,
            'status' => $project->status,
        ]);
    }
    //
    public function stats($projectId)
    {
        $project = Project::with(['devis', 'expenses', 'tasks'])->findOrFail($projectId);

        $totalDevis      = $project->devis()->count();
        $devisApproved   = $project->devis()->where('status', 'Approved')->count();
        $devisRejected   = $project->devis()->where('status', 'Rejected')->count();
        $devisPending    = $project->devis()->where('status', 'Sent')->count();

        $totalExpenses   = $project->expenses()->sum('amount');
        $totalTasks      = $project->tasks()->sum('total_cost');
        /*$tasksCompleted  = $project->tasks()->where('status', 'Completed')->count();
        $tasksInProgress = $project->tasks()->where('status', 'In Progress')->count();
        $tasksPending    = $project->tasks()->where('status', 'Pending')->count();*/

        return response()->json([
            // 📊 Devis
            'devis_count'        => $totalDevis,
            'devis_approved'     => $devisApproved,
            'devis_rejected'     => $devisRejected,
            'devis_pending'      => $devisPending,
            'total_devis_amount' => $project->devis()->sum('total_amount'),

            // 💰 Finance
            'total_project_cost' => $project->total_cost,
            'total_expenses'     => $totalExpenses,
            'profit'             => $project->profit,

            // ✅ Tasks
            'total_tasks'        => $totalTasks,
            /*'tasks_completed'    => $tasksCompleted,
            'tasks_in_progress'  => $tasksInProgress,
            'tasks_pending'      => $tasksPending,*/

            // 📈 Percentages (Safe division)
            'percent_approved'   => $totalDevis > 0 ? round(($devisApproved / $totalDevis) * 100, 2) : 0,
            'percent_rejected'   => $totalDevis > 0 ? round(($devisRejected / $totalDevis) * 100, 2) : 0,
            'percent_pending'    => $totalDevis > 0 ? round(($devisPending / $totalDevis) * 100, 2) : 0,
        ]);
    }
}
