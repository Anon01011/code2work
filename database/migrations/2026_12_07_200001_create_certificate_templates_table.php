<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('certificate_templates', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('slug', 160)->unique();
            $table->string('course_type', 120)->default('All')->index();
            $table->string('layout_style', 60)->default('classic_gold');
            $table->string('description', 500)->nullable();
            $table->json('settings');
            $table->boolean('is_default')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::table('courses', function (Blueprint $table) {
            if (! Schema::hasColumn('courses', 'certificate_template_id')) {
                $table->foreignId('certificate_template_id')
                    ->nullable()
                    ->after('status')
                    ->constrained('certificate_templates')
                    ->nullOnDelete();
            }
        });

        Schema::table('certificates', function (Blueprint $table) {
            if (! Schema::hasColumn('certificates', 'certificate_template_id')) {
                $table->foreignId('certificate_template_id')
                    ->nullable()
                    ->after('course_id')
                    ->constrained('certificate_templates')
                    ->nullOnDelete();
            }
            if (! Schema::hasColumn('certificates', 'custom_data')) {
                $table->json('custom_data')->nullable()->after('title');
            }
        });
    }

    public function down(): void
    {
        Schema::table('certificates', function (Blueprint $table) {
            if (Schema::hasColumn('certificates', 'certificate_template_id')) {
                $table->dropConstrainedForeignId('certificate_template_id');
            }
            if (Schema::hasColumn('certificates', 'custom_data')) {
                $table->dropColumn('custom_data');
            }
        });

        Schema::table('courses', function (Blueprint $table) {
            if (Schema::hasColumn('courses', 'certificate_template_id')) {
                $table->dropConstrainedForeignId('certificate_template_id');
            }
        });

        Schema::dropIfExists('certificate_templates');
    }
};
