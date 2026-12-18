<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ProtectAdminUrl
{
    /**
     * Protect admin panel and admin login routes via custom secret slug or HMAC-verified secret key.
     * Student /login and /register remain strictly accessible as student-only endpoints.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $customSlug = strtolower(trim((string) Setting::getValue('custom_admin_slug', ''), "/ \t\n\r\0\x0B"));
        $loginKey   = trim((string) Setting::getValue('admin_login_key', ''));
        $pathLower  = strtolower(trim($request->path(), '/'));

        $isDefaultAdminPath = $pathLower === 'admin' || str_starts_with($pathLower, 'admin/');
        $isCustomAdminPath  = $customSlug !== '' && $customSlug !== 'admin'
            && ($pathLower === $customSlug || str_starts_with($pathLower, $customSlug . '/'));

        if (! $isDefaultAdminPath && ! $isCustomAdminPath) {
            return $next($request);
        }

        $isAuthenticatedAdmin = auth()->check() && (bool) auth()->user()?->is_admin;

        // If a non-default custom admin slug is configured, hide default /admin and /admin/login from non-admins
        if ($isDefaultAdminPath && $customSlug !== '' && $customSlug !== 'admin' && ! $isAuthenticatedAdmin) {
            abort(404);
        }

        if ($loginKey !== '') {
            $expectedHmac = hash_hmac('sha256', $loginKey, (string) config('app.key'));
            $providedKey  = (string) $request->query('secret', '');
            $hasValidKey  = $providedKey !== '' && hash_equals($loginKey, $providedKey);

            if ($hasValidKey) {
                cookie()->queue('c2w_admin_secret_auth', $expectedHmac, 60 * 24 * 7, null, null, $request->isSecure(), true, false, 'lax');
                if ($request->hasSession()) {
                    $request->session()->put('c2w_admin_secret_auth', $expectedHmac);
                }
                // Strip ?secret= from URL on GET so credentials never leak in Referer or browser history
                if ($request->isMethod('GET') && $request->query->has('secret')) {
                    return redirect()->to($request->url());
                }
            }

            $cookieToken    = (string) $request->cookie('c2w_admin_secret_auth', '');
            $hasValidCookie = $cookieToken !== '' && hash_equals($expectedHmac, $cookieToken);
            $sessionToken   = $request->hasSession() ? (string) $request->session()->get('c2w_admin_secret_auth', '') : '';
            $hasValidSession = $sessionToken !== '' && hash_equals($expectedHmac, $sessionToken);

            if (! $hasValidKey && ! $hasValidCookie && ! $hasValidSession && ! $isAuthenticatedAdmin) {
                abort(404);
            }
        }

        return $next($request);
    }
}
