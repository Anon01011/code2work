<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Symfony\Component\HttpFoundation\Response;

class CheckMaintenanceMode
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $maintenanceMode = (string) Setting::getValue('maintenance_mode', '0');

        if ($maintenanceMode === '1') {
            $customAdminSlug = strtolower(trim((string) Setting::getValue('custom_admin_slug', ''), "/ \t\n\r\0\x0B"));

            $pathLower = strtolower(trim($request->path(), '/'));
            $isCustomAdmin = $customAdminSlug !== '' && $customAdminSlug !== 'admin'
                && ($pathLower === $customAdminSlug || str_starts_with($pathLower, $customAdminSlug . '/'));

            // Exclude admin panel (including custom admin slug), authentication, webhooks, and system routes
            if ($request->is('admin*') ||
                $isCustomAdmin ||
                $request->is('login*') ||
                $request->is('logout*') ||
                $request->is('register*') ||
                $request->is('password*') ||
                $request->is('verify-email*') ||
                $request->is('payments/razorpay/webhook') ||
                $request->is('up') ||
                $request->is('_inertia*')
            ) {
                return $next($request);
            }

            $siteName = Setting::siteName();

            return inertia('Errors/503', [
                'status' => 503,
                'message' => "{$siteName} is currently undergoing scheduled maintenance to upgrade our learning platform. We will be back online shortly.",
            ])
            ->toResponse($request)
            ->setStatusCode(503);
        }

        return $next($request);
    }
}
