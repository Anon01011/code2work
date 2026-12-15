<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone', 40)->nullable()->after('is_admin');
            $table->string('cohort', 100)->nullable()->after('phone');
            $table->string('target_role', 150)->nullable()->after('cohort');
            $table->text('bio')->nullable()->after('target_role');
            $table->string('github_url', 255)->nullable()->after('bio');
            $table->string('linkedin_url', 255)->nullable()->after('github_url');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['phone', 'cohort', 'target_role', 'bio', 'github_url', 'linkedin_url']);
        });
    }
};
