<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Devis extends Model
{
    //
    use HasFactory,SoftDeletes;
    protected $fillable = [
        'project_id', 'number', 'date', 'expiration_date','total_amount', 'status','created_by','total_ht','total_ttc','tva_rate',
    ];
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function project()
    {
        return $this->belongsTo(Project::class)->with('client');
    }

    public function details()
    {
        return $this->hasMany(Devis_Detail::class);
    }
    public function purchaseOrders()
    {
        return $this->hasMany(PurchaseOrder::class);
    }
    public function invoices()
    {
        return $this->belongsToMany(Invoice::class, 'devis_invoice')
                    ->using(DevisInvoice::class)
                    //->withPivot(['id', 'invoice_id', 'devis_id', 'created_at', 'updated_at'])
                    ->withTimestamps();
    }
}

