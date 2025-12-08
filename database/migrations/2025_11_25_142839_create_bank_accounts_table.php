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
        Schema::create('bank_accounts', function (Blueprint $table) {
            $table->id();
            $table->string('name');                // اسم الحساب (مثلاً: "الحساب الجاري الرئيسي")
            $table->string('bank_name');           // اسم البنك (مثلاً: Attijariwafa Bank)
            $table->string('account_number');      // رقم الحساب / RIB
            $table->string('currency')->default('MAD');
            $table->decimal('opening_balance', 15, 2)->default(0); // الرصيد الافتتاحي
            $table->boolean('is_active')->default(true);

            // FK: المستخدم الذي أنشأ bank_accounts
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_bank_accounts_user')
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
        Schema::dropIfExists('bank_accounts');
    }
};
