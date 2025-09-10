<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Technician extends Model
{
    //
    use HasFactory,SoftDeletes;
    protected $fillable = [
        'name',
        'phone',
        'address',
        'type_level',
        'email',
        'created_by',
    ];
    /**/public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function tasks()
    {
        return $this->hasMany(ProjectTask::class, 'technician_id');
    }
}
