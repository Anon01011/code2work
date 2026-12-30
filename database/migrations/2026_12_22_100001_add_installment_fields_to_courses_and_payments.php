<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->boolean('allow_installments')->default(false)->after('is_free');
            $table->unsignedTinyInteger('installment_count')->nullable()->after('allow_installments');
            $table->string('installment_frequency', 30)->nullable()->after('installment_count'); // auto_duration, weekly, biweekly, monthly, custom_days
            $table->unsignedSmallInteger('installment_interval_days')->nullable()->after('installment_frequency');
            $table->json('installment_plan_json')->nullable()->after('installment_interval_days');
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->string('payment_plan', 20)->default('full')->after('currency'); // full | installment
            $table->unsignedTinyInteger('installment_number')->nullable()->after('payment_plan');
            $table->unsignedTinyInteger('total_installments')->nullable()->after('installment_number');
            $table->date('due_date')->nullable()->after('total_installments');
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn(['payment_plan', 'installment_number', 'total_installments', 'due_date']);
        });

        Schema::table('courses', function (Blueprint $table) {
            $table->dropColumn([
                'allow_installments',
                'installment_count',
                'installment_frequency',
                'installment_interval_days',
                'installment_plan_json',
            ]);
        });
    }
};
