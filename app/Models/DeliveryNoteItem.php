<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DeliveryNoteItem extends Model
{
    protected $fillable = [
        'delivery_note_id',
        'item_type',
        'item_id',
        'quantity',
        'unit_price',
        'total',
        'created_by',
    ];

    public function deliveryNote()
    {
        return $this->belongsTo(DeliveryNote::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // إذا أردت polymorphic
    public function item()
    {
        return $this->morphTo(__FUNCTION__, 'item_type', 'item_id');
    }

    // أو بدون morph, حسب الحاجة:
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
