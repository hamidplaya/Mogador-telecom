<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Models\Service;
use App\Models\Equipment;
class Devis_Detail extends Model
{
    //
    use HasFactory,SoftDeletes;
    protected $table = 'devis_details';
    protected $fillable = [
        'devis_id', 'item_type', 'item_id', 'quantity','unit_price', 'total_price','created_by',
    ];

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function devis()
    {
        return $this->belongsTo(Devis::class);
    }

    public function item()
    {
        return $this->morphTo();
    }

    // بديل بسيط حسب تصميمنا
    public function service()
    {
        return $this->belongsTo(Service::class, 'item_id');
    }

    public function equipment()
    {
        return $this->belongsTo(Equipment::class, 'item_id');
    }
}
