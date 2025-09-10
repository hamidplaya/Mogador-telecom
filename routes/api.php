<?php

use App\Http\Controllers\ClientController;
use App\Http\Controllers\ClientDashboardController;
use App\Http\Controllers\DevisController;
use App\Http\Controllers\DevisDetailController;
use App\Http\Controllers\EquipmentController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProjectDashboardsController;
use App\Http\Controllers\ProjectExpenseController;
use App\Http\Controllers\ProjectTaskController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\TechnicianController;
use App\Http\Controllers\TechnicianDashboardController;
use App\Http\Controllers\VehicleController;
use App\Http\Controllers\VehicleDashboardController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum'])->get('/user', function (Request $request) {
    return $request->user();
});
//Route::apiResource('clients', ClientController::class)->middleware('auth:sanctum');
Route::middleware('auth:sanctum')->group(function () {
    /* clients */
    Route::post('clients/{id}/restore', [ClientController::class, 'restore']);
    Route::get('/clients/trashed', [ClientController::class, 'trashed']);
    Route::delete('/clients/{id}/force', [ClientController::class, 'forceDelete']);
    Route::apiResource('clients', ClientController::class);
    Route::get('/client/{clientId}/stats', [ClientDashboardController::class, 'stats']);

    /* Technicians */
    Route::post('technicians/{id}/restore', [TechnicianController::class, 'restore']);
    Route::get('/technicians/trashed', [TechnicianController::class, 'trashed']);
    Route::delete('/technicians/{id}/force', [TechnicianController::class, 'forceDelete']);
    Route::apiResource('technicians', TechnicianController::class);
    Route::get('/technician/{technicienId}/stats', [TechnicianDashboardController::class, 'stats']);
    Route::get('/technician/{technicienId}/tasks', [TechnicianDashboardController::class, 'tasks']);

    /* Services */
    Route::post('/services/{id}/restore', [ServiceController::class, 'restore']);
    Route::get('/services/trashed', [ServiceController::class, 'trashed']);
    Route::delete('/services/{id}/force', [ServiceController::class, 'forceDelete']);
    Route::apiResource('services', ServiceController::class);
    /* Equipments */
    Route::post('/equipments/{id}/restore', [EquipmentController::class, 'restore']);
    Route::get('/equipments/trashed', [EquipmentController::class, 'trashed']);
    Route::delete('/equipments/{id}/force', [EquipmentController::class, 'forceDelete']);
    Route::apiResource('equipments', EquipmentController::class);
    /* Vehicles */
    Route::post('/vehicles/{id}/restore', [VehicleController::class, 'restore']);
    Route::get('/vehicles/trashed', [VehicleController::class, 'trashed']);
    Route::delete('/vehicles/{id}/force', [VehicleController::class, 'forceDelete']);
    Route::apiResource('vehicles', VehicleController::class);
    Route::get('/vehicle/{vehicleId}/stats', [VehicleDashboardController::class, 'stats']);
    Route::get('/vehicle/{vehicleId}/tasks', [VehicleDashboardController::class, 'tasks']);
    /* Devis
    Route::post('/devis/{id}/restore', [DevisController::class, 'restore']);
    Route::get('/devis/trashed', [DevisController::class, 'trashed']);
    Route::delete('/devis/{id}/force', [DevisController::class, 'forceDelete']);
    Route::apiResource('devis', DevisController::class);*/
    Route::post('/devis/{devis}/restore', [DevisController::class, 'restore']);
    Route::delete('/devis/{devis}/force', [DevisController::class, 'forceDelete']);
    Route::put('/devis/{devis}/status', [DevisController::class, 'updateStatus']);
    Route::apiResource('devis', DevisController::class)->parameters([
        'devis' => 'devis'
    ]);

    /* DevisDetails */
    Route::get('/devis/{devis}/devisdetails', [DevisDetailController::class, 'index']);
    Route::post('/devis/{devis}/devisdetails', [DevisDetailController::class, 'store']);
    Route::delete('/devisdetails/{devis_Detail}', [DevisDetailController::class, 'destroy']);
    Route::put('/devisdetails/{devis_Detail}', [DevisDetailController::class, 'update']);
    //Route::apiResource('devis/{devis}/devisdetails', DevisDetailController::class);
    /* Projects */
    Route::put('/projects/{project}/status', [ProjectController::class, 'updateStatus']);
    //Route::get('/projects/{project}/devis', [ProjectController::class, 'showDevis']);
    Route::apiResource('projects', ProjectController::class);
    /* Project Dashboards */
    Route::get('/project/{project}/dashboard', [ProjectDashboardsController::class, 'index']);
    Route::get('/project/{projectId}/stats', [ProjectDashboardsController::class, 'stats']);
    /* project Expense */
    Route::apiResource('projectExpense', ProjectExpenseController::class);
    /* project Task */
    Route::apiResource('projectTask', ProjectTaskController::class);
});
