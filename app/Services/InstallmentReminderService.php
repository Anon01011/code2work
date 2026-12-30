<?php

namespace App\Services;

use App\Jobs\SendInstallmentReminderJob;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\InstallmentReminderLog;
use App\Models\Invoice;
use App\Models\Setting;
use App\Models\User;
use Carbon\Carbon;

/**
 * Coordinates automated & manual installment payment reminders with duplicate-event
 * protection, pre-send live payment status revalidation, and audit logging.
 */
class InstallmentReminderService
{
    public const VALID_TYPES = [
        'plan_created',
        'upcoming_reminder',
        'due_today',
        'overdue_reminder',
        'payment_success',
        'payment_failed',
        'plan_completed',
        'offline_submitted',
        'offline_approved',
        'offline_rejected',
        'manual_reminder',
    ];

    /**
     * @return array<string, mixed>
     */
    public function config(): array
    {
        $daysBefore = $this->parseIntList((string) Setting::getValue('reminder_days_before', '7,3,1'), [7, 3, 1]);
        $daysAfter = $this->parseIntList((string) Setting::getValue('reminder_days_after', '1,3,7'), [1, 3, 7]);
        $tz = trim((string) Setting::getValue('reminder_timezone', config('app.timezone', 'UTC'))) ?: config('app.timezone', 'UTC');

        try {
            Carbon::now($tz);
        } catch (\Throwable $e) {
            $tz = config('app.timezone', 'UTC');
        }

        return [
            'auto_reminders_enabled' => Setting::getValue('auto_reminders_enabled', '1') === '1',
            'reminder_days_before' => $daysBefore,
            'reminder_send_due_today' => Setting::getValue('reminder_send_due_today', '1') === '1',
            'auto_overdue_reminders_enabled' => Setting::getValue('auto_overdue_reminders_enabled', '1') === '1',
            'reminder_days_after' => $daysAfter,
            'reminder_max_count' => max(1, min(20, (int) Setting::getValue('reminder_max_count', '6'))),
            'reminder_frequency_hours' => max(1, min(168, (int) Setting::getValue('reminder_frequency_hours', '24'))),
            'reminder_timezone' => $tz,
            'reminder_attach_invoice_link' => Setting::getValue('reminder_attach_invoice_link', '1') === '1',
        ];
    }

    /**
     * @param  array<int, int>  $fallback
     * @return array<int, int>
     */
    private function parseIntList(string $raw, array $fallback): array
    {
        $nums = collect(explode(',', $raw))
            ->map(fn ($v) => (int) trim($v))
            ->filter(fn ($v) => $v > 0 && $v <= 180)
            ->unique()
            ->sortDesc()
            ->values()
            ->all();

        return ! empty($nums) ? $nums : $fallback;
    }

