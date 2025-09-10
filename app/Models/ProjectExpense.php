<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ProjectExpense extends Model
{
    //
    use HasFactory,SoftDeletes;
    protected $fillable = [
        'project_id',
        'type',
        'description',
        'title',
        'amount',
        'expense_date',
        'created_by',
    ];

    // العلاقة مع المشروع
    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    // المستخدم الذي أنشأ المصروف
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
