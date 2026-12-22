<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\Setting;
use App\Services\AdminAuditService;
use App\Services\CartTrackingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'canRegister' => \App\Models\Setting::getValue('registration_open', '1') !== '0',
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request, CartTrackingService $cartService): RedirectResponse
    {
        $request->authenticate();

        $user = $request->user();

        if (! $user || $user->is_admin) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            throw ValidationException::withMessages([
                'email' => 'These credentials do not match a student account.',
            ]);
        }

        $request->session()->regenerate();
        $cartService->flushPendingGuestCart($request, $user);

        return redirect()->intended(route('student.dashboard', absolute: false));
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $actor = $request->user();
        $wasAdmin = (bool) $actor?->is_admin;
        $sessionSecretToken = $request->hasSession() ? (string) $request->session()->get('c2w_admin_secret_auth', '') : '';

        if ($wasAdmin && $actor) {
            AdminAuditService::log(
                'auth.logout',
                'Administrator signed out of portal.',
                'user',
                $actor->route_key,
                $actor->email,
                [],
                $actor
            );
        }

        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        if ($wasAdmin) {
            $customSlug = strtolower(trim((string) Setting::getValue('custom_admin_slug', ''), "/ \t\n\r\0\x0B"));
            $loginKey   = trim((string) Setting::getValue('admin_login_key', ''));

            if ($customSlug !== '' && $customSlug !== 'admin') {
                if ($loginKey === '') {
                    return redirect("/{$customSlug}/login");
                }

                $expectedHmac  = hash_hmac('sha256', $loginKey, (string) config('app.key'));
                $cookieToken   = (string) $request->cookie('c2w_admin_secret_auth', '');
                $hasValidProof = ($cookieToken !== '' && hash_equals($expectedHmac, $cookieToken))
                    || ($sessionSecretToken !== '' && hash_equals($expectedHmac, $sessionSecretToken));

                if ($hasValidProof) {
                    cookie()->queue('c2w_admin_secret_auth', $expectedHmac, 60 * 24 * 7, null, null, $request->isSecure(), true, false, 'lax');

                    return redirect("/{$customSlug}/login");
                }
            } elseif ($loginKey === '') {
                return redirect()->route('admin.login');
            }
        }

        return redirect('/');
    }
}
