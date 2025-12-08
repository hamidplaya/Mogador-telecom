<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

class PaymentCheck extends Model
{
    use HasFactory,SoftDeletes;
    protected $table = 'payment_checks';
    protected $fillable = [
        'payment_id',
        'bank_name',
        'check_number',
        'issue_date',
        'due_date',
        'status',
        'check_image',
        'created_by',
    ];
    // 🔥 رجّع الحقول المضافة تلقائياً في JSON
    protected $appends = ['check_image_url'];
    public function payment()
    {
        return $this->belongsTo(Payment::class);
    }
    // 🔥 Accessor للحصول على رابط كامل للصورة
    public function getCheckImageUrlAttribute()
    {
        if (!$this->check_image) return null;

        return Storage::disk('public')->url($this->check_image);
    }
}
