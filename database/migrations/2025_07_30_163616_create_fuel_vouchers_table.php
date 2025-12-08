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
        Schema::create('fuel_vouchers', function (Blueprint $table) {
            $table->id();
            $table->string('voucher_number', 50)->nullable()->index();

            // السيارة التي استعملت البون
            $table->unsignedBigInteger('vehicle_id');
            $table->foreign('vehicle_id', 'fk_fuel_vouchers_vehicle')
                ->references('id')
                ->on('vehicles')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // التقني المسؤول (اختياري، يمكن يكون اللي كان سايق السيارة)
            $table->unsignedBigInteger('technician_id');
            $table->foreign('technician_id', 'fk_fuel_vouchers_technician')
                ->references('id')
                ->on('technicians')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_fuel_vouchers_user')
                ->references('id')
                ->on('users')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->date('voucher_date')->index();
            $table->date('end_date')->nullable()->index();
            $table->enum('fuel_type', ['Essense', 'Diesel', 'Autre'])->default('Diesel')->index();

            // بيانات البون الكاملة
            $table->decimal('quantity_liters', 8, 2)->default(0);      // مجموع اللترات في البون
            $table->decimal('unit_price', 10, 2)->default(0);
            $table->decimal('total_amount', 10, 2)->default(0);

            // باش نعرف واش البون سالى ولا مزال
            $table->boolean('is_finished')->default(false)->index(); // تم استهلاك البون بالكامل

            $table->string('station_name', 100)->nullable();
            $table->string('notes')->nullable();

            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fuel_vouchers');
    }
};
