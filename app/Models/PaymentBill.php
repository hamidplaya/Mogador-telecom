<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PaymentBill extends Model
{
    use HasFactory,SoftDeletes;
    protected $table = 'payment_bills';
    protected $fillable = [
        'payment_id',
        'bill_number',
        'issue_date',
        'due_date',
        'status',
        'created_by',
    ];

    // العلاقة مع Payment
    public function payment()
    {
        return $this->belongsTo(Payment::class);
    }
}
