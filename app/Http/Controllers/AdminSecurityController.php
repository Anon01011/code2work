<?php

namespace App\Http\Controllers;

use App\Models\AdminAuditLog;
use App\Models\BlockedIp;
use App\Models\LoginAttempt;
use App\Services\AdminAuditService;
use App\Support\SqlHelper;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminSecurityController extends Controller
{
    /**
     * Display security analytics, login attempts audit trail, and administrative activity logs.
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
            ->paginate(15, ['*'], 'page')
            ->withQueryString();

        // Admin audit activity log query
        $auditAction = trim((string) $request->input('audit_action', ''));
        $auditSearch = trim((string) $request->input('audit_search', ''));
        $auditQuery = AdminAuditLog::query();
        if ($auditAction !== '') {
            $auditQuery->where('action', $auditAction);
        }
        if ($auditSearch !== '') {
            $like = SqlHelper::escapeLike($auditSearch);
            $auditQuery->where(function ($q) use ($like) {
                $q->where('admin_name', 'like', "%{$like}%")
                  ->orWhere('admin_email', 'like', "%{$like}%")
                  ->orWhere('summary', 'like', "%{$like}%")
                  ->orWhere('resource_label', 'like', "%{$like}%")
                  ->orWhere('ip_address', 'like', "%{$like}%");
            });
        }

        $adminAuditLogs = $auditQuery->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(15, ['*'], 'audit_page')
            ->withQueryString();

        $auditActions = AdminAuditLog::query()
            ->select('action')
            ->distinct()
            ->orderBy('action')
            ->pluck('action');

        // Stats summary
        $stats = [
            'total_attempts'  => LoginAttempt::count(),
            'failed_attempts' => LoginAttempt::whereIn('status', ['failed', 'locked'])->count(),
            'locked_attempts' => LoginAttempt::where('status', 'locked')->count(),
            'bot_suspected'   => LoginAttempt::where('is_bot_suspected', true)->count(),
            'unique_ips'      => LoginAttempt::distinct('ip_address')->count('ip_address'),
            'blocked_ips'     => BlockedIp::count(),
            'admin_logs'      => AdminAuditLog::count(),
        ];

        // Blocked IPs list
        $blockedIps = BlockedIp::orderBy('created_at', 'desc')->get();

        return Inertia::render('Admin/Security', [
            'attempts'       => $attempts,
            'adminAuditLogs' => $adminAuditLogs,
            'auditActions'   => $auditActions,
            'stats'          => $stats,
            'blockedIps'     => $blockedIps,
            'filters'        => $request->only(['search', 'status', 'audit_action', 'audit_search', 'tab']),
        ]);
    }

    /**
     * Block an IP address.
     */
    public function blockIp(Request $request)
    {
        $validated = $request->validate([
            'ip_address' => ['required', 'ip'],
            'reason'     => ['nullable', 'string', 'max:255'],
        ]);

        $reason = trim((string) ($validated['reason'] ?? '')) ?: 'Manually blocked from Security Controller';

        BlockedIp::updateOrCreate(
            ['ip_address' => $validated['ip_address']],
            [
                'reason'        => $reason,
                'blocked_until' => null, // Permanent unless manually unblocked
            ]
        );

        AdminAuditService::log(
            'security.ip_blocked',
            "Blocked IP address {$validated['ip_address']}.",
            'blocked_ip',
            $validated['ip_address'],
            $validated['ip_address'],
            ['reason' => $reason]
        );

        return back()->with('success', "IP {$validated['ip_address']} has been blocked successfully.");
    }

    /**
     * Unblock an IP address.
     */
    public function unblockIp(Request $request)
    {
        $validated = $request->validate([
            'ip_address' => ['required', 'ip'],
        ]);

        BlockedIp::where('ip_address', $validated['ip_address'])->delete();

        AdminAuditService::log(
            'security.ip_unblocked',
            "Unblocked IP address {$validated['ip_address']}.",
            'blocked_ip',
            $validated['ip_address'],
            $validated['ip_address']
        );

        return back()->with('success', "IP {$validated['ip_address']} has been unblocked.");
    }
}
