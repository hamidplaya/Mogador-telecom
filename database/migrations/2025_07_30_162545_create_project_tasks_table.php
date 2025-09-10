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
        Schema::create('project_tasks', function (Blueprint $table) {


            $table->id();
            // المشروع (ممنوع حذف المشروع إذا عنده مهام)
            $table->unsignedBigInteger('project_id');
            $table->foreign('project_id', 'fk_project_tasks_project')
                ->references('id')
                ->on('projects')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // التقني (ممنوع حذف التقني إذا عنده مهام)
            $table->unsignedBigInteger('technician_id');
            $table->foreign('technician_id', 'fk_project_tasks_technician')
                ->references('id')
                ->on('technicians')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // المستخدم الذي أنشأ المهمة (ممنوع حذف المستخدم)
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_project_tasks_user')
                ->references('id')
                ->on('users')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->date('task_date')->index();
            $table->string('description')->nullable();
            $table->decimal('hours_worked', 5, 2)->default(0);
            $table->decimal('hourly_rate', 10, 2)->default(0);
            $table->decimal('total_cost', 10, 2)->default(0);

            $table->softDeletes();
            $table->timestamps();

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_tasks');
    }
};
