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
            $table->unsignedBigInteger('project_task_id');
            $table->foreign('project_task_id', 'fk_ptv_project_task')
                ->references('id')
                ->on('project_tasks')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // السيارة (ممنوع حذف السيارة إذا مربوطة بالمهمة)
            $table->unsignedBigInteger('vehicle_id');
            $table->foreign('vehicle_id', 'fk_ptv_vehicle')
                ->references('id')
                ->on('vehicles')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // التقني (ممنوع حذف التقني إذا مربوط بالمهمة)
            $table->unsignedBigInteger('technician_id');
            $table->foreign('technician_id', 'fk_ptv_technician')
                ->references('id')
                ->on('technicians')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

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
