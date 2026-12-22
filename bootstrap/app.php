<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\CheckMaintenanceMode::class,
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
            // Security headers on all web responses
            \App\Http\Middleware\SecurityHeaders::class,
            // Protect admin URL & secret key access
            \App\Http\Middleware\ProtectAdminUrl::class,
        ]);

        // Admin role & optional email verification middleware aliases
        $middleware->alias([
            'admin' => \App\Http\Middleware\AdminMiddleware::class,
            'email.verified.optional' => \App\Http\Middleware\EnsureEmailVerifiedWhenEnabled::class,
        ]);

        // Ensure admin URL/secret-key protection executes before auth guest redirects
        $middleware->prependToPriorityList(
            \Illuminate\Contracts\Auth\Middleware\AuthenticatesRequests::class,
            \App\Http\Middleware\ProtectAdminUrl::class,
        );

        // Protect Razorpay Webhook endpoint from CSRF token mismatch while verifying cryptographic signature in controller
        $middleware->validateCsrfTokens(except: [
            'payments/razorpay/webhook',
        ]);

        // Direct unauthenticated guests to the proper portal login route
        $middleware->redirectGuestsTo(function (Request $request) {
            if ($request->is('admin') || $request->is('admin/*')) {
                $customSlug = trim((string) \App\Models\Setting::getValue('custom_admin_slug', ''), '/');

                return ($customSlug !== '' && $customSlug !== 'admin')
                    ? url("/{$customSlug}/login")
                    : route('admin.login');
            }

            return route('login');
        });
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Custom Inertia rendering for 404 Not Found & 403 Forbidden browser requests
        $exceptions->respond(function (\Symfony\Component\HttpFoundation\Response $response, \Throwable $exception, Request $request) {
            if (! $request->expectsJson() && in_array($response->getStatusCode(), [404, 403])) {
                return inertia('Errors/' . $response->getStatusCode(), [
                    'status' => $response->getStatusCode(),
                    'message' => $exception->getMessage() ?: null,
                ])
                ->toResponse($request)
                ->setStatusCode($response->getStatusCode());
            }

            return $response;
        });
    })->create();
