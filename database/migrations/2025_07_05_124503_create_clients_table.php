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
        Schema::create('clients', function (Blueprint $table) {
            $table->id();
            $table->string('name', 50)->index();
            $table->string('phone', 10)->unique()->nullable();
            $table->string('address')->nullable()->index();
            $table->string('email', 60)->unique()->nullable();
            // explicit foreign key
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_clients_created_by')->references('id')->on('users')->restrictOnDelete()->cascadeOnUpdate();
            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('clients');
    }
};
