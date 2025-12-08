<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Invoice extends Model
{
    use HasFactory,SoftDeletes;

    protected $fillable = [
        'number',
        'date',
        'total_amount',
        'status',
        'type',
        'created_by',
    ];

    // العلاقة Many-to-Many مع Devis
    /*public function devis()
    {
        return $this->belongsToMany(Devis::class, 'devis_invoice', 'invoice_id', 'devis_id')
                    ->withTimestamps();
    }*/
    public function devis()
    {
        return $this->belongsToMany(Devis::class, 'devis_invoice')
                    ->using(DevisInvoice::class)   // استخدام الـ Pivot Model
                    ->withPivot(['id', 'invoice_id', 'devis_id', 'created_at', 'updated_at'])
                    ->withTimestamps()
                    ->orderBy('devis.created_at', 'desc');
    }
    public function payments()
    {
        return $this->hasMany(Payment::class)->orderBy('created_at', 'desc');
    }

    public function getPaidAmountAttribute()
    {
        return $this->payments()->sum('amount');
    }

    public function getRemainingAmountAttribute()
    {
        return $this->total_amount - $this->paid_amount;
    }

    public function getPaymentStatusAttribute()
    {
        if ($this->paid_amount == 0) return 'unpaid';
        if ($this->paid_amount < $this->total_amount) return 'partially_paid';
        return 'paid';
    }
    // علاقة مع المستخدم
    public function user()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function client()
    {
        return $this->belongsTo(Client::class);
    }
}
