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
        Schema::create('technicians', function (Blueprint $table) {
            $table->id();
            $table->string('name', 50)->index();
            $table->enum('type_level', ['junior', 'mid', 'senior'])->default('junior')->index();
            $table->string('phone', 10)->nullable()->unique(); // ممكن تحتاج تعديل الطول حسب الحاجة
            $table->string('email', 60)->nullable()->unique();
            $table->string('address')->nullable();
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade');
            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('technicians');
    }
};
