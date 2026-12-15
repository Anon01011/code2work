<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\Setting;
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
        $this->assertValidCustomSlug($adminSlug);

        return Inertia::render('Auth/AdminLogin', [
            'status' => session('status'),
            'loginUrl' => "/{$adminSlug}/login",
        ]);
    }

    /**
     * Redirect custom admin portal root cleanly.
     */
    public function redirectCustomRoot(Request $request, string $adminSlug): RedirectResponse
    {
        $this->assertValidCustomSlug($adminSlug);

        if ($request->user()?->is_admin) {
            return redirect()->route('admin.dashboard');
        }

        return redirect("/{$adminSlug}/login");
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
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            throw ValidationException::withMessages([
                'email' => 'Invalid administrator credentials.',
            ]);
        }

        $request->session()->regenerate();

        return redirect()->intended(route('admin.dashboard', absolute: false));
    }

    private function assertValidCustomSlug(string $slug): void
    {
        $configured = trim((string) Setting::getValue('custom_admin_slug', ''), '/');
        if ($configured === '' || $configured === 'admin' || ! hash_equals($configured, trim($slug, '/'))) {
            abort(404);
        }
    }
}
