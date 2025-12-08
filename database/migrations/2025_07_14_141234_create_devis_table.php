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
        Schema::create('devis', function (Blueprint $table) {
            $table->id();
            // Project FK
            $table->unsignedBigInteger('project_id');
            $table->foreign('project_id', 'fk_devis_project')
                ->references('id')->on('projects')
                ->restrictOnDelete()
                ->cascadeOnUpdate();
            $table->string('number')->index();
            $table->date('date')->index();
            $table->date('expiration_date')->index();
            $table->decimal('total_amount', 10, 2)->default(0);
            $table->decimal('tva_rate', 5, 2)->default(20.00);   // نسبة TVA
            $table->decimal('total_ht', 10, 2)->default(0.00);   // المجموع بدون TVA
            $table->decimal('total_ttc', 10, 2)->default(0.00);  // المجموع مع TVA
            $table->enum('status', ['Sent', 'Approved', 'Rejected'])->default('Sent')->index();
            // User FK
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_devis_user')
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
        //Schema::dropIfExists('devis');
        Schema::table('devis', function (Blueprint $table) {
            $table->dropForeign('fk_devis_project');
            $table->dropForeign('fk_devis_user');
        });
        Schema::dropIfExists('devis');
    }
};
