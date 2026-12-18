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
                ? strtolower(trim((string) Setting::getValue('custom_admin_slug', ''), "/ \t\n\r\0\x0B"))
                : '';

            $pathLower = strtolower(trim($request->path(), '/'));
            $isCustomAdmin = $customAdminSlug !== '' && $customAdminSlug !== 'admin'
                && ($pathLower === $customAdminSlug || str_starts_with($pathLower, $customAdminSlug . '/'));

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

            $siteName = Schema::hasTable('settings') ? Setting::siteName() : 'Application';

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
