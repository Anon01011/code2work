<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Schema;
use App\Models\Setting;

class CheckMaintenanceMode
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $settings = cache()->remember('global_settings', 300, function () {
            if (Schema::hasTable('settings')) {
                return Setting::pluck('value', 'key')->all();
            }
            return [];
        });

        if (!empty($settings['maintenance_mode']) && $settings['maintenance_mode'] === '1') {
            // Exclude admin panel, authentication routes, and system routes
            if ($request->is('admin*') ||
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
                'message' => 'Our site is currently undergoing scheduled maintenance to improve services. We will be back online shortly.'
            ])
            ->toResponse($request)
            ->setStatusCode(503);
        }

        return $next($request);
    }
}