    /**
     * Evaluate all active installment plans and queue due/upcoming/overdue reminders.
     *
     * @return array{evaluated: int, queued: int, skipped: int}
     */
    public function processScheduledReminders(?Carbon $referenceDate = null): array
    {
        $cfg = $this->config();
        if (! $cfg['auto_reminders_enabled']) {
            return ['evaluated' => 0, 'queued' => 0, 'skipped' => 0];
        }

        $today = ($referenceDate ? $referenceDate->copy() : Carbon::now($cfg['reminder_timezone']))->startOfDay();
        $rows = app(InstallmentPlanService::class)->collectInstallmentReceivables($today);

        $queued = 0;
        $skipped = 0;
        $adminNotifications = app(AdminNotificationService::class);

        foreach ($rows as $row) {
            if (! empty($row['is_fully_paid']) || ($row['due_status'] ?? '') === 'pending_verification') {
                $skipped++;
                continue;
            }

            $studentId = (int) $row['student_id'];
            $courseId = (int) $row['course_id'];
            $instNum = (int) ($row['next_installment_number'] ?? 1);

            $student = User::find($studentId);
            $course = Course::find($courseId);
            if (! $student || ! $course || ! filter_var((string) $student->email, FILTER_VALIDATE_EMAIL)) {
                $skipped++;
                continue;
            }

            $reminderType = null;
            $offsetTag = null;
            $daysUntil = $row['days_until_due'] ?? null;
            $daysOverdue = (int) ($row['days_overdue'] ?? 0);

            if ($daysUntil !== null && (int) $daysUntil > 0 && in_array((int) $daysUntil, $cfg['reminder_days_before'], true)) {
                $reminderType = 'upcoming_reminder';
                $offsetTag = "before_{$daysUntil}d";
            } elseif ($daysUntil !== null && (int) $daysUntil === 0 && $cfg['reminder_send_due_today']) {
                $reminderType = 'due_today';
                $offsetTag = 'due_today';
            } elseif ($daysOverdue > 0 && $cfg['auto_overdue_reminders_enabled'] && in_array($daysOverdue, $cfg['reminder_days_after'], true)) {
                $reminderType = 'overdue_reminder';
                $offsetTag = "after_{$daysOverdue}d";
            }

            if ($reminderType === null) {
                continue;
            }

            $sentCount = InstallmentReminderLog::where('user_id', $studentId)
                ->where('course_id', $courseId)
                ->where('installment_number', $instNum)
                ->whereIn('delivery_status', ['sent', 'queued'])
                ->count();

            if ($sentCount >= $cfg['reminder_max_count']) {
                $skipped++;
                continue;
            }

            $recentReminderExists = InstallmentReminderLog::where('user_id', $studentId)
                ->where('course_id', $courseId)
                ->where('installment_number', $instNum)
                ->where('delivery_status', 'sent')
                ->where('sent_at', '>=', now()->subHours($cfg['reminder_frequency_hours']))
                ->exists();

            if ($recentReminderExists) {
                $skipped++;
                continue;
            }

            $eventKey = "auto:{$studentId}:{$courseId}:inst{$instNum}:{$reminderType}:{$offsetTag}";
            if (InstallmentReminderLog::where('event_key', $eventKey)->exists()) {
                $skipped++;
                continue;
            }

            $enrollmentId = Enrollment::where('user_id', $studentId)->where('course_id', $courseId)->value('id');
            $latestInvoiceId = Invoice::where('user_id', $studentId)
                ->where('course_id', $courseId)
                ->latest('id')
                ->value('id');

            $log = InstallmentReminderLog::create([
                'user_id' => $studentId,
                'course_id' => $courseId,
                'enrollment_id' => $enrollmentId,
                'invoice_id' => $latestInvoiceId,
                'installment_number' => $instNum,
                'reminder_type' => $reminderType,
                'trigger_source' => 'automatic',
                'event_key' => $eventKey,
                'scheduled_for' => $today->toDateString(),
                'recipient_email' => $student->email,
                'delivery_status' => 'queued',
                'attempt_count' => 0,
            ]);

            if ($reminderType === 'overdue_reminder') {
                $adminNotifications->notifyInstallmentOverdue(
                    $student,
                    $course,
                    $instNum,
                    (float) ($row['next_amount_due'] ?? 0),
                    (string) ($row['next_due_date'] ?? $today->toDateString()),
                    (string) ($row['currency'] ?? Setting::getValue('payment_currency', 'INR'))
                );
            }

            SendInstallmentReminderJob::dispatch($log->id);
            $queued++;
        }

        return [
            'evaluated' => count($rows),
            'queued' => $queued,
            'skipped' => $skipped,
        ];
    }

