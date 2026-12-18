<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('course_cart_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('course_id')->constrained('courses')->cascadeOnDelete();
            $table->foreignId('payment_id')->nullable()->constrained('payments')->nullOnDelete();
            $table->string('status', 32)->default('in_cart')->index(); // in_cart | checkout_started | payment_abandoned | converted | removed
            $table->decimal('amount', 10, 2)->default(0);
            $table->string('currency', 10)->default('INR');
            $table->string('source', 60)->nullable();
            $table->string('abandoned_reason', 500)->nullable();
            $table->string('follow_up_status', 32)->default('pending')->index(); // pending | contacted | recovered | closed
            $table->text('admin_notes')->nullable();
            $table->timestamp('added_at')->nullable();
            $table->timestamp('checkout_started_at')->nullable();
            $table->timestamp('abandoned_at')->nullable();
            $table->timestamp('converted_at')->nullable();
            $table->timestamp('followed_up_at')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'course_id']);
            $table->index(['status', 'updated_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('course_cart_items');
    }
};
