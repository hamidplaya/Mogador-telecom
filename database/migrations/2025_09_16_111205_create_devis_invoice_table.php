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
        Schema::create('devis_invoice', function (Blueprint $table) {
            $table->id();

            $table->unsignedBigInteger('invoice_id');
            $table->foreign('invoice_id', 'fk_devis_invoice__invoices')
                ->references('id')
                ->on('invoices')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

             //   أنشأ الربط (ممنوع حذفه)
            $table->unsignedBigInteger('devis_id');
            $table->foreign('devis_id', 'fk_devis_invoice__devis')
                ->references('id')
                ->on('devis')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

             // المستخدم الذي أنشأ الربط (ممنوع حذفه)
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_devis_invoice__users')
                ->references('id')
                ->on('users')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unique(['invoice_id', 'devis_id'], 'uq_invoice_devis'); // يمنع التكرار

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('devis_invoice');
    }
};
