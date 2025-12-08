<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class FuelVoucher extends Model
{
    use HasFactory,SoftDeletes;

    protected $fillable = [
        'voucher_number',
        'vehicle_id',
        'technician_id',
        'created_by',
        'voucher_date',
        'end_date',
        'fuel_type',
        'quantity_liters',
        'unit_price',
        'total_amount',
        'allocated_liters',
        'allocated_amount',
        'is_finished',
        'station_name',
        'notes',
    ];

    // العلاقات
    public function vehicle()
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function technician()
    {
        return $this->belongsTo(Technician::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function projectExpenses()
    {
        return $this->hasMany(ProjectExpense::class, 'fuel_voucher_id');
    }
    public function getAllocatedAmountAttribute()
    {
        return $this->projectExpenses()->sum('amount');
    }

    public function getRemainingAmountAttribute()
    {
        return $this->total_amount - $this->allocated_amount;
    }

}
