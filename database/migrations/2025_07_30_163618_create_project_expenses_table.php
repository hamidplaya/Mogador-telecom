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
        Schema::create('project_expenses', function (Blueprint $table) {

            $table->id();

            // المشروع (ممنوع يتحذف إذا عندو مصاريف)
            $table->foreignId('project_id')
                ->constrained('projects')
                ->restrictOnDelete()
                ->cascadeOnUpdate()
                ->name('fk_project_expenses_project');

            $table->enum('type', ['Service', 'Equipment', 'Material','Transport', 'Other'])->index();
            $table->string('title', 50)->nullable()->index();
            $table->string('description')->nullable();
            $table->decimal('amount', 10, 2);
            $table->date('expense_date')->index();

            // لو المستخدم عندو مصاريف → مايمكنش يتحدف (restrict)
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_project_expenses_user')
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
        Schema::dropIfExists('project_expenses');
    }
};
