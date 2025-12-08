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
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('invoice_id')->nullable();
            $table->foreign('invoice_id', 'fk_payments__invoices')
                ->references('id')
                ->on('invoices')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unsignedBigInteger('client_id')->nullable();
            $table->foreign('client_id', 'fk_payments__clients')
                ->references('id')
                ->on('clients')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->decimal('amount', 15, 2);
            $table->date('payment_date');
            $table->enum('method', ['cash','bank','check','bill','card'])->default('cash');
            $table->enum('status', ['pending','confirmed','rejected'])->default('pending');
            $table->string('reference')->nullable(); // رقم عملية / رقم شيك / إلخ
            $table->text('note')->nullable();

            // FK: المستخدم الذي أنشأ INVOICE
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_payments_user')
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
        Schema::dropIfExists('payments');
    }
};
