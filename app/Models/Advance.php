<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Advance extends Model
{
    use HasFactory,SoftDeletes;
    protected $fillable = ['technician_id','date','amount_given','remaining','status','created_by','note'];

    public function creator() {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function technician() {
        return $this->belongsTo(Technician::class);
    }

    // مصاريف المشروع المرتبطة بالسلفة
    public function expenses() {
        return $this->hasMany(ProjectExpense::class);
    }
}
