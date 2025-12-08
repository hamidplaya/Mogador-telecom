<?php

namespace App\Http\Controllers;

use App\Models\Advance;
use App\Models\AdvanceExpense;
use Illuminate\Http\Request;

class AdvanceExpenseController extends Controller
{
    /**
     * Display AdvanceExpense for a given Advance ID.
     */
    public function index(Advance $advance)
    {
        // تحميل العلاقات
        $advance->load([
            'technician',
            'creator',
            'expenses',
            'expenses.project',
            'expenses.creator'
        ]);

        return response()->json([
            'advance' => $advance,
            'expenses' => $advance->expenses,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {

    }

    /**
     * Update the specified resource in storage.
     */
    public function update()
    {

    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy()
    {

    }
}
