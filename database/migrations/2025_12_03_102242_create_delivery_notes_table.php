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
        Schema::create('delivery_notes', function (Blueprint $table) {
            $table->id();
            // رقم BL
            $table->string('number')->unique()->index();
            $table->date('date')->index();
            // المشروع
            $table->unsignedBigInteger('project_id')->nullable();
            $table->foreign('project_id', 'fk_bl_project')
                ->references('id')->on('projects')
                ->restrictOnDelete()
                ->cascadeOnUpdate();
            // العميل
            $table->unsignedBigInteger('client_id')->nullable();
            $table->foreign('client_id', 'fk_bl_client')
                ->references('id')->on('clients')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // المجموع (اختياري إذا BL لا يحمل مبالغ)
            $table->decimal('total_ht', 12, 2)->default(0);
            $table->decimal('total_tva', 12, 2)->default(0);
            $table->decimal('total_ttc', 12, 2)->default(0);

            // الحالة
            $table->enum('status', ['Draft', 'Delivered', 'Confirmed'])
                  ->default('Draft')
                  ->index();

            // المستخدم الذي أنشأ
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_bl_user')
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
        Schema::dropIfExists('delivery_notes');
    }
};
