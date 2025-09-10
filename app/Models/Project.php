<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Project extends Model
{
    //
     use HasFactory,SoftDeletes;
    protected $fillable = [
        'client_id', 'name', 'description', 'status',
        'total_cost', 'total_expenses', 'profit', 'start_date', 'end_date','created_by',
    ];
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function devis()
    {
        return $this->hasMany(Devis::class);
    }

    public function expenses()
    {
        return $this->hasMany(ProjectExpense::class);
    }
    public function tasks()
    {
        return $this->hasMany(ProjectTask::class);
    }
    /*public function invoices()
    {
        return $this->hasMany(Invoice::class);
    }

    public function projectServices()
    {
        return $this->hasMany(ProjectService::class);
    }

    public function projectEquipments()
    {
        return $this->hasMany(ProjectEquipment::class);
    }

    public function projectTechnicians()
    {
        return $this->hasMany(ProjectTechnician::class);
    }

    public function projectVehicles()
    {
        return $this->hasMany(ProjectVehicle::class);
    }

    public function otherExpenses()
    {
        return $this->hasMany(OtherExpense::class);
    }*/
}
