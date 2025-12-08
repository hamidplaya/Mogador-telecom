<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\Pivot;

//class DevisInvoice extends Model
class DevisInvoice extends Pivot
{
    use HasFactory;

    protected $table = 'devis_invoice'; // اسم الجدول pivot
    protected $fillable = [
        'invoice_id',
        'devis_id',
        'created_by',
        // ممكن تضيف حقول إضافية لو محتاج
    ];

    public function invoice()
    {
        return $this->belongsTo(Invoice::class);
    }

    public function devis()
    {
        return $this->belongsTo(Devis::class);
    }
}
