<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('course_lessons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->string('module_name', 150)->default('Module 1');
            $table->string('title', 200);
            $table->string('lesson_type', 40)->default('reading'); // reading, video, lab, link
            $table->unsignedSmallInteger('duration_minutes')->default(20);
            $table->text('summary')->nullable();
            $table->longText('content')->nullable();
            $table->string('video_url', 500)->nullable();
            $table->foreignId('learning_material_id')->nullable()->constrained('learning_materials')->nullOnDelete();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        Schema::create('lesson_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('course_lesson_id')->constrained('course_lessons')->cascadeOnDelete();
            $table->boolean('is_completed')->default(false);
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('last_viewed_at')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'course_lesson_id']);
        });

        Schema::table('enrollments', function (Blueprint $table) {
            $table->foreignId('current_lesson_id')
                ->nullable()
                ->after('completed_lessons')
                ->constrained('course_lessons')
                ->nullOnDelete();
            $table->timestamp('last_accessed_at')->nullable()->after('completed_at');
        });
    }

    public function down(): void
    {
        Schema::table('enrollments', function (Blueprint $table) {
            $table->dropConstrainedForeignId('current_lesson_id');
            $table->dropColumn('last_accessed_at');
        });

        Schema::dropIfExists('lesson_progress');
        Schema::dropIfExists('course_lessons');
    }
};
