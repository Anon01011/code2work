<?php

namespace App\Providers;

use App\Services\StudentMailService;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Notifications\Messages\MailMessage;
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

        // Branded Password Reset & Email Verification templates driven by dynamic Admin Settings
        ResetPassword::toMailUsing(function (object $notifiable, string $token) {
            $mailService = app(StudentMailService::class);
            $mailService->applyDynamicMailerConfig();
            $brand = $mailService->brandContext();
            $resetUrl = url(route('password.reset', [
                'token' => $token,
                'email' => $notifiable->getEmailForPasswordReset(),
            ], false));
            $expireMinutes = (int) config('auth.passwords.' . config('auth.defaults.passwords') . '.expire', 60);

            return (new MailMessage)
                ->subject("Reset Your {$brand['brandName']} Password")
                ->view('emails.forgot-password', [
                    'user' => $notifiable,
                    'resetUrl' => $resetUrl,
                    'expireMinutes' => $expireMinutes,
                    'brand' => $brand,
                ]);
        });

        VerifyEmail::toMailUsing(function (object $notifiable, string $url) {
            $mailService = app(StudentMailService::class);
            $mailService->applyDynamicMailerConfig();
            $brand = $mailService->brandContext();

            return (new MailMessage)
                ->subject("Verify Your {$brand['brandName']} Email Address")
                ->view('emails.verify-email', [
                    'user' => $notifiable,
                    'verificationUrl' => $url,
                    'brand' => $brand,
                ]);
        });

        // Bind dynamic SMTP configurations at runtime using cached decrypted settings (safe for console commands)
        if (! app()->runningInConsole()) {
            try {
                $settings = \App\Models\Setting::allDecrypted();
                $host = $settings['smtp_host'] ?? $settings['mail_host'] ?? null;

                if (! empty($host)) {
                    $enc = strtolower(trim((string) ($settings['smtp_encryption'] ?? $settings['mail_encryption'] ?? 'tls')));
                    config([
                        'mail.mailers.smtp.scheme' => $enc === 'ssl' ? 'smtps' : 'smtp',
                        'mail.mailers.smtp.host' => trim((string) $host),
                        'mail.mailers.smtp.port' => (int) ($settings['smtp_port'] ?? $settings['mail_port'] ?? 587),
                        'mail.mailers.smtp.username' => $settings['smtp_username'] ?? $settings['mail_username'] ?? null,
                        'mail.mailers.smtp.password' => $settings['smtp_password'] ?? $settings['mail_password'] ?? null,
                        'mail.mailers.smtp.encryption' => $enc === 'none' ? null : $enc,
                        'mail.from.address' => $settings['smtp_from_email'] ?? $settings['mail_from_address'] ?? config('mail.from.address', 'no-reply@example.com'),
                        'mail.from.name' => $settings['smtp_from_name'] ?? $settings['site_name'] ?? config('app.name', 'Application'),
                    ]);
                }
            } catch (\Exception $e) {
                // Fail-safe to prevent crash when DB or tables do not exist
            }
        }
    }
}
