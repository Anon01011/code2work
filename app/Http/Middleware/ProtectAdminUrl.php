<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Models\Setting;
use Symfony\Component\HttpFoundation\Response;

class ProtectAdminUrl
{
    /**
     * Protect admin panel & login URL via custom secret slug or secret key URL parameter.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $customSlug = trim((string) Setting::getValue('custom_admin_slug', ''), '/');
        $loginKey   = trim((string) Setting::getValue('admin_login_key', ''));

        // If no custom slug or secret key is configured, allow standard routes
        if (empty($customSlug) && empty($loginKey)) {
            return $next($request);
        }

        // If secret key parameter is supplied (e.g. ?secret=key), validate & store cookie
        if (!empty($loginKey)) {
            if ($request->query('secret') === $loginKey) {
                cookie()->queue('lumira_admin_secret_auth', md5($loginKey), 60 * 24 * 7); // 7 days
            }
        }

        $hasValidCookie = !empty($loginKey) && $request->cookie('lumira_admin_secret_auth') === md5($loginKey);
        $hasValidKey    = !empty($loginKey) && $request->query('secret') === $loginKey;

        // If secret key is required but missing/invalid, block direct access to /admin or /login
        if (!empty($loginKey) && !$hasValidKey && !$hasValidCookie && !auth()->check()) {
            if ($request->is('login') || $request->is('admin') || $request->is('admin/*')) {
                abort(404);
            }
        }

        // If custom slug is configured (e.g., 'secret-portal' instead of 'admin')
        if (!empty($customSlug) && $customSlug !== 'admin') {
            // Allow if path matches custom slug or user passed secret key or has valid cookie
            if (!$request->is($customSlug) && !$request->is($customSlug.'/*') && !$hasValidKey && !$hasValidCookie && !auth()->check()) {
                if ($request->is('admin') || $request->is('admin/*')) {
                    abort(404);
                }
            }
        }

        return $next($request);
    }
}