    /**
     * Send an immediate manual reminder from Admin Panel after revalidating unpaid status.
     *
     * @return array{ok: bool, message: string, log?: InstallmentReminderLog}
     */
    public function sendManualReminder(int $userId, int $courseId, ?int $installmentNumber, int $adminId, ?string $customNote = null): array
    {
        $student = User::find($userId);
        $course = Course::find($courseId);

        if (! $student || ! $course) {
            return ['ok' => false, 'message' => 'Student or course record not found.'];
        }

        if (! filter_var((string) $student->email, FILTER_VALIDATE_EMAIL)) {
            return ['ok' => false, 'message' => 'Student does not have a valid email address.'];
        }

        $summary = app(InstallmentPlanService::class)->studentCoursePaymentSummary($userId, $course);
        if ($summary['is_fully_paid'] || $summary['remaining_balance'] < 0.01) {
            return ['ok' => false, 'message' => 'This student has already completed payment in full. Reminder cancelled.'];
        }

        $next = $summary['next_installment'];
        if ($next && ($next['status'] ?? '') === 'pending_verification') {
            return ['ok' => false, 'message' => 'An offline payment for this installment is already pending admin verification.'];
        }
        $targetInst = $installmentNumber ?: (int) ($next['number'] ?? ($summary['paid_installments_count'] + 1));

        $recentManual = InstallmentReminderLog::where('user_id', $userId)
            ->where('course_id', $courseId)
            ->where('installment_number', $targetInst)
            ->where('trigger_source', 'manual')
            ->where('delivery_status', 'sent')
            ->where('sent_at', '>=', now()->subMinutes(5))
            ->exists();

        if ($recentManual) {
            return ['ok' => false, 'message' => 'A manual reminder for this installment was already sent within the last 5 minutes.'];
        }

        $enrollmentId = Enrollment::where('user_id', $userId)->where('course_id', $courseId)->value('id');
        $latestInvoiceId = Invoice::where('user_id', $userId)
            ->where('course_id', $courseId)
            ->latest('id')
            ->value('id');

        $log = InstallmentReminderLog::create([
            'user_id' => $userId,
            'course_id' => $courseId,
            'enrollment_id' => $enrollmentId,
            'invoice_id' => $latestInvoiceId,
            'installment_number' => $targetInst,
            'reminder_type' => ($next && ($next['is_overdue'] ?? false)) ? 'overdue_reminder' : 'upcoming_reminder',
            'trigger_source' => 'manual',
            'triggered_by_admin_id' => $adminId,
            'event_key' => null,
            'scheduled_for' => now()->toDateString(),
            'recipient_email' => $student->email,
            'delivery_status' => 'queued',
            'attempt_count' => 0,
            'meta' => $customNote ? ['custom_note' => mb_substr($customNote, 0, 500)] : null,
        ]);

        $sent = $this->deliverReminderLog($log, $customNote);
        $log->refresh();

        if (! $sent && $log->delivery_status === 'skipped') {
            return ['ok' => false, 'message' => $log->failure_reason ?: 'Reminder skipped because installment is no longer unpaid.', 'log' => $log];
        }

        if (! $sent) {
            return ['ok' => false, 'message' => $log->failure_reason ?: 'Email delivery failed. Check SMTP settings.', 'log' => $log];
        }

        return ['ok' => true, 'message' => "Installment reminder sent to {$student->email}.", 'log' => $log];
    }

    /**
     * Retry an eligible failed reminder log after revalidating live payment status.
     *
     * @return array{ok: bool, message: string, log: InstallmentReminderLog}
     */
    public function retryFailedLog(InstallmentReminderLog $log): array
    {
        if ($log->delivery_status !== 'failed') {
            return ['ok' => false, 'message' => 'Only failed reminder deliveries can be retried.', 'log' => $log];
        }

        $log->update(['delivery_status' => 'queued', 'failure_reason' => null]);
        $customNote = is_array($log->meta) ? ($log->meta['custom_note'] ?? null) : null;
        $sent = $this->deliverReminderLog($log, $customNote);
        $log->refresh();

        if (! $sent && $log->delivery_status === 'skipped') {
            return ['ok' => false, 'message' => $log->failure_reason ?: 'Installment was already paid or cancelled; reminder skipped.', 'log' => $log];
        }

        if (! $sent) {
            return ['ok' => false, 'message' => $log->failure_reason ?: 'Retry failed. Please inspect mail configuration.', 'log' => $log];
        }

        return ['ok' => true, 'message' => "Reminder re-delivered successfully to {$log->recipient_email}.", 'log' => $log];
    }

