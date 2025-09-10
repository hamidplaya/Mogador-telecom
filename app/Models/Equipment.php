<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;


class Equipment extends Model
{
    //
    protected $table = 'equipments';

    use HasFactory,SoftDeletes;
    protected $fillable = [
        'name',
        'unit_cost',
        'quantity',
        'created_by',
    ];
    /**/public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
