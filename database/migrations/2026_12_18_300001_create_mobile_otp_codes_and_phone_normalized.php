<?php

use App\Support\PhoneHelper;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('users', 'phone_normalized')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('phone_normalized', 20)->nullable()->index()->after('phone');
            });

            DB::table('users')->whereNotNull('phone')->orderBy('id')->each(function ($user) {
                $norm = PhoneHelper::normalize($user->phone);
                if ($norm !== null) {
                    DB::table('users')->where('id', $user->id)->update(['phone_normalized' => $norm]);
                }
            });
        }

        if (! Schema::hasTable('mobile_otp_codes')) {
            Schema::create('mobile_otp_codes', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
                $table->string('phone_normalized', 20)->index();
                $table->string('code_hash', 255);
                $table->unsignedTinyInteger('attempts')->default(0);
                $table->unsignedTinyInteger('max_attempts')->default(5);
                $table->timestamp('expires_at')->index();
                $table->timestamp('consumed_at')->nullable()->index();
                $table->string('ip_address', 45)->nullable();
                $table->timestamps();

                $table->index(['phone_normalized', 'consumed_at']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('mobile_otp_codes');

        if (Schema::hasColumn('users', 'phone_normalized')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropIndex(['phone_normalized']);
                $table->dropColumn('phone_normalized');
            });
        }
    }
};
