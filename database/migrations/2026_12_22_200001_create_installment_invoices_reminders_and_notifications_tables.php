<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->string('invoice_number', 50)->unique();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->foreignId('enrollment_id')->nullable()->constrained('enrollments')->nullOnDelete();
            $table->foreignId('payment_id')->nullable()->constrained('payments')->nullOnDelete();
            $table->string('invoice_type', 30)->default('installment'); // installment, full, remaining_balance, credit_note
            $table->string('status', 30)->default('pending'); // draft, pending, paid, partially_paid, overdue, cancelled, refunded, partially_refunded
            $table->string('payment_plan', 20)->default('full'); // full | installment
            $table->unsignedTinyInteger('installment_number')->nullable();
            $table->unsignedTinyInteger('total_installments')->nullable();
            $table->string('currency', 10)->default('INR');
            $table->decimal('original_course_fee', 10, 2)->default(0);
            $table->decimal('previously_paid', 10, 2)->default(0);
            $table->decimal('current_amount', 10, 2)->default(0);
            $table->decimal('tax_amount', 10, 2)->default(0);
            $table->decimal('total_payable', 10, 2)->default(0);
            $table->decimal('remaining_balance', 10, 2)->default(0);
            $table->decimal('refunded_amount', 10, 2)->default(0);
            $table->date('due_date')->nullable();
            $table->timestamp('issued_at')->useCurrent();
            $table->timestamp('paid_at')->nullable();
            $table->string('payment_method', 100)->nullable();
            $table->string('payment_reference', 120)->nullable();
            $table->string('transaction_id', 120)->nullable();
            $table->json('organization_snapshot')->nullable();
            $table->json('student_snapshot')->nullable();
            $table->json('course_snapshot')->nullable();
            $table->json('schedule_snapshot')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status']);
            $table->index(['course_id', 'status']);
            $table->index(['payment_id']);
        });

        Schema::create('installment_reminder_logs', function (Blueprint $table) {
            $table->id();
            $table->string('event_key', 160)->nullable()->unique();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('enrollment_id')->nullable()->constrained('enrollments')->nullOnDelete();
            $table->foreignId('invoice_id')->nullable()->constrained('invoices')->nullOnDelete();
            $table->foreignId('payment_id')->nullable()->constrained('payments')->nullOnDelete();
            $table->unsignedTinyInteger('installment_number')->nullable();
            $table->string('reminder_type', 60);
            $table->string('recipient_email', 255)->nullable();
            $table->date('scheduled_for')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->string('delivery_status', 30)->default('scheduled'); // scheduled, queued, sent, failed, skipped
            $table->unsignedSmallInteger('attempt_count')->default(0);
            $table->text('failure_reason')->nullable();
            $table->string('trigger_source', 20)->default('automatic'); // automatic | manual
            $table->foreignId('triggered_by_admin_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('subject', 255)->nullable();
            $table->json('meta')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'course_id', 'reminder_type']);
            $table->index(['delivery_status', 'scheduled_for']);
        });

        Schema::create('admin_notifications', function (Blueprint $table) {
            $table->id();
            $table->string('event_type', 60);
            $table->string('severity', 20)->default('info'); // info, success, warning, danger
            $table->string('title', 180);
            $table->text('message');
            $table->string('action_url', 255)->nullable();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('course_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('payment_id')->nullable()->constrained('payments')->nullOnDelete();
            $table->foreignId('invoice_id')->nullable()->constrained('invoices')->nullOnDelete();
            $table->boolean('is_read')->default(false);
            $table->timestamp('read_at')->nullable();
            $table->foreignId('read_by_admin_id')->nullable()->constrained('users')->nullOnDelete();
            $table->json('meta')->nullable();
            $table->timestamps();

            $table->index(['is_read', 'created_at']);
            $table->index(['event_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_notifications');
        Schema::dropIfExists('installment_reminder_logs');
        Schema::dropIfExists('invoices');
    }
};
