<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Vehicle extends Model
{
    //
    use HasFactory,SoftDeletes;
    protected $fillable = [
        'name',
        'license_plate',
        'description',
        'created_by',
    ];
        /**/public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function taskVehicles()
    {
        return $this->hasMany(ProjectTaskVehicle::class, 'vehicle_id');
    }
}
