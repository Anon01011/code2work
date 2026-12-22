<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'legal_accepted_at')) {
                $table->timestamp('legal_accepted_at')->nullable()->after('remember_token');
            }
        });

        Schema::table('events', function (Blueprint $table) {
            if (! Schema::hasColumn('events', 'event_type')) {
                $table->string('event_type', 40)->default('workshop')->after('slug');
            }
            if (! Schema::hasColumn('events', 'mode')) {
                $table->string('mode', 30)->default('hybrid')->after('event_type');
            }
            if (! Schema::hasColumn('events', 'event_time')) {
                $table->string('event_time', 120)->nullable()->after('event_date');
            }
            if (! Schema::hasColumn('events', 'price')) {
                $table->decimal('price', 10, 2)->default(0)->after('location');
            }
            if (! Schema::hasColumn('events', 'capacity')) {
                $table->unsignedInteger('capacity')->nullable()->after('price');
            }
            if (! Schema::hasColumn('events', 'speaker_name')) {
                $table->string('speaker_name', 120)->nullable()->after('capacity');
            }
            if (! Schema::hasColumn('events', 'speaker_role')) {
                $table->string('speaker_role', 150)->nullable()->after('speaker_name');
            }
            if (! Schema::hasColumn('events', 'is_featured')) {
                $table->boolean('is_featured')->default(false)->after('status');
            }
            if (! Schema::hasColumn('events', 'registration_enabled')) {
                $table->boolean('registration_enabled')->default(true)->after('is_featured');
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'legal_accepted_at')) {
                $table->dropColumn('legal_accepted_at');
            }
        });

        Schema::table('events', function (Blueprint $table) {
            foreach (['event_type', 'mode', 'event_time', 'price', 'capacity', 'speaker_name', 'speaker_role', 'is_featured', 'registration_enabled'] as $col) {
                if (Schema::hasColumn('events', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
