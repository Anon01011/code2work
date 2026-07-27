<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('pages', function (Blueprint $table) {
            $table->boolean('hide_header')->default(false)->after('blocks');
            $table->boolean('hide_footer')->default(false)->after('hide_header');
            $table->string('layout_mode')->nullable()->after('hide_footer');
            $table->string('theme_accent')->nullable()->after('layout_mode');
            $table->string('theme_text_color')->nullable()->after('theme_accent');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pages', function (Blueprint $table) {
            $table->dropColumn(['hide_header', 'hide_footer', 'layout_mode', 'theme_accent', 'theme_text_color']);
        });
    }
};
