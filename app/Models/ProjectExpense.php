<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ProjectExpense extends Model
{
    //
    use HasFactory,SoftDeletes;
    protected $fillable = [
        'project_id',
        'advance_id',
        'fuel_voucher_id',
        'type',
        'description',
        'title',
        'amount',
        'expense_date',
        'created_by',
    ];

    // العلاقة مع المشروع
    public function project()
    {
        return $this->belongsTo(Project::class);
    }
     // العلاقة مع السلفة (اختياري)
    public function advance()
    {
        return $this->belongsTo(Advance::class);
    }
    // المستخدم الذي أنشأ المصروف
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function fuelVouchers()
    {
        return $this->belongsTo(FuelVoucher::class, 'fuel_voucher_id');
    }

}
