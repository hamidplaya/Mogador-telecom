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
        Schema::create('delivery_note_items', function (Blueprint $table) {
            $table->id();

            $table->unsignedBigInteger('delivery_note_id');
            $table->foreign('delivery_note_id', 'fk_bl_items__bl')
                ->references('id')->on('delivery_notes')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->enum('item_type', ['Service', 'Equipment'])->index();
            $table->unsignedBigInteger('item_id');

            $table->integer('quantity');
            $table->decimal('unit_price', 10, 2)->default(0);
            $table->decimal('total', 10, 2)->default(0);

            // FK to users (created_by)
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_bl_items_user')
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
        Schema::dropIfExists('delivery_note_items');
    }
};
