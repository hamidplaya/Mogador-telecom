<?php

namespace App\Services;

use App\Models\Project;
use App\Models\ProjectTask;
use App\Models\ProjectExpense;

class ProjectCostService
{
    public static function updateProjectCosts($projectId)
    {
        $project = Project::find($projectId);
        if (!$project) return;

        // حساب مجموع التكاليف من المهام والنفقات
        $taskTotal = ProjectTask::where('project_id', $projectId)->sum('total_cost');
        $expenseTotal = ProjectExpense::where('project_id', $projectId)->sum('amount');

        $totalExpenses = $taskTotal + $expenseTotal;
        $profit = $project->total_cost - $totalExpenses;

        $project->update([
            'total_expenses' => $totalExpenses,
            'profit' => $profit,
        ]);
    }
}
