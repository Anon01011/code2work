<?php

namespace App\Http\Controllers;

use App\Models\BlockedIp;
use App\Models\LoginAttempt;
use App\Support\SqlHelper;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminSecurityController extends Controller
{
    /**
     * Display security analytics and login attempts audit trail.
     */
    public function index(Request $request)
    {
        $query = LoginAttempt::query();

        // Search filter (name, email, IP, city, country, reason)
        if ($search = $request->input('search')) {
            $like = SqlHelper::escapeLike((string) $search);
            $query->where(function ($q) use ($like) {
                $q->where('email', 'like', "%{$like}%")
                  ->orWhere('user_name', 'like', "%{$like}%")
                  ->orWhere('ip_address', 'like', "%{$like}%")
                  ->orWhere('city', 'like', "%{$like}%")
                  ->orWhere('country', 'like', "%{$like}%")
                  ->orWhere('failure_reason', 'like', "%{$like}%");
            });
        }

        // Status filter
        if ($status = $request->input('status')) {
            if ($status === 'bot') {
                $query->where('is_bot_suspected', true);
            } else {
                $query->where('status', $status);
            }
        }

        $attempts = $query->orderBy('created_at', 'desc')
            ->paginate(15)
            ->withQueryString();

        // Stats summary
        $stats = [
            'total_attempts'  => LoginAttempt::count(),
            'failed_attempts' => LoginAttempt::whereIn('status', ['failed', 'locked'])->count(),
            'locked_attempts' => LoginAttempt::where('status', 'locked')->count(),
            'bot_suspected'   => LoginAttempt::where('is_bot_suspected', true)->count(),
            'unique_ips'      => LoginAttempt::distinct('ip_address')->count('ip_address'),
            'blocked_ips'     => BlockedIp::count(),
        ];

        // Blocked IPs list
        $blockedIps = BlockedIp::orderBy('created_at', 'desc')->get();

        return Inertia::render('Admin/Security', [
            'attempts'   => $attempts,
            'stats'      => $stats,
            'blockedIps' => $blockedIps,
            'filters'    => $request->only(['search', 'status']),
        ]);
    }

    /**
     * Block an IP address.
     */
    public function blockIp(Request $request)
    {
        $validated = $request->validate([
            'ip_address' => 'required|string|max:45',
            'reason'     => 'nullable|string|max:255',
        ]);

        BlockedIp::updateOrCreate(
            ['ip_address' => $validated['ip_address']],
            [
                'reason'        => $validated['reason'] ?? 'Manually blocked from Security Controller',
                'blocked_until' => null, // Permanent unless manually unblocked
            ]
        );

        return back()->with('success', "IP {$validated['ip_address']} has been blocked successfully.");
    }

    /**
     * Unblock an IP address.
     */
    public function unblockIp(Request $request)
    {
        $validated = $request->validate([
            'ip_address' => 'required|string|max:45',
        ]);

        BlockedIp::where('ip_address', $validated['ip_address'])->delete();

        return back()->with('success', "IP {$validated['ip_address']} has been unblocked.");
    }
}
