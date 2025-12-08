<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PaymentBank extends Model
{
    use HasFactory,SoftDeletes;
    protected $table = 'payment_banks';

    protected $fillable = [
        'payment_id',
        'bank_name',
        'transaction_number',
        'transfer_date',
        'status',
        'created_by',
    ];

    public function payment()
    {
        return $this->belongsTo(Payment::class);
    }
}
