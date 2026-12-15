<?php

use App\Models\Setting;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        $defaults = [
            'site_theme' => 'light',
            'primary_color' => '#ff0000',
            'global_text_color' => '#000000',
            'global_heading_color' => '#000000',
            'global_button_bg' => '#ff0000',
            'global_button_text' => '#ffffff',
            'global_bg_color' => '#ffffff',
        ];

        foreach ($defaults as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => $value]);
        }

        cache()->forget('public_settings');
        cache()->forget('global_settings');
    }

    public function down(): void
    {
        // Theme values can be reconfigured via Admin -> Settings -> Appearance
    }
};
