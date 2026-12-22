<?php

namespace App\Services;

use App\Models\AdminAuditLog;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class AdminAuditService
{
    private const SENSITIVE_FRAGMENTS = [
        'password',
        'secret',
        'token',
        'key',
        'otp',
        'signature',
        'cookie',
        'credential',
        'hash',
        'auth_code',
    ];

    /**
     * Record an append-only administrative security or configuration event.
     * Sensitive fields are automatically scrubbed so secrets are never persisted.
     */
    public static function log(
        string $action,
        string $summary,
        ?string $resourceType = null,
        ?string $resourceId = null,
        ?string $resourceLabel = null,
        array $changes = [],
        ?User $actor = null,
    ): ?AdminAuditLog {
        try {
            if (! Schema::hasTable('admin_audit_logs')) {
                return null;
            }

            $request = request();
            $user = $actor ?? auth()->user();

            return AdminAuditLog::create([
                'admin_id' => $user?->id,
                'admin_name' => $user?->name ? Str::limit((string) $user->name, 120, '') : null,
                'admin_email' => $user?->email ? Str::limit((string) $user->email, 160, '') : null,
                'action' => Str::limit($action, 100, ''),
                'resource_type' => $resourceType ? Str::limit($resourceType, 60, '') : null,
                'resource_id' => $resourceId ? Str::limit($resourceId, 80, '') : null,
                'resource_label' => $resourceLabel ? Str::limit($resourceLabel, 180, '') : null,
                'summary' => Str::limit($summary, 500, ''),
                'changes' => ! empty($changes) ? self::sanitizePayload($changes) : null,
                'ip_address' => $request?->ip(),
                'user_agent' => $request?->userAgent() ? Str::limit((string) $request->userAgent(), 255, '') : null,
                'created_at' => now(),
            ]);
        } catch (\Throwable $e) {
            Log::warning('AdminAuditService failed to persist audit event.', [
                'action' => $action,
                'error' => $e->getMessage(),
            ]);

            return null;
        }
    }

    /**
     * Recursively redact any keys that may carry secrets or credentials.
     */
    public static function sanitizePayload(array $data): array
    {
        $clean = [];
        foreach ($data as $key => $value) {
            $lowerKey = strtolower((string) $key);
            $isSensitive = false;
            foreach (self::SENSITIVE_FRAGMENTS as $fragment) {
                if (str_contains($lowerKey, $fragment)) {
                    $isSensitive = true;
                    break;
                }
            }

            if ($isSensitive) {
                $clean[$key] = '[REDACTED]';
            } elseif (is_array($value)) {
                $clean[$key] = self::sanitizePayload($value);
            } elseif (is_string($value)) {
                $clean[$key] = Str::limit($value, 240);
            } else {
                $clean[$key] = $value;
            }
        }

        return $clean;
    }
}
