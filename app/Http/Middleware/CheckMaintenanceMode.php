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
        $maintenanceMode = cache()->remember('maintenance_mode_flag', 300, function () {
            if (Schema::hasTable('settings')) {
                return Setting::where('key', 'maintenance_mode')->value('value') ?? '0';
            }

            return '0';
        });

        if ($maintenanceMode === '1') {
            $customAdminSlug = Schema::hasTable('settings')
                ? trim((string) Setting::getValue('custom_admin_slug', ''), '/')
                : '';

            $isCustomAdmin = $customAdminSlug !== '' && $customAdminSlug !== 'admin'
                && ($request->is($customAdminSlug) || $request->is($customAdminSlug . '/*'));

            // Exclude admin panel (including custom admin slug), authentication routes, and system routes
            if ($request->is('admin*') ||
                $isCustomAdmin ||
                $request->is('login*') ||
                $request->is('logout*') ||
                $request->is('register*') ||
                $request->is('password*') ||
                $request->is('up') ||
                $request->is('_inertia*')
            ) {
                return $next($request);
            }

            return inertia('Errors/503', [
                'status' => 503,
                'message' => 'CODE2WORK is currently undergoing scheduled maintenance to upgrade our learning platform. We will be back online shortly.',
            ])
            ->toResponse($request)
            ->setStatusCode(503);
        }

        return $next($request);
    }
}