    /**
     * Execute actual email delivery with pre-send status revalidation and sanitized failure logging.
     */
    public function deliverReminderLog(InstallmentReminderLog $log, ?string $customNote = null): bool
    {
        $log->loadMissing(['user', 'course', 'invoice', 'payment']);

        $student = $log->user;
        $course = $log->course;

        if (! $student || ! $course || ! filter_var((string) $student->email, FILTER_VALIDATE_EMAIL)) {
            $log->update([
                'delivery_status' => 'skipped',
                'failure_reason' => 'Student account, course, or valid email address is unavailable.',
            ]);

            return false;
        }

        $summary = app(InstallmentPlanService::class)->studentCoursePaymentSummary($student->id, $course);
        if ($summary['is_fully_paid'] || $summary['remaining_balance'] < 0.01) {
            $log->update([
                'delivery_status' => 'skipped',
                'failure_reason' => 'Course balance already paid in full prior to send.',
            ]);

            return false;
        }

        if ($log->installment_number !== null) {
            $tranche = collect($summary['tranches'] ?? [])
                ->firstWhere('number', (int) $log->installment_number);
            if ($tranche && in_array($tranche['status'] ?? '', ['paid', 'pending_verification'], true)) {
                $log->update([
                    'delivery_status' => 'skipped',
                    'failure_reason' => ($tranche['status'] ?? '') === 'paid'
                        ? "Installment #{$log->installment_number} is already paid."
                        : "Installment #{$log->installment_number} already has an offline payment pending verification.",
                ]);

                return false;
            }
        }

        $next = $summary['next_installment'];
        $amountDue = (float) ($next['amount_due'] ?? $summary['remaining_balance']);
        $dueDate = (string) ($next['due_date'] ?? $log->scheduled_for?->toDateString() ?? now()->toDateString());
        $daysOverdue = (int) ($next['days_overdue'] ?? 0);

        $mailPayload = [
            'reminder_type' => $log->reminder_type,
            'student' => $student,
            'course' => $course,
            'summary' => $summary,
            'installment_number' => $log->installment_number ?? ($next['number'] ?? 1),
            'total_installments' => $summary['total_installments_count'] ?? ($next['total_installments'] ?? 1),
            'amount_due' => $amountDue,
            'due_date' => $dueDate,
            'days_overdue' => $daysOverdue,
            'remaining_balance' => (float) $summary['remaining_balance'],
            'currency' => (string) ($summary['currency'] ?? Setting::getValue('payment_currency', 'INR')),
            'invoice' => $log->invoice,
            'custom_note' => $customNote,
        ];

        $log->increment('attempt_count');

        try {
            $currency = (string) ($summary['currency'] ?? Setting::getValue('payment_currency', 'INR'));
            $sent = $log->trigger_source === 'manual'
                ? app(StudentMailService::class)->sendInstallmentReminder($student, $course, $summary, $currency, $customNote)
                : app(StudentMailService::class)->sendInstallmentLifecycleEmail($student->email, $log->reminder_type, $mailPayload);
            if (! $sent) {
                throw new \RuntimeException('Mail transport returned unsuccessful delivery status.');
            }

            $log->update([
                'delivery_status' => 'sent',
                'sent_at' => now(),
                'failure_reason' => null,
            ]);

            return true;
        } catch (\Throwable $e) {
            $safeMessage = $this->sanitizeErrorMessage($e->getMessage());
            $log->update([
                'delivery_status' => 'failed',
                'failure_reason' => $safeMessage,
            ]);
            app(AdminNotificationService::class)->notifyReminderFailed($log, $safeMessage);

            return false;
        }
    }

    private function sanitizeErrorMessage(string $raw): string
    {
        $clean = preg_replace('/(password|secret|token|key)\s*[:=]\s*\S+/i', '$1=[REDACTED]', $raw) ?? $raw;
        $clean = preg_replace('/smtp:\/\/[^@\s]+@/i', 'smtp://[REDACTED]@', $clean) ?? $clean;

        return mb_substr(trim($clean) ?: 'Email delivery error.', 0, 450);
    }
}
