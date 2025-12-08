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
        Schema::create('purchase_order_items', function (Blueprint $table) {
            $table->id();
            //purchase_orders
            $table->unsignedBigInteger('purchase_order_id');
            $table->foreign('purchase_order_id', 'fk_po_items_po')
                ->references('id')->on('purchase_orders')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->enum('item_type', ['Service','Equipment'])->index();
            $table->unsignedBigInteger('item_id');

            $table->decimal('quantity', 10, 2);
            $table->decimal('unit_price', 10, 2);
            $table->decimal('total', 12, 2);

            // FK to users (created_by)
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_po_items_user')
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
        Schema::dropIfExists('purchase_order_items');
    }
};
