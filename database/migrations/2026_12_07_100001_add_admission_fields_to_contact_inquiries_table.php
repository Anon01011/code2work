<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('contact_inquiries', function (Blueprint $table) {
            if (! Schema::hasColumn('contact_inquiries', 'phone')) {
                $table->string('phone', 40)->nullable()->after('email');
            }
            if (! Schema::hasColumn('contact_inquiries', 'course_id')) {
                $table->foreignId('course_id')->nullable()->after('phone')->constrained('courses')->nullOnDelete();
            }
            if (! Schema::hasColumn('contact_inquiries', 'converted_user_id')) {
                $table->foreignId('converted_user_id')->nullable()->after('status')->constrained('users')->nullOnDelete();
            }
            if (! Schema::hasColumn('contact_inquiries', 'converted_at')) {
                $table->timestamp('converted_at')->nullable()->after('converted_user_id');
            }
        });
    }

    public function down(): void
    {
        Schema::table('contact_inquiries', function (Blueprint $table) {
            if (Schema::hasColumn('contact_inquiries', 'converted_user_id')) {
                $table->dropConstrainedForeignId('converted_user_id');
            }
            if (Schema::hasColumn('contact_inquiries', 'course_id')) {
                $table->dropConstrainedForeignId('course_id');
            }
            $dropCols = array_values(array_filter(
                ['phone', 'converted_at'],
                fn ($col) => Schema::hasColumn('contact_inquiries', $col)
            ));
            if (! empty($dropCols)) {
                $table->dropColumn($dropCols);
            }
        });
    }
};
