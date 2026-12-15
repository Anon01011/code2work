<?php

namespace App\Providers;

use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);
        Schema::defaultStringLength(191);

        // Bind dynamic SMTP configurations at runtime (safe for console commands)
        if (! app()->runningInConsole()) {
            try {
                if (Schema::hasTable('settings')) {
                    $settings = \App\Models\Setting::pluck('value', 'key')->all();
                    $host = $settings['smtp_host'] ?? $settings['mail_host'] ?? null;

                    if (! empty($host)) {
                        config([
                            'mail.mailers.smtp.host' => $host,
                            'mail.mailers.smtp.port' => $settings['smtp_port'] ?? $settings['mail_port'] ?? 587,
                            'mail.mailers.smtp.username' => $settings['smtp_username'] ?? $settings['mail_username'] ?? null,
                            'mail.mailers.smtp.password' => $settings['smtp_password'] ?? $settings['mail_password'] ?? null,
                            'mail.mailers.smtp.encryption' => $settings['smtp_encryption'] ?? $settings['mail_encryption'] ?? 'tls',
                            'mail.from.address' => $settings['smtp_from_email'] ?? $settings['mail_from_address'] ?? 'no-reply@code2work.io',
                            'mail.from.name' => $settings['smtp_from_name'] ?? $settings['site_name'] ?? 'CODE2WORK',
                        ]);
                    }
                }
            } catch (\Exception $e) {
                // Fail-safe to prevent crash when DB or tables do not exist
            }
        }
    }
}
