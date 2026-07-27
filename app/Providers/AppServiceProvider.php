<?php

namespace App\Providers;

use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Schema;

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
        if (!app()->runningInConsole()) {
            try {
                if (Schema::hasTable('settings')) {
                    $settings = \App\Models\Setting::pluck('value', 'key')->all();
                    if (!empty($settings['mail_host'])) {
                        config([
                            'mail.mailers.smtp.host' => $settings['mail_host'],
                            'mail.mailers.smtp.port' => $settings['mail_port'] ?? 2525,
                            'mail.mailers.smtp.username' => $settings['mail_username'] ?? null,
                            'mail.mailers.smtp.password' => $settings['mail_password'] ?? null,
                            'mail.mailers.smtp.encryption' => $settings['mail_encryption'] ?? 'tls',
                            'mail.from.address' => $settings['mail_from_address'] ?? 'no-reply@lumiramedia.com',
                            'mail.from.name' => $settings['site_name'] ?? 'Lumira Media',
                        ]);
                    }
                }
            } catch (\Exception $e) {
                // Fail-safe to prevent crash when DB or tables do not exist
            }
        }
    }
}
