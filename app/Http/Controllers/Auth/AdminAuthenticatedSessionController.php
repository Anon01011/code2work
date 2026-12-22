<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\Setting;
use App\Services\AdminAuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AdminAuthenticatedSessionController extends Controller
{
    /**
     * Display the dedicated Administrator Login view.
     */
    public function create(Request $request): Response
    {
        return Inertia::render('Auth/AdminLogin', [
            'status' => session('status'),
            'loginUrl' => route('admin.login.store', absolute: false),
        ]);
    }

    /**
     * Handle dedicated custom admin portal slug login view.
     */
    public function createCustom(Request $request, string $adminSlug): Response
    {
        $configured = $this->assertValidCustomSlug($adminSlug);

        return Inertia::render('Auth/AdminLogin', [
            'status' => session('status'),
            'loginUrl' => "/{$configured}/login",
        ]);
    }

    /**
     * Redirect custom admin portal root cleanly, or fall back to public CMS pages when slug is not an active admin slug.
     */
    public function redirectCustomRoot(Request $request, string $adminSlug): mixed
    {
        $configured = strtolower(trim((string) Setting::getValue('custom_admin_slug', ''), "/ \t\n\r\0\x0B"));
        $incoming   = strtolower(trim($adminSlug, "/ \t\n\r\0\x0B"));

        if ($configured === '' || $configured === 'admin' || ! hash_equals($configured, $incoming)) {
            return app(\App\Http\Controllers\PublicController::class)->dynamicPage($adminSlug);
        }

        if ($request->user()?->is_admin) {
            return redirect()->route('admin.dashboard');
        }

        return redirect("/{$configured}/login");
    }

    /**
     * Authenticate an administrator account on /admin/login.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        return $this->authenticateAdmin($request);
    }

    /**
     * Authenticate an administrator account on /{custom_admin_slug}/login.
     */
    public function storeCustom(LoginRequest $request, string $adminSlug): RedirectResponse
    {
        $this->assertValidCustomSlug($adminSlug);

        return $this->authenticateAdmin($request);
    }

    private function authenticateAdmin(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $user = $request->user();
        if (! $user || ! $user->is_admin) {
            AdminAuditService::log(
                'auth.login_failed',
                'Non-admin account attempted to sign into administrator portal.',
                'user',
                null,
                (string) $request->input('email', ''),
                ['email' => (string) $request->input('email', '')],
                $user
            );

            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            throw ValidationException::withMessages([
                'email' => 'Invalid administrator credentials.',
            ]);
        }

        $request->session()->regenerate();

        AdminAuditService::log(
            'auth.login',
            'Administrator signed in successfully.',
            'user',
            $user->route_key,
            $user->email,
            [],
            $user
        );

        $loginKey = trim((string) Setting::getValue('admin_login_key', ''));
        if ($loginKey !== '') {
            $expectedHmac = hash_hmac('sha256', $loginKey, (string) config('app.key'));
            cookie()->queue('c2w_admin_secret_auth', $expectedHmac, 60 * 24 * 7, null, null, $request->isSecure(), true, false, 'lax');
            $request->session()->put('c2w_admin_secret_auth', $expectedHmac);
        }

        return redirect()->intended(route('admin.dashboard', absolute: false));
    }

    private function assertValidCustomSlug(string $slug): string
    {
        $configured = strtolower(trim((string) Setting::getValue('custom_admin_slug', ''), "/ \t\n\r\0\x0B"));
        $incoming   = strtolower(trim($slug, "/ \t\n\r\0\x0B"));
        if ($configured === '' || $configured === 'admin' || ! hash_equals($configured, $incoming)) {
            abort(404);
        }

        return $configured;
    }
}
