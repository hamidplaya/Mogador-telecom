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
        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->string('number')->unique()->index();   // رقم الفاتورة
            $table->date('date')->index();                 // تاريخ الفاتورة
            $table->decimal('total_amount', 12, 2)->default(0); // المجموع النهائي
            $table->enum('status', ['Draft', 'Sent', 'Paid', 'Canceled'])->default('Draft')->index();
            $table->enum('type', ['HT', 'TTC'])
                  ->default('HT')
                  ->index();
            // FK: المستخدم الذي أنشأ الفاتورة
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_invoices_user')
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
        Schema::dropIfExists('invoices');
    }
};
