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
        Schema::create('payment_checks', function (Blueprint $table) {
            $table->id();

            $table->unsignedBigInteger('payment_id')->nullable();
            $table->foreign('payment_id', 'fk_payment_checks__payments')
                ->references('id')
                ->on('payments')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->string('check_number');
            $table->string('bank_name');
            $table->date('issue_date');
            $table->date('due_date');
            $table->enum('status', ['pending','deposited','cleared','bounced'])->default('pending');
            $table->string('check_image')->nullable();
            // FK: المستخدم الذي أنشأ payment_checks
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_payment_checks_user')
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
        Schema::dropIfExists('payment_checks');
    }
};
