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
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('client_id');
            $table->foreign('client_id', 'fk_projects_client')
                ->references('id')->on('clients')
                ->restrictOnDelete()->cascadeOnUpdate();
            $table->string('name',50)->index();
            $table->text('description')->nullable();
            $table->enum('status', ['Draft', 'In Progress', 'Completed', 'Canceled'])->default('Draft')->index();
            $table->decimal('total_cost', 10, 2)->default(0);
            $table->decimal('total_expenses', 10, 2)->default(0);
            $table->decimal('profit', 10, 2)->default(0);
            $table->date('start_date')->nullable()->index();
            $table->date('end_date')->nullable()->index();

            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_projects_user')
                ->references('id')->on('users')
                ->restrictOnDelete()->cascadeOnUpdate();

            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
{
        Schema::table('projects', function (Blueprint $table) {
            $table->dropForeign('fk_projects_client');
            $table->dropForeign('fk_projects_user');
        });

        Schema::dropIfExists('projects');
    }
    /*public function down(): void
    {
        //Schema::dropIfExists('projects');
        Schema::table('devis', function (Blueprint $table) {
            // لازم تحذف الـ foreign keys قبل ما تسقط الجدول
            $table->dropForeign('fk_devis_project');
            $table->dropForeign('fk_devis_user');
        });

        Schema::dropIfExists('devis');
    }*/

};
