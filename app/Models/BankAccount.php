<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class BankAccount extends Model
{
    use HasFactory,SoftDeletes;

    protected $fillable = [
        'name',
        'bank_name',
        'account_number',
        'currency',
        'opening_balance',
        'is_active',
        'created_by',
    ];

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function transactions()
    {
        return $this->hasMany(BankTransaction::class);
    }
    // لو بغيت تربطها بالـ payments مستقبلاً:
     public function payments()
     {
         return $this->hasMany(Payment::class);
     }
}
