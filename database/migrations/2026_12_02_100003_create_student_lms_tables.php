<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('courses', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('category', 100)->default('Full Stack Development');
            $table->string('level', 60)->default('Beginner to Job-Ready');
            $table->string('duration', 60)->default('16 Weeks');
            $table->text('description');
            $table->string('instructor_name', 150)->default('CODE2WORK Faculty');
            $table->unsignedInteger('total_lessons')->default(24);
            $table->string('thumbnail', 500)->nullable();
            $table->json('modules')->nullable();
            $table->string('status', 30)->default('published');
            $table->timestamps();
        });

        Schema::create('enrollments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('progress_percent')->default(0);
            $table->unsignedInteger('completed_lessons')->default(0);
            $table->string('status', 30)->default('active');
            $table->timestamp('enrolled_at')->useCurrent();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'course_id']);
        });

        Schema::create('assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->string('module_name', 150)->nullable();
            $table->text('description');
            $table->date('due_date')->nullable();
            $table->unsignedSmallInteger('max_score')->default(100);
            $table->timestamps();
        });

        Schema::create('assignment_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assignment_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('submission_url', 500);
            $table->text('notes')->nullable();
            $table->string('status', 30)->default('submitted'); // pending, submitted, graded
            $table->unsignedSmallInteger('score')->nullable();
            $table->text('feedback')->nullable();
            $table->timestamp('submitted_at')->useCurrent();
            $table->timestamps();
            $table->unique(['assignment_id', 'user_id']);
        });

        Schema::create('student_projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title');
            $table->text('summary');
            $table->json('tech_stack')->nullable();
            $table->string('repo_url', 500)->nullable();
            $table->string('live_url', 500)->nullable();
            $table->string('status', 30)->default('in_progress'); // in_progress, submitted, approved
            $table->unsignedTinyInteger('progress_percent')->default(0);
            $table->text('mentor_feedback')->nullable();
            $table->timestamps();
        });

        Schema::create('learning_materials', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title');
            $table->string('topic', 100)->default('Python'); // Python, JavaScript, React, Java, SQL, Data Science
            $table->string('type', 50)->default('guide'); // video, guide, cheatsheet, lab, slides
            $table->string('resource_url', 500)->nullable();
            $table->unsignedSmallInteger('duration_minutes')->default(20);
            $table->text('description');
            $table->timestamps();
        });

        Schema::create('material_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('learning_material_id')->constrained()->cascadeOnDelete();
            $table->boolean('is_completed')->default(false);
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'learning_material_id']);
        });

        Schema::create('certificates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->nullable()->constrained()->nullOnDelete();
            $table->string('certificate_code', 80)->unique();
            $table->string('title');
            $table->timestamp('issued_at')->useCurrent();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('certificates');
        Schema::dropIfExists('material_progress');
        Schema::dropIfExists('learning_materials');
        Schema::dropIfExists('student_projects');
        Schema::dropIfExists('assignment_submissions');
        Schema::dropIfExists('assignments');
        Schema::dropIfExists('enrollments');
        Schema::dropIfExists('courses');
    }
};
