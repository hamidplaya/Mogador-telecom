<?php

namespace App\Services;

use App\Models\Advance;

class AdvanceService
{
    public static function updateRemaining($advanceId)
    {
        if (!$advanceId) return;

        $advance = Advance::with('expenses')->find($advanceId);

        if (!$advance) return;

        $totalExpenses = $advance->expenses()->sum('amount');

        $advance->remaining = $advance->amount_given - $totalExpenses;

        // إغلاق السلفة إذا انتهى المبلغ
        if ($advance->remaining <= 0) {
            $advance->remaining = 0;
            $advance->status = 'closed';
        }

        $advance->save();
    }
}
