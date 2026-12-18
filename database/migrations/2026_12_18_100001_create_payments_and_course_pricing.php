<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->decimal('price', 10, 2)->default(0)->after('total_lessons');
            $table->decimal('discount_price', 10, 2)->nullable()->after('price');
            $table->boolean('is_free')->default(false)->after('discount_price');
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->string('receipt_number', 40)->unique();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->foreignId('enrollment_id')->nullable()->constrained('enrollments')->nullOnDelete();
            $table->string('gateway', 30); // razorpay, offline, free, admin_manual
            $table->string('payment_method_label', 80)->nullable();
            $table->decimal('amount', 10, 2);
            $table->string('currency', 10)->default('INR');
            $table->string('status', 30)->default('created'); // created, pending_verification, paid, failed, rejected, refunded
            $table->string('gateway_order_id', 120)->nullable()->index();
            $table->string('gateway_payment_id', 120)->nullable()->unique();
            $table->string('gateway_signature', 255)->nullable();
            $table->string('offline_reference', 120)->nullable();
            $table->text('offline_notes')->nullable();
            $table->string('proof_path', 500)->nullable();
            $table->string('proof_name', 255)->nullable();
            $table->text('admin_notes')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->json('meta')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status']);
            $table->index(['course_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');

        Schema::table('courses', function (Blueprint $table) {
            $table->dropColumn(['price', 'discount_price', 'is_free']);
        });
    }
};
