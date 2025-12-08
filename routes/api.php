<?php

use App\Http\Controllers\Admin\UserManagementController;
use App\Http\Controllers\AdvanceController;
use App\Http\Controllers\AdvanceExpenseController;
use App\Http\Controllers\BankAccountController;
use App\Http\Controllers\BankTransactionController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\ClientDashboardController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DeliveryNoteController;
use App\Http\Controllers\DeliveryNoteItemController;
use App\Http\Controllers\DevisController;
use App\Http\Controllers\DevisDetailController;
use App\Http\Controllers\EquipmentController;
use App\Http\Controllers\FuelVoucherController;
use App\Http\Controllers\FuelVoucherProjectExpenseController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProjectDashboardsController;
use App\Http\Controllers\ProjectExpenseController;
use App\Http\Controllers\ProjectTaskController;
use App\Http\Controllers\PurchaseOrderController;
use App\Http\Controllers\PurchaseOrderItemController;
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
/* 🟢 Routes خاصة بالأدمن فقط */
Route::middleware(['auth:sanctum', 'admin'])
    ->prefix('admin')
    ->group(function () {
        Route::get('/users', [UserManagementController::class, 'index']);
        Route::post('/users', [UserManagementController::class, 'store']);
        Route::get('/users/{user}', [UserManagementController::class, 'show']);
        Route::put('/users/{user}', [UserManagementController::class, 'update']);
        Route::delete('/users/{user}', [UserManagementController::class, 'destroy']);
        Route::patch('/users/{user}/toggle-active', [UserManagementController::class, 'toggleActive']);
        Route::post('/users/{user}/profile-photo', [UserManagementController::class, 'profilePhoto']);
});

Route::middleware('auth:sanctum', 'is_active')->group(function () {
    /* Dashboard */
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/dashboard/projectStates', [DashboardController::class, 'getProjectStates']);
    Route::get('/dashboard/devisStates', [DashboardController::class, 'getDevisStates']);
    Route::get('/dashboard/invoiceStates', [DashboardController::class, 'getInvoiceStates']);
    Route::get('/dashboard/projectLists', [DashboardController::class, 'getProjectLists']);
    //chart data
    Route::get('/dashboard/project-chart', [DashboardController::class, 'getProjectChart']);
    Route::get('/dashboard/monthly-stats', [DashboardController::class, 'getMonthlyStats']);
    /* clients */
    Route::post('clients/{id}/restore', [ClientController::class, 'restore']);
    Route::get('/clients/trashed', [ClientController::class, 'trashed']);
    Route::delete('/clients/{id}/force', [ClientController::class, 'forceDelete']);
    Route::apiResource('clients', ClientController::class);
    Route::get('/client/{clientId}/stats', [ClientDashboardController::class, 'stats']);
    Route::post('/clients/import', [ClientController::class, 'import']);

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
    /* Devis */
    Route::get('/devis/latest-number', [DevisController::class, 'latestNumber']);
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
    Route::delete('/projectTaskVehicles/{projectTaskVehicle}', [ProjectTaskController::class, 'deleteProjectTaskVehicle']);
    /* invoices */
    Route::get('/invoices/latest-number', [InvoiceController::class, 'latestNumber']);
    Route::get('/invoices/freedevis', [InvoiceController::class, 'freeDevis']);
    Route::put('/invoices/{invoice}/status', [InvoiceController::class, 'updateStatus']);
    Route::put('/invoices/{invoice}/date', [InvoiceController::class, 'updateDate']);
    Route::apiResource('invoices', InvoiceController::class);
    Route::get('/invoices/{invoiceId}/stats', [InvoiceController::class, 'stats']);
    Route::get('/invoices/{invoiceId}/relations', [InvoiceController::class, 'relations']);
    Route::post('/invoices/{invoiceId}/attachDevis', [InvoiceController::class, 'attachDevis']);
    Route::delete('/invoices/{id}/destroyInoiceDevis', [InvoiceController::class, 'destroyInoiceDevis']);
    /* Payments */
    Route::post('/payments/{payment}/check-photo', [PaymentController::class, 'checkPhoto']);
    Route::apiResource('payments', PaymentController::class);
    /* Advances */
    Route::put('/advances/{advance}/status', [AdvanceController::class, 'updateStatus']);
    Route::apiResource('advances', AdvanceController::class);
    /* AdvanceExpense */
    //Route::apiResource('advanceexpenses', AdvanceExpenseController::class);
    Route::get('/advance/{advance}/advanceexpenses', [AdvanceExpenseController::class, 'index']);
    /* FuelVouchers */
    Route::get('/fuelvouchers/latest-number', [FuelVoucherController::class, 'latestNumber']);
    Route::put('/fuelvouchers/{fuelvoucher}/status', [FuelVoucherController::class, 'updateStatus']);
    Route::apiResource('fuelvouchers', FuelVoucherController::class);
    /* BankAccounts */
    Route::apiResource('bankaccounts', BankAccountController::class);
    /* BankTransactions */
    Route::apiResource('banktransactions', BankTransactionController::class);
    /* FuelVoucherProjectExpense */
    Route::get('/fuelvoucher/{fuelvoucher}/projectexpense', [FuelVoucherProjectExpenseController::class, 'index']);
    Route::get('/fuelvoucherprojectexpense/projectsUsed', [FuelVoucherProjectExpenseController::class, 'projectsUsed']);
    Route::apiResource('fuelvoucherprojectexpense', FuelVoucherProjectExpenseController::class);
    /* PurchaseOrder */
    Route::put('/purchaseorders/{purchaseorder}/status', [PurchaseOrderController::class, 'updateStatus']);
    Route::get('/purchaseorders/latest-number', [PurchaseOrderController::class, 'latestNumber']);
    Route::post('/purchaseorders/{id}/attach-devis', [PurchaseOrderController::class, 'attachDevis']);
    Route::get('/purchaseorders/freedevis', [PurchaseOrderController::class, 'freeDevis']);
    Route::post('/purchaseorders/{id}/create-devis', [PurchaseOrderController::class, 'createDevis']);
    Route::apiResource('purchaseorders', PurchaseOrderController::class);
    /* PurchaseOrderItem */
    Route::get('/purchaseorderitems/{purchaseorder}', [PurchaseOrderItemController::class, 'index']);
    Route::post('/purchaseorderitems/{purchaseorder}', [PurchaseOrderItemController::class, 'store']);
    Route::delete('/purchaseorderitems/{purchaseorder}/{purchaseorderitems}', [PurchaseOrderItemController::class, 'destroy']);
    Route::put('/purchaseorderitems/{purchaseorder}/{purchaseorderitems}', [PurchaseOrderItemController::class, 'update']);
    /* deliverynotes */
    Route::get('/deliverynotes/latest-number', [DeliveryNoteController::class, 'latestNumber']);
    Route::apiResource('deliverynotes', DeliveryNoteController::class);
    /* deliverynoteItem */
    Route::get('/deliverynoteitems/{deliverynote}', [DeliveryNoteItemController::class, 'index']);
    Route::post('/deliverynoteitems/{deliverynote}', [DeliveryNoteItemController::class, 'store']);
    Route::delete('/deliverynoteitems/{deliverynote}/{deliverynoteitem}', [DeliveryNoteItemController::class, 'destroy']);
    Route::put('/deliverynoteitems/{deliverynote}/{deliverynoteitem}', [DeliveryNoteItemController::class, 'update']);

});
