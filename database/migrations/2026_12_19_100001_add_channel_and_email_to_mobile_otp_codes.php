<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('mobile_otp_codes')) {
            Schema::table('mobile_otp_codes', function (Blueprint $table) {
                if (! Schema::hasColumn('mobile_otp_codes', 'channel')) {
                    $table->string('channel', 20)->default('mobile')->after('user_id')->index();
                }
                if (! Schema::hasColumn('mobile_otp_codes', 'target_email')) {
                    $table->string('target_email', 255)->nullable()->after('phone_normalized')->index();
                }
            });

            Schema::table('mobile_otp_codes', function (Blueprint $table) {
                $table->string('phone_normalized', 20)->nullable()->change();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('mobile_otp_codes')) {
            Schema::table('mobile_otp_codes', function (Blueprint $table) {
                if (Schema::hasColumn('mobile_otp_codes', 'target_email')) {
                    $table->dropIndex(['target_email']);
                    $table->dropColumn('target_email');
                }
                if (Schema::hasColumn('mobile_otp_codes', 'channel')) {
                    $table->dropIndex(['channel']);
                    $table->dropColumn('channel');
                }
            });
        }
    }
};
