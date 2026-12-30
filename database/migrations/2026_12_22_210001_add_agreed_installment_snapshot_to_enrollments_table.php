<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('enrollments', function (Blueprint $table) {
            $table->decimal('agreed_fee', 10, 2)->nullable()->after('status');
            $table->string('agreed_currency', 10)->nullable()->after('agreed_fee');
            $table->unsignedTinyInteger('agreed_installment_count')->nullable()->after('agreed_currency');
            $table->json('agreed_schedule_json')->nullable()->after('agreed_installment_count');
        });
    }

    public function down(): void
    {
        Schema::table('enrollments', function (Blueprint $table) {
            $table->dropColumn([
                'agreed_fee',
                'agreed_currency',
                'agreed_installment_count',
                'agreed_schedule_json',
            ]);
        });
    }
};
