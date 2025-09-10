<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('project_task_vehicles', function (Blueprint $table) {

            $table->id();
            // المهمة (يمكن حذف المهمة وحذف كل السيارات المرتبطة)
            $table->foreignId('project_task_id')
                ->constrained('project_tasks')
                ->cascadeOnDelete()
                ->cascadeOnUpdate()
                ->name('fk_ptv_project_task');

            // السيارة (ممنوع حذف السيارة إذا مربوطة بالمهمة)
            $table->foreignId('vehicle_id')
                ->constrained('vehicles')
                ->restrictOnDelete()
                ->cascadeOnUpdate()
                ->name('fk_ptv_vehicle');

            // التقني (ممنوع حذف التقني إذا مربوط بالمهمة)
            $table->foreignId('technician_id')
                ->constrained('technicians')
                ->restrictOnDelete()
                ->cascadeOnUpdate()
                ->name('fk_ptv_technician');

            // المستخدم الذي أنشأ الربط (ممنوع حذفه)
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_project_task_vehicles_user')
                ->references('id')
                ->on('users')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_task_vehicles');
    }
};
