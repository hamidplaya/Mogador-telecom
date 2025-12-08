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
        Schema::create('advances', function (Blueprint $table) {
            $table->id();
            $table->date('date')->index();
            // التقني الذي أخذ السلفة
            $table->unsignedBigInteger('technician_id');
            $table->foreign('technician_id', 'fk_advances_technician')
                ->references('id')
                ->on('technicians')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // المبلغ المعطى
            $table->decimal('amount_given', 10, 2);

            // المتبقي (يُحدَّث حسب المصاريف)
            $table->decimal('remaining', 10, 2)->default(0);

            // حالة السلفة
            $table->enum('status', ['open', 'closed'])
                ->default('open')
                ->index();

            // المستخدم الذي أعطى المال
            $table->unsignedBigInteger('created_by');
            $table->foreign('created_by', 'fk_advances_user')
                ->references('id')
                ->on('users')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->text('note')->nullable();

            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('advances');
    }
};
