<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Config;
use Inertia\Inertia;

class AdminSettingController extends Controller
{
    /**
     * Display all settings grouped by category.
     */
    public function index()
    {
        $settings = Setting::pluck('value', 'key')->all();

        return Inertia::render('Admin/Settings', [
            'settingsData' => $settings,
        ]);
    }

    /**
     * Update all settings including logos and SMTP config.
     */
    public function update(Request $request)
    {
        $validated = $request->validate([
            // General / Branding
            'site_name'              => 'required|string|max:255',
            'site_tagline'           => 'required|string|max:255',
            'contact_email'          => 'required|email|max:255',
            'contact_phone'          => 'required|string|max:50',
            'address'                => 'nullable|string|max:500',
            'footer_description'     => 'nullable|string|max:1000',
            'working_hours'          => 'nullable|string|max:255',
            'header_logo'            => 'nullable',
            'footer_logo'            => 'nullable',
            'site_favicon'           => 'nullable',
            'header_logo_url'        => 'nullable|string|max:1000',
            'footer_logo_url'        => 'nullable|string|max:1000',
            'site_favicon_url'       => 'nullable|string|max:1000',

            // Theme & Global Styling
            'site_theme'             => 'nullable|string|max:50',
            'primary_color'          => 'nullable|string|max:50',
            'global_text_color'      => 'nullable|string|max:50',
            'global_heading_color'   => 'nullable|string|max:50',
            'global_button_bg'       => 'nullable|string|max:50',
            'global_button_text'     => 'nullable|string|max:50',
            'global_bg_color'        => 'nullable|string|max:50',
            'h1_size'                => 'nullable|string|max:50',
            'h2_size'                => 'nullable|string|max:50',
            'h3_size'                => 'nullable|string|max:50',
            'h4_size'                => 'nullable|string|max:50',
            'h5_size'                => 'nullable|string|max:50',
            'h6_size'                => 'nullable|string|max:50',

            // SEO
            'default_meta_title'       => 'required|string|max:255',
            'default_meta_description' => 'required|string|max:1000',
            'default_meta_keywords'    => 'required|string|max:500',
            'google_analytics_id'      => 'nullable|string|max:50',
            'google_search_console'    => 'nullable|string|max:200',

            // Social
            'facebook_link'          => 'nullable|url|max:255',
            'instagram_link'         => 'nullable|url|max:255',
            'linkedin_link'          => 'nullable|url|max:255',
            'youtube_link'           => 'nullable|url|max:255',
            'twitter_link'           => 'nullable|url|max:255',
            'show_footer_social'     => 'nullable|in:0,1',
            'show_contact_social'    => 'nullable|in:0,1',
            'show_facebook_footer'   => 'nullable|in:0,1',
            'show_facebook_contact'  => 'nullable|in:0,1',
            'show_instagram_footer'  => 'nullable|in:0,1',
            'show_instagram_contact' => 'nullable|in:0,1',
            'show_linkedin_footer'   => 'nullable|in:0,1',
            'show_linkedin_contact'  => 'nullable|in:0,1',
            'show_youtube_footer'    => 'nullable|in:0,1',
            'show_youtube_contact'   => 'nullable|in:0,1',
            'show_twitter_footer'    => 'nullable|in:0,1',
            'show_twitter_contact'   => 'nullable|in:0,1',

            // SMTP
            'smtp_host'       => 'nullable|string|max:255',
            'smtp_port'       => 'nullable|integer|between:1,65535',
            'smtp_username'   => 'nullable|string|max:255',
            'smtp_password'   => 'nullable|string|max:255',
            'smtp_encryption' => 'nullable|in:tls,ssl,none',
            'smtp_from_email' => 'nullable|email|max:255',
            'smtp_from_name'  => 'nullable|string|max:100',

            // Reading / System & Security Controls
            'items_per_page'            => 'nullable|integer|min:1|max:100',
            'maintenance_mode'          => 'nullable|in:0,1',
            'registration_open'         => 'nullable|in:0,1',
            'footer_text'               => 'nullable|string|max:500',
            'max_login_attempts'        => 'nullable|integer|between:1,20',
            'lockout_duration_minutes' => 'nullable|integer|between:1,1440',
            'enable_honeypot_bot_trap'  => 'nullable|in:0,1',
            'custom_admin_slug'         => 'nullable|string|max:100|alpha_dash',
            'admin_login_key'           => 'nullable|string|max:100|alpha_dash',
        ]);


        $textSettings = collect($validated)->except(['header_logo', 'footer_logo', 'site_favicon'])->all();

        foreach ($textSettings as $key => $value) {
            // Never save a blank password over an existing one
            if ($key === 'smtp_password' && ($value === null || $value === '')) {
                continue;
            }
            Setting::updateOrCreate(
                ['key' => $key],
                ['value' => $value ?? '']
            );
        }

        // Handle logo uploads or media picker URLs
        foreach (['header_logo', 'footer_logo', 'site_favicon'] as $logoField) {
            if ($request->hasFile($logoField)) {
                $path = $request->file($logoField)->store('logos', 'public');
                Setting::updateOrCreate(
                    ['key' => $logoField],
                    ['value' => '/storage/' . $path]
                );
            } elseif ($request->filled($logoField . '_url')) {
                Setting::updateOrCreate(
                    ['key' => $logoField],
                    ['value' => $request->input($logoField . '_url')]
                );
            } elseif ($request->filled($logoField) && is_string($request->input($logoField))) {
                Setting::updateOrCreate(
                    ['key' => $logoField],
                    ['value' => $request->input($logoField)]
                );
            }
        }

        // Clear settings cache
        cache()->forget('global_settings');

        return back()->with('success', 'Settings saved successfully.');
    }

    /**
     * Test SMTP connection by sending a test email.
     */
    public function testSmtp(Request $request)
    {
        $request->validate([
            'test_email' => 'required|email',
        ]);

        // Override mailer config at runtime with stored SMTP settings
        $settings = Setting::pluck('value', 'key')->all();

        Config::set('mail.mailers.smtp.host',       $settings['smtp_host']       ?? '');
        Config::set('mail.mailers.smtp.port',        $settings['smtp_port']       ?? 587);
        Config::set('mail.mailers.smtp.username',    $settings['smtp_username']   ?? '');
        Config::set('mail.mailers.smtp.password',    $settings['smtp_password']   ?? '');
        Config::set('mail.mailers.smtp.encryption',  $settings['smtp_encryption'] ?? 'tls');
        Config::set('mail.from.address',             $settings['smtp_from_email'] ?? $request->test_email);
        Config::set('mail.from.name',                $settings['smtp_from_name']  ?? ($settings['site_name'] ?? 'Lumira Admin'));

        try {
            Mail::raw(
                'This is a test email from your Lumira CMS SMTP configuration.',
                function ($message) use ($request, $settings) {
                    $message->to($request->test_email)
                            ->subject('[Lumira CMS] SMTP Test — ' . now()->format('Y-m-d H:i'));
                }
            );

            return back()->with('smtp_test_success', 'Test email sent successfully to ' . $request->test_email);
        } catch (\Exception $e) {
            return back()->withErrors(['smtp_test' => 'SMTP test failed: ' . $e->getMessage()]);
        }
    }
}
