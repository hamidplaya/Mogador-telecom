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
        Schema::create('delivery_note_purchase_order', function (Blueprint $table) {
            $table->id();

            //delivery_notes
            $table->unsignedBigInteger('delivery_note_id');
            $table->foreign('delivery_note_id', 'fk_dlnpo_delivery_note')
                ->references('id')->on('delivery_notes')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            //purchase_orders
            $table->unsignedBigInteger('purchase_order_id');
            $table->foreign('purchase_order_id', 'fk_dlnpo_purchase_order')
                ->references('id')->on('purchase_orders')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // المستخدم الذي أنشأ
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_dlnpo_user')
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
        Schema::dropIfExists('delivery_note_purchase_order');
    }
};
