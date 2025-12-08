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
        Schema::create('bank_transactions', function (Blueprint $table) {
            $table->id();

            $table->unsignedBigInteger('bank_account_id');
            $table->foreign('bank_account_id', 'fk_bank_transactions__bank_accounts')
                ->references('id')
                ->on('bank_accounts')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // يمكن تربطه بـ payment إذا كانت الحركة جاية من زبون:
            $table->unsignedBigInteger('payment_id')->nullable();
            $table->foreign('payment_id', 'fk_bank_transactions__payments')
                ->references('id')
                ->on('payments')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->date('transaction_date')->index();
            $table->enum('type', ['credit','debit']); // داخل / خارج
            $table->decimal('amount', 15, 2);
            $table->string('description')->nullable(); // مثلاً: "تحصيل شيك رقم XXXX" أو "دفع فاتورة كراء"
            $table->string('reference')->nullable(); // رقم قيد بنكي إن وجد

            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_bank_transactions_user')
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
        Schema::dropIfExists('bank_transactions');
    }
};
