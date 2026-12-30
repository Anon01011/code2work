<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use App\Services\AdminAuditService;
use App\Support\LegalPages;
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
        $settings = Setting::allDecrypted();
        // Mask secrets before returning to Settings UI while preserving a configured indicator
        $masked = $settings;
        foreach (Setting::SECRET_KEYS as $secretKey) {
            if (! empty($settings[$secretKey])) {
                $masked[$secretKey . '_configured'] = '1';
                $masked[$secretKey] = '';
            }
        }

        return Inertia::render('Admin/Settings', [
            'settingsData' => $masked,
            'legalPagesSummary' => LegalPages::adminSummary(),
            'storageLinked' => Setting::isStorageLinked(),
        ]);
    }

    /**
     * Update all settings including logos and SMTP config.
     */
    public function update(Request $request)
    {
        // Normalize & trim sensitive gateway / slug values before validation
        foreach (['razorpay_key_id', 'razorpay_key_secret', 'razorpay_webhook_secret', 'custom_admin_slug', 'admin_login_key', 'otp_webhook_url', 'otp_webhook_secret'] as $trimKey) {
            if ($request->has($trimKey)) {
                $request->merge([$trimKey => trim((string) $request->input($trimKey, ''))]);
            }
        }

        $validated = $request->validate([
            // General / Branding
            'site_name'              => 'required|string|max:255',
            'site_tagline'           => 'required|string|max:255',
            'contact_email'          => 'required|email|max:255',
            'contact_phone'          => 'required|string|max:50',
            'address'                => 'nullable|string|max:500',
            'footer_description'     => 'nullable|string|max:1000',
            'working_hours'          => 'nullable|string|max:255',
            'header_logo'            => $request->hasFile('header_logo') ? 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:5120' : 'nullable|string|max:1000',
            'footer_logo'            => $request->hasFile('footer_logo') ? 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:5120' : 'nullable|string|max:1000',
            'site_favicon'           => $request->hasFile('site_favicon') ? 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:5120' : 'nullable|string|max:1000',
            'header_logo_url'        => ['nullable', 'string', 'max:1000', 'regex:/^(\/(storage|uploads)\/.*|https?:\/\/.*)$/i'],
            'footer_logo_url'        => ['nullable', 'string', 'max:1000', 'regex:/^(\/(storage|uploads)\/.*|https?:\/\/.*)$/i'],
            'site_favicon_url'       => ['nullable', 'string', 'max:1000', 'regex:/^(\/(storage|uploads)\/.*|https?:\/\/.*)$/i'],

            // Theme & Global Styling (validated CSS colors & sizes for safe injection)
            'site_theme'             => 'nullable|in:light,dark',
            'primary_color'          => ['nullable', 'string', 'max:20', 'regex:/^#[0-9a-fA-F]{3,8}$/'],
            'global_text_color'      => ['nullable', 'string', 'max:20', 'regex:/^#[0-9a-fA-F]{3,8}$/'],
            'global_heading_color'   => ['nullable', 'string', 'max:20', 'regex:/^#[0-9a-fA-F]{3,8}$/'],
            'global_button_bg'       => ['nullable', 'string', 'max:20', 'regex:/^#[0-9a-fA-F]{3,8}$/'],
            'global_button_text'     => ['nullable', 'string', 'max:20', 'regex:/^#[0-9a-fA-F]{3,8}$/'],
            'global_bg_color'        => ['nullable', 'string', 'max:20', 'regex:/^#[0-9a-fA-F]{3,8}$/'],
            'h1_size'                => ['nullable', 'string', 'max:20', 'regex:/^[0-9]+(\.[0-9]+)?(px|rem|em)$/i'],
            'h2_size'                => ['nullable', 'string', 'max:20', 'regex:/^[0-9]+(\.[0-9]+)?(px|rem|em)$/i'],
            'h3_size'                => ['nullable', 'string', 'max:20', 'regex:/^[0-9]+(\.[0-9]+)?(px|rem|em)$/i'],
            'h4_size'                => ['nullable', 'string', 'max:20', 'regex:/^[0-9]+(\.[0-9]+)?(px|rem|em)$/i'],
            'h5_size'                => ['nullable', 'string', 'max:20', 'regex:/^[0-9]+(\.[0-9]+)?(px|rem|em)$/i'],
            'h6_size'                => ['nullable', 'string', 'max:20', 'regex:/^[0-9]+(\.[0-9]+)?(px|rem|em)$/i'],

            // SEO
            'default_meta_title'       => 'required|string|max:255',
            'default_meta_description' => 'required|string|max:1000',
            'default_meta_keywords'    => 'required|string|max:500',
            'google_analytics_id'      => ['nullable', 'string', 'max:50', 'regex:/^(G-[A-Z0-9]+|UA-\d+-\d+)$/i'],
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
            'allow_student_self_enroll' => 'nullable|in:0,1',

            // Admin Dashboard Visibility & Live Tracker Settings
            'dashboard_show_kpis'             => 'nullable|in:0,1',
            'dashboard_show_action_queue'     => 'nullable|in:0,1',
            'dashboard_show_charts'           => 'nullable|in:0,1',
            'dashboard_show_security_tracker' => 'nullable|in:0,1',
            'dashboard_show_live_trackers'    => 'nullable|in:0,1',
            'dashboard_show_courses_events'   => 'nullable|in:0,1',
            'dashboard_show_activity_feeds'   => 'nullable|in:0,1',
            'dashboard_auto_refresh_seconds'  => 'nullable|in:0,15,30,60',
            'dashboard_default_range'         => 'nullable|in:today,7d,30d,90d,year',
            'enable_terms_page'         => 'nullable|in:0,1',
            'enable_privacy_page'       => 'nullable|in:0,1',
            'enable_refund_page'        => 'nullable|in:0,1',
            'enable_cookie_page'        => 'nullable|in:0,1',
            'footer_text'               => 'nullable|string|max:500',
            'max_login_attempts'        => 'nullable|integer|between:1,20',
            'lockout_duration_minutes' => 'nullable|integer|between:1,1440',
            'enable_honeypot_bot_trap'  => 'nullable|in:0,1',
            'custom_admin_slug'         => [
                'nullable',
                'string',
                'max:100',
                'alpha_dash',
                function (string $attribute, mixed $value, \Closure $fail) {
                    $slug = strtolower(trim((string) $value, '/ '));
                    $reserved = ['student', 'login', 'logout', 'register', 'blog', 'events', 'programs', 'payments', 'checkout', 'password', 'verify-email', 'confirm-password', 'up', 'api', 'dashboard'];
                    if ($slug !== '' && in_array($slug, $reserved, true)) {
                        $fail("'{$slug}' is a reserved system path and cannot be used as the Admin slug.");
                    }
                },
            ],
            'admin_login_key'            => 'nullable|string|max:100|alpha_dash',
            'enable_mobile_otp_login'    => 'nullable|in:0,1',
            'enable_email_otp_login'     => 'nullable|in:0,1',
            'require_email_verification' => 'nullable|in:0,1',
            'otp_delivery_channel'       => 'nullable|in:email,sms_webhook,email_and_webhook',
            'otp_expiry_minutes'        => 'nullable|integer|between:3,30',
            'otp_webhook_url'           => ['nullable', 'url', 'max:500', 'regex:/^https:\/\/[^\s]+$/i'],
            'otp_webhook_secret'        => 'nullable|string|max:255',

            // Payment Gateways (Razorpay Online + Offline Verification)
            'payment_currency'              => 'nullable|string|in:INR,USD,EUR,GBP,AUD,CAD,SGD,AED,LKR,MYR,ZAR',
            'razorpay_enabled'              => 'nullable|in:0,1',
            'razorpay_mode'                 => 'nullable|in:test,live',
            'razorpay_key_id'               => 'nullable|string|max:120',
            'razorpay_key_secret'           => 'nullable|string|max:160',
            'razorpay_webhook_secret'       => 'nullable|string|max:160',
            'offline_payment_enabled'       => 'nullable|in:0,1',
            'offline_payment_title'         => 'nullable|string|max:120',
            'offline_payment_instructions'  => 'nullable|string|max:2000',
            'offline_require_proof'         => 'nullable|in:0,1',
            'allow_installment_payments'    => 'nullable|in:0,1',
            'installment_default_interval'  => 'nullable|in:auto_duration,weekly,biweekly,monthly',
            'installment_unlock_policy'     => 'nullable|in:on_first_payment,on_full_payment',
            'installment_certificate_policy' => 'nullable|in:require_full_payment,allow_with_balance',
            'installment_suspend_overdue_access' => 'nullable|in:0,1',
            'installment_grace_days'        => 'nullable|integer|min:0|max:60',

            // Installment Invoicing, Automated Reminders & Admin Alerts
            'invoice_number_prefix'          => 'nullable|string|alpha_dash|max:12',
            'invoice_tax_id'                 => 'nullable|string|max:80',
            'invoice_footer_note'            => 'nullable|string|max:300',
            'auto_reminders_enabled'         => 'nullable|in:0,1',
            'reminder_days_before'           => ['nullable', 'string', 'max:40', 'regex:/^(\d{1,3})(\s*,\s*\d{1,3})*$/'],
            'reminder_send_due_today'        => 'nullable|in:0,1',
            'auto_overdue_reminders_enabled' => 'nullable|in:0,1',
            'reminder_days_after'            => ['nullable', 'string', 'max:40', 'regex:/^(\d{1,3})(\s*,\s*\d{1,3})*$/'],
            'reminder_max_count'             => 'nullable|integer|min:1|max:20',
            'reminder_frequency_hours'       => 'nullable|integer|min:1|max:168',
            'reminder_timezone'              => 'nullable|timezone|max:64',
            'reminder_attach_invoice_link'   => 'nullable|in:0,1',
            'admin_notifications_enabled'    => 'nullable|in:0,1',
            'admin_notify_installment_enrolled' => 'nullable|in:0,1',
            'admin_notify_payment_paid'         => 'nullable|in:0,1',
            'admin_notify_payment_failed'       => 'nullable|in:0,1',
            'admin_notify_offline_submitted'    => 'nullable|in:0,1',
            'admin_notify_installment_overdue'  => 'nullable|in:0,1',
            'admin_notify_reminder_failed'      => 'nullable|in:0,1',
            'admin_notify_payment_refunded'     => 'nullable|in:0,1',

            // Explicit secret clear actions
            'clear_smtp_password'           => 'nullable|in:0,1',
            'clear_razorpay_key_secret'     => 'nullable|in:0,1',
            'clear_razorpay_webhook_secret' => 'nullable|in:0,1',
            'clear_otp_webhook_secret'      => 'nullable|in:0,1',
            'clear_admin_login_key'         => 'nullable|in:0,1',
        ]);

        if (($validated['enable_mobile_otp_login'] ?? '0') === '1') {
            $otpChannel = $validated['otp_delivery_channel'] ?? Setting::getValue('otp_delivery_channel', 'email');
            $webhookUrl = trim((string) ($validated['otp_webhook_url'] ?? Setting::getValue('otp_webhook_url', '')));
            if (in_array($otpChannel, ['sms_webhook', 'email_and_webhook'], true) && $webhookUrl === '') {
                return back()->withErrors([
                    'otp_webhook_url' => 'An HTTPS SMS/WhatsApp Gateway Webhook URL is required for the selected OTP delivery channel.',
                ]);
            }
        }

        if (($validated['razorpay_enabled'] ?? '0') === '1') {
            $keyId = trim((string) ($validated['razorpay_key_id'] ?? Setting::getValue('razorpay_key_id', '')));
            $newSecret = trim((string) ($validated['razorpay_key_secret'] ?? ''));
            $existingSecret = trim((string) Setting::getValue('razorpay_key_secret', ''));

            if ($keyId === '') {
                return back()->withErrors([
                    'razorpay_key_id' => 'Razorpay Key ID is required when enabling online Razorpay checkout.',
                ]);
            }
            if ($newSecret === '' && $existingSecret === '') {
                return back()->withErrors([
                    'razorpay_key_secret' => 'Razorpay Key Secret is required when enabling online Razorpay checkout.',
                ]);
            }
        }


        $clearFlags = [
            'clear_smtp_password' => 'smtp_password',
            'clear_razorpay_key_secret' => 'razorpay_key_secret',
            'clear_razorpay_webhook_secret' => 'razorpay_webhook_secret',
            'clear_otp_webhook_secret' => 'otp_webhook_secret',
            'clear_admin_login_key' => 'admin_login_key',
        ];

        $textSettings = collect($validated)->except(array_merge(
            ['header_logo', 'footer_logo', 'site_favicon'],
            array_keys($clearFlags)
        ))->all();

        $secretKeys = array_values($clearFlags);
        $clearedSecrets = [];

        foreach ($clearFlags as $flag => $secretKey) {
            if (($validated[$flag] ?? '0') === '1' && ($textSettings[$secretKey] ?? '') === '') {
                Setting::updateOrCreate(['key' => $secretKey], ['value' => '']);
                $clearedSecrets[] = $secretKey;
            }
        }

        foreach ($textSettings as $key => $value) {
            // Never save a blank secret/password over an existing one unless explicitly cleared above
            if (in_array($key, $secretKeys, true) && ($value === null || $value === '')) {
                continue;
            }
            if ($key === 'custom_admin_slug') {
                $value = strtolower(trim((string) ($value ?? ''), "/ \t\n\r\0\x0B"));
            }
            Setting::updateOrCreate(
                ['key' => $key],
                ['value' => $value ?? '']
            );
        }

        // Keep this authenticated admin's browser authorized for post-logout secret-key portal visits
        if (array_key_exists('admin_login_key', $textSettings) || in_array('admin_login_key', $clearedSecrets, true)) {
            $newLoginKey = trim((string) Setting::getValue('admin_login_key', ''));
            if ($newLoginKey !== '') {
                $hmac = hash_hmac('sha256', $newLoginKey, (string) config('app.key'));
                cookie()->queue('c2w_admin_secret_auth', $hmac, 60 * 24 * 7, null, null, $request->isSecure(), true, false, 'lax');
                if ($request->hasSession()) {
                    $request->session()->put('c2w_admin_secret_auth', $hmac);
                }
            } else {
                cookie()->queue(cookie()->forget('c2w_admin_secret_auth'));
                if ($request->hasSession()) {
                    $request->session()->forget('c2w_admin_secret_auth');
                }
            }
        }

        // Handle logo uploads, media picker URLs, or explicit logo removal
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
                    ['value' => trim((string) $request->input($logoField . '_url'))]
                );
            } elseif ($request->filled($logoField) && is_string($request->input($logoField))) {
                $val = trim((string) $request->input($logoField));
                if (preg_match('/^(\/(storage|uploads)\/.*|https?:\/\/.*)$/i', $val)) {
                    Setting::updateOrCreate(
                        ['key' => $logoField],
                        ['value' => $val]
                    );
                }
            } elseif ($request->has($logoField . '_url') && trim((string) $request->input($logoField . '_url')) === '') {
                Setting::updateOrCreate(
                    ['key' => $logoField],
                    ['value' => '']
                );
            }
        }

        // Clear settings caches
        cache()->forget('public_settings');
        cache()->forget('global_settings');
        cache()->forget('maintenance_mode_flag');
        cache()->forget('security_auth_settings');
        cache()->forget('admin_dashboard_stats');
        LegalPages::forgetCache();

        $changedKeys = array_keys($textSettings);
        foreach (['header_logo', 'footer_logo', 'site_favicon'] as $logoField) {
            if ($request->hasFile($logoField) || $request->filled($logoField . '_url') || $request->filled($logoField)) {
                $changedKeys[] = $logoField;
            }
        }

        AdminAuditService::log(
            'settings.updated',
            'Updated platform configuration settings (' . count($changedKeys) . ' keys).',
            'setting',
            null,
            'Platform Settings',
            ['updated_keys' => array_values(array_unique($changedKeys)), 'payload' => $textSettings]
        );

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

        // Override mailer config at runtime with decrypted stored SMTP settings
        $settings = Setting::allDecrypted();
        $brandName = trim((string) ($settings['site_name'] ?? '')) ?: 'Application';

        if (! app()->environment('testing')) {
            Config::set('mail.default', 'smtp');
        }
        $enc = strtolower(trim((string) ($settings['smtp_encryption'] ?? 'tls')));
        Config::set('mail.mailers.smtp.scheme',     $enc === 'ssl' ? 'smtps' : 'smtp');
        Config::set('mail.mailers.smtp.host',       trim((string) ($settings['smtp_host'] ?? '')));
        Config::set('mail.mailers.smtp.port',       (int) ($settings['smtp_port'] ?? 587));
        Config::set('mail.mailers.smtp.username',   trim((string) ($settings['smtp_username'] ?? '')));
        Config::set('mail.mailers.smtp.password',   (string) ($settings['smtp_password'] ?? ''));
        Config::set('mail.mailers.smtp.encryption', $enc === 'none' ? null : $enc);
        Config::set('mail.from.address',            $settings['smtp_from_email'] ?? $request->test_email);
        Config::set('mail.from.name',               trim((string) ($settings['smtp_from_name'] ?? '')) ?: $brandName);
        Mail::purge('smtp');

        try {
            Mail::raw(
                "This is a test email from your {$brandName} CMS SMTP configuration.",
                function ($message) use ($request, $brandName) {
                    $message->to($request->test_email)
                            ->subject("[{$brandName}] SMTP Test — " . now()->format('Y-m-d H:i'));
                }
            );

            return back()->with('smtp_test_success', 'Test email sent successfully to ' . $request->test_email);
        } catch (\Exception $e) {
            return back()->withErrors(['smtp_test' => 'SMTP test failed: ' . $e->getMessage()]);
        }
    }
}
