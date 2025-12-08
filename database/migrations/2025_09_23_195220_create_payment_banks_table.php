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
        Schema::create('payment_banks', function (Blueprint $table) {
            $table->id();

            $table->unsignedBigInteger('payment_id')->nullable();
            $table->foreign('payment_id', 'fk_payment_banks__payments')
                ->references('id')
                ->on('payments')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->string('transaction_number');
            $table->string('bank_name');
            $table->date('transfer_date');
            $table->enum('status', ['pending','confirmed','rejected'])->default('pending');

            // FK: المستخدم الذي أنشأ payment_banks
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_payment_banks_user')
                  ->references('id')->on('users')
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
        Schema::dropIfExists('payment_banks');
    }
};
