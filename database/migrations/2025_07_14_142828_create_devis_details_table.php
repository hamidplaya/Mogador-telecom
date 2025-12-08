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
        Schema::create('devis_details', function (Blueprint $table) {
            $table->id();
            // FK to devis
            $table->foreignId('devis_id', 'fk_devis_detail_devis')
                ->constrained('devis')
                ->restrictOnDelete();
            $table->enum('item_type', ['Service', 'Equipment'])->index();
            $table->unsignedBigInteger('item_id');
            $table->decimal('quantity', 10, 2);
            $table->decimal('unit_price', 10, 2);
            $table->decimal('total_price', 10, 2);
            // FK to users (created_by)
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_devis_details_user')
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
        //Schema::dropIfExists('devis__details');
        Schema::table('devis_details', function (Blueprint $table) {
            $table->dropForeign('fk_devis_detail_devis');
            $table->dropForeign('fk_devis_details_user');
        });

        Schema::dropIfExists('devis_details');
    }
};
