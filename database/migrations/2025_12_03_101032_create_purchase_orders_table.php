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
        Schema::create('purchase_orders', function (Blueprint $table) {
            $table->id();
            // FK: المشروع
            $table->unsignedBigInteger('project_id');
            $table->foreign('project_id', 'fk_po_project')
                ->references('id')->on('projects')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // FK: العميل
            $table->unsignedBigInteger('client_id');
            $table->foreign('client_id', 'fk_po_client')
                ->references('id')->on('clients')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // رقم الطلب
            $table->string('number')->unique()->index();

            // التاريخ
            $table->date('date')->index();

            // المبالغ
            $table->decimal('total_ht', 10, 2)->default(0);
            $table->decimal('tva_rate', 5, 2)->default(20.00);
            $table->decimal('total_ttc', 10, 2)->default(0);
            $table->enum('status', ['Draft','Approved','Partially Delivered','Delivered','Canceled'])->default('Draft')->index();
            // الربط مع Devis (اختياري)
            $table->unsignedBigInteger('devis_id')->nullable();
            $table->foreign('devis_id', 'fk_po_devis')
                ->references('id')->on('devis')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // المستخدم الذي أنشأ
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_po_user')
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
        Schema::dropIfExists('purchase_orders');
    }
};
