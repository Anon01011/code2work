<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('admin_audit_logs')) {
            Schema::create('admin_audit_logs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('admin_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('admin_name', 120)->nullable();
                $table->string('admin_email', 160)->nullable();
                $table->string('action', 100)->index();
                $table->string('resource_type', 60)->nullable()->index();
                $table->string('resource_id', 80)->nullable();
                $table->string('resource_label', 180)->nullable();
                $table->string('summary', 500);
                $table->json('changes')->nullable();
                $table->string('ip_address', 64)->nullable();
                $table->string('user_agent', 255)->nullable();
                $table->timestamp('created_at')->useCurrent()->index();
            });
        }

        // Migrate untouched legacy dark defaults on auth-login / auth-register to crisp Light Mode
        if (Schema::hasTable('pages')) {
            $lightStyles = json_encode([
                'bg_color' => '#f8fafc',
                'bg_gradient' => 'radial-gradient(circle at 12% 18%, color-mix(in srgb, var(--accent-gold) 10%, transparent) 0%, transparent 45%), linear-gradient(135deg, #ffffff 0%, #f8fafc 54%, #f1f5f9 100%)',
                'bg_image' => '',
                'bg_image_opacity' => 28,
                'bg_overlay_color' => '#ffffff',
                'bg_overlay_opacity' => 84,
                'animation_preset' => 'floating_orbs',
                'card_style' => 'elevated',
            ]);

            $authPages = DB::table('pages')->whereIn('slug', ['auth-login', 'auth-register'])->get(['id', 'wrapper_styles']);
            foreach ($authPages as $page) {
                $styles = json_decode((string) $page->wrapper_styles, true);
                if (! is_array($styles) || in_array($styles['bg_color'] ?? '', ['', '#0f172a', '#070b14'], true)) {
                    DB::table('pages')->where('id', $page->id)->update(['wrapper_styles' => $lightStyles]);
                }
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_audit_logs');
    }
};
