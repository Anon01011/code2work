<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('learning_materials', function (Blueprint $table) {
            $table->string('delivery_mode', 20)->default('url')->after('type'); // url | downloadable | reading
            $table->longText('reading_content')->nullable()->after('resource_url');
            $table->string('file_path', 500)->nullable()->after('reading_content');
            $table->string('file_name', 255)->nullable()->after('file_path');
            $table->unsignedBigInteger('file_size')->nullable()->after('file_name');
            $table->string('mime_type', 120)->nullable()->after('file_size');
        });

        Schema::table('assignments', function (Blueprint $table) {
            $table->string('delivery_mode', 20)->default('reading')->after('module_name'); // reading | url | downloadable
            $table->string('resource_url', 500)->nullable()->after('description');
            $table->longText('reading_content')->nullable()->after('resource_url');
            $table->string('file_path', 500)->nullable()->after('reading_content');
            $table->string('file_name', 255)->nullable()->after('file_path');
            $table->unsignedBigInteger('file_size')->nullable()->after('file_name');
            $table->string('mime_type', 120)->nullable()->after('file_size');
        });

        Schema::table('assignment_submissions', function (Blueprint $table) {
            $table->string('submission_url', 500)->nullable()->change();
            $table->string('submission_file_path', 500)->nullable()->after('submission_url');
            $table->string('submission_file_name', 255)->nullable()->after('submission_file_path');
            $table->unsignedBigInteger('submission_file_size')->nullable()->after('submission_file_name');
        });
    }

    public function down(): void
    {
        Schema::table('assignment_submissions', function (Blueprint $table) {
            $table->dropColumn(['submission_file_path', 'submission_file_name', 'submission_file_size']);
        });

        Schema::table('assignments', function (Blueprint $table) {
            $table->dropColumn([
                'delivery_mode', 'resource_url', 'reading_content',
                'file_path', 'file_name', 'file_size', 'mime_type',
            ]);
        });

        Schema::table('learning_materials', function (Blueprint $table) {
            $table->dropColumn([
                'delivery_mode', 'reading_content',
                'file_path', 'file_name', 'file_size', 'mime_type',
            ]);
        });
    }
};
