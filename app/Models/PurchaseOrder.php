<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PurchaseOrder extends Model
{
    use HasFactory,SoftDeletes;

    protected $fillable = [
        'project_id',
        'client_id',
        'devis_id',
        'number',
        'date',
        'total_ht',
        'tva_rate',
        'total_ttc',
        'status',
        'created_by',
    ];

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function devis()
    {
        return $this->belongsTo(Devis::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function items()
    {
        return $this->hasMany(PurchaseOrderItem::class);
    }

    public function deliveryNotes()
    {
        return $this->belongsToMany(DeliveryNote::class, 'delivery_note_purchase_order');
    }
}
