<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Payment extends Model
{
     use HasFactory,SoftDeletes;

    protected $fillable = [
        'invoice_id',
        'client_id',
        'amount',
        'payment_date',
        'method',
        'status',
        'reference',
        'note',
        'created_by',
        // إذا عندك bank_account_id زيدها هنا
        'bank_account_id',
    ];

    public function invoice()
    {
        return $this->belongsTo(Invoice::class);
    }
    public function bankAccount()
    {
        return $this->belongsTo(BankAccount::class);
    }
    public function transactions()
    {
        return $this->hasMany(BankTransaction::class);
    }
    public function client()
    {
        return $this->belongsTo(Client::class);
    }
    public function bill()
    {
        return $this->hasOne(PaymentBill::class);
    }

    public function cheque()
    {
        return $this->hasOne(PaymentCheck::class);
    }
    public function bank()
    {
        return $this->hasOne(PaymentBank::class);
    }
    public function scopePaid($query)
    {
        return $query->where('status', 'Paid');
    }

    public function scopePending($query)
    {
        return $query->where('status', 'Pending');
    }

    public function scopeByMethod($query, $method)
    {
        return $query->where('method', $method);
    }
}
