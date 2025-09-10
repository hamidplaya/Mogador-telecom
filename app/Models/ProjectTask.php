<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ProjectTask extends Model
{
    //
    use HasFactory,SoftDeletes;

    protected $fillable = [
        'project_id',
        'technician_id',
        'task_date',
        'description',
        'hours_worked',
        'hourly_rate',
        'total_cost',
        'created_by',
    ];
    // العلاقة مع المشروع
    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    // العلاقة مع الفني (User)
    public function technician()
    {
        return $this->belongsTo(Technician::class, 'technician_id');
    }
    public function taskVehicles()
    {
        return $this->hasMany(ProjectTaskVehicle::class, 'project_task_id');
    }

    // المستخدم الذي أنشأ المهمة
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

}
