<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PurchaseOrderItem extends Model
{
    use HasFactory,SoftDeletes;
    protected $fillable = [
        'purchase_order_id',
        'item_type',   // Service أو Equipment
        'item_id',     // ID في جدول Service أو Equipment
        'quantity',
        'unit_price',
        'total',
        'created_by',
    ];

    // العلاقة مع PurchaseOrder
    public function purchaseOrder()
    {
        return $this->belongsTo(PurchaseOrder::class);
    }

    // polymorphic relation (Service أو Equipment)
    public function item()
    {
        return $this->morphTo();
    }

    // بديل بسيط بدون morph
    public function service()
    {
        return $this->belongsTo(Service::class, 'item_id');
    }

    public function equipment()
    {
        return $this->belongsTo(Equipment::class, 'item_id');
    }

    // Auto-calculate total_price عند الحفظ
    protected static function booted()
    {
        static::saving(function ($item) {
            $item->total = $item->quantity * $item->unit_price;
        });
    }
}
