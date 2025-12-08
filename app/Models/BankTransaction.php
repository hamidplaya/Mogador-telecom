<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class BankTransaction extends Model
{
    use  HasFactory,SoftDeletes;
    protected $table = 'bank_transactions';

    /**
     * الحقول القابلة للتعبئة الجماعية
     */
    protected $fillable = [
        'bank_account_id',
        'payment_id',
        'transaction_date',
        'type',          // credit / debit
        'amount',
        'description',
        'reference',
        'created_by',
    ];

    /**
     * الكاستات - تحويل الأنواع تلقائياً
     */
    protected $casts = [
        'transaction_date' => 'date',
        'amount'           => 'decimal:2',
    ];

    /**
     * العلاقة مع الحساب البنكي
     */
    public function bankAccount()
    {
        return $this->belongsTo(BankAccount::class);
    }

    /**
     * العلاقة مع الدفع (payment) إذا كانت الحركة مرتبطة بفاتورة
     */
    public function payment()
    {
        return $this->belongsTo(Payment::class);
    }

    /**
     * العلاقة مع المستخدم الذي أنشأ الحركة
     */
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * سكوب للحركات داخلية (credit)
     */
    public function scopeCredits($query)
    {
        return $query->where('type', 'credit');
    }

    /**
     * سكوب للحركات الخارجية (debit)
     */
    public function scopeDebits($query)
    {
        return $query->where('type', 'debit');
    }
}
