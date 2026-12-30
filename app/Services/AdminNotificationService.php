<?php

namespace App\Services;

use App\Models\AdminNotification;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\InstallmentReminderLog;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\User;
use App\Support\OpaqueId;
use Illuminate\Support\Facades\Schema;

/**
 * Persists and queries administrative notifications for installment, payment,
 * invoice, and reminder lifecycle events without exposing sensitive secrets.
 */
class AdminNotificationService
{
    /**
     * @param  array<string, mixed>  $context
     */
    public function notify(string $type, string $title, string $message, string $severity = 'info', array $context = []): ?AdminNotification
    {
        try {
            if (! Schema::hasTable('admin_notifications')) {
                return null;
            }

            if (Setting::getValue('admin_notifications_enabled', '1') !== '1') {
                return null;
            }

            $settingKey = 'admin_notify_' . str_replace(['.', '-'], '_', $type);
            if (Setting::getValue($settingKey, '1') !== '1') {
                return null;
            }

            return AdminNotification::create([
                'event_type' => $type,
                'severity' => in_array($severity, ['info', 'success', 'warning', 'danger'], true) ? $severity : 'info',
                'title' => mb_substr($title, 0, 180),
                'message' => mb_substr($message, 0, 1000),
                'user_id' => $context['user_id'] ?? null,
                'course_id' => $context['course_id'] ?? null,
                'payment_id' => $context['payment_id'] ?? null,
                'invoice_id' => $context['invoice_id'] ?? null,
                'action_url' => $context['action_url'] ?? null,
                'meta' => $context['meta'] ?? null,
                'is_read' => false,
            ]);
        } catch (\Throwable $e) {
            return null;
        }
    }

    public function notifyInstallmentEnrolled(Payment $payment, ?Enrollment $enrollment = null): ?AdminNotification
    {
        $studentName = $payment->user?->name ?: 'Student #' . $payment->user_id;
        $courseTitle = $payment->course?->title ?: 'Course #' . $payment->course_id;
        $total = $payment->total_installments ?: 1;

        return $this->notify(
            'installment_enrolled',
            'New Installment Enrollment',
            "{$studentName} enrolled in {$courseTitle} on a {$total}-installment plan ({$payment->currency} " . number_format($payment->amount, 2) . ' paid).',
            'info',
            [
                'user_id' => $payment->user_id,
                'course_id' => $payment->course_id,
                'payment_id' => $payment->id,
                'action_url' => '/admin/lms/installments',
                'meta' => ['enrollment_id' => $enrollment?->id],
            ]
        );
    }

    public function notifyPaymentPaid(Payment $payment): ?AdminNotification
    {
        $studentName = $payment->user?->name ?: 'Student #' . $payment->user_id;
        $courseTitle = $payment->course?->title ?: 'Course #' . $payment->course_id;
        $label = $payment->payment_plan === 'installment' && $payment->installment_number
            ? "Installment {$payment->installment_number}/" . ($payment->total_installments ?: $payment->installment_number)
            : 'Full Payment';

        return $this->notify(
            'payment_paid',
            "{$label} Received",
            "{$studentName} paid {$payment->currency} " . number_format($payment->amount, 2) . " for {$courseTitle} ({$payment->receipt_number}).",
            'success',
            [
                'user_id' => $payment->user_id,
                'course_id' => $payment->course_id,
                'payment_id' => $payment->id,
                'action_url' => '/admin/lms/payments',
            ]
        );
    }

    public function notifyPaymentFailed(Payment $payment, string $reason = ''): ?AdminNotification
    {
        $studentName = $payment->user?->name ?: 'Student #' . $payment->user_id;
        $courseTitle = $payment->course?->title ?: 'Course #' . $payment->course_id;
        $safeReason = $reason !== '' ? ' Reason: ' . mb_substr($reason, 0, 180) : '';

        return $this->notify(
            'payment_failed',
            'Online Payment Failed',
            "{$studentName}'s payment ({$payment->currency} " . number_format($payment->amount, 2) . ") for {$courseTitle} failed.{$safeReason}",
            'warning',
            [
                'user_id' => $payment->user_id,
                'course_id' => $payment->course_id,
                'payment_id' => $payment->id,
                'action_url' => '/admin/lms/payments?status=failed',
            ]
        );
    }

    public function notifyOfflineSubmitted(Payment $payment): ?AdminNotification
    {
        $studentName = $payment->user?->name ?: 'Student #' . $payment->user_id;
        $courseTitle = $payment->course?->title ?: 'Course #' . $payment->course_id;

        return $this->notify(
            'offline_submitted',
            'Offline Payment Awaiting Approval',
            "{$studentName} submitted an offline payment of {$payment->currency} " . number_format($payment->amount, 2) . " for {$courseTitle} ({$payment->receipt_number}).",
            'warning',
            [
                'user_id' => $payment->user_id,
                'course_id' => $payment->course_id,
                'payment_id' => $payment->id,
                'action_url' => '/admin/lms/payments?status=pending_verification',
            ]
        );
    }

    public function notifyOfflineApproved(Payment $payment): ?AdminNotification
    {
        $studentName = $payment->user?->name ?: 'Student #' . $payment->user_id;
        $courseTitle = $payment->course?->title ?: 'Course #' . $payment->course_id;

        return $this->notify(
            'offline_approved',
            'Offline Payment Approved',
            "Approved {$payment->currency} " . number_format($payment->amount, 2) . " for {$studentName} ({$courseTitle}).",
            'success',
            [
                'user_id' => $payment->user_id,
                'course_id' => $payment->course_id,
                'payment_id' => $payment->id,
                'action_url' => '/admin/lms/payments',
            ]
        );
    }

    public function notifyOfflineRejected(Payment $payment, string $reason = ''): ?AdminNotification
    {
        $studentName = $payment->user?->name ?: 'Student #' . $payment->user_id;
        $courseTitle = $payment->course?->title ?: 'Course #' . $payment->course_id;

        return $this->notify(
            'offline_rejected',
            'Offline Payment Rejected',
            "Rejected offline payment {$payment->receipt_number} for {$studentName} ({$courseTitle})." . ($reason ? " Note: {$reason}" : ''),
            'danger',
            [
                'user_id' => $payment->user_id,
                'course_id' => $payment->course_id,
                'payment_id' => $payment->id,
                'action_url' => '/admin/lms/payments?status=rejected',
            ]
        );
    }

    public function notifyInstallmentOverdue(User $student, Course $course, int $installmentNumber, float $amountDue, string $dueDate, string $currency): ?AdminNotification
    {
        return $this->notify(
            'installment_overdue',
            'Installment Overdue Alert',
            "{$student->name}'s Installment #{$installmentNumber} ({$currency} " . number_format($amountDue, 2) . ") for {$course->title} is overdue (due {$dueDate}).",
            'danger',
            [
                'user_id' => $student->id,
                'course_id' => $course->id,
                'action_url' => '/admin/lms/installments',
            ]
        );
    }

    public function notifyReminderFailed(InstallmentReminderLog $log, string $reason): ?AdminNotification
    {
        return $this->notify(
            'reminder_failed',
            'Reminder Email Delivery Failed',
            "Failed to send {$log->reminder_type} reminder to {$log->recipient_email} (Installment #{$log->installment_number}): " . mb_substr($reason, 0, 200),
            'danger',
            [
                'user_id' => $log->user_id,
                'course_id' => $log->course_id,
                'invoice_id' => $log->invoice_id,
                'action_url' => '/admin/lms/installments?reminder_status=failed',
            ]
        );
    }

    public function notifyPaymentRefunded(Payment $payment, float $refundAmount, string $reason): ?AdminNotification
    {
        $studentName = $payment->user?->name ?: 'Student #' . $payment->user_id;

        return $this->notify(
            'payment_refunded',
            'Payment Refund Processed',
            "Refunded {$payment->currency} " . number_format($refundAmount, 2) . " to {$studentName} ({$payment->receipt_number}). Reason: {$reason}",
            'warning',
            [
                'user_id' => $payment->user_id,
                'course_id' => $payment->course_id,
                'payment_id' => $payment->id,
                'action_url' => '/admin/lms/payments',
            ]
        );
    }

    public function notifyInstallmentCompleted(Payment $payment): ?AdminNotification
    {
        $studentName = $payment->user?->name ?: 'Student #' . $payment->user_id;
        $courseTitle = $payment->course?->title ?: 'Course #' . $payment->course_id;

        return $this->notify(
            'installment_completed',
            'Installment Plan Completed',
            "{$studentName} has completed 100% of installment payments for {$courseTitle}.",
            'success',
            [
                'user_id' => $payment->user_id,
                'course_id' => $payment->course_id,
                'payment_id' => $payment->id,
                'action_url' => '/admin/lms/students/' . OpaqueId::encode('user', (int) $payment->user_id),
            ]
        );
    }

    public function markRead(int $id): bool
    {
        $item = AdminNotification::find($id);
        if (! $item) {
            return false;
        }
        if (! $item->is_read) {
            $item->update(['is_read' => true, 'read_at' => now()]);
        }

        return true;
    }

    public function markAllRead(): int
    {
        return AdminNotification::where('is_read', false)->update([
            'is_read' => true,
            'read_at' => now(),
        ]);
    }

    /**
     * @return array{unread_count: int, items: array<int, array<string, mixed>>}
     */
    public function recentForHeader(int $limit = 10): array
    {
        try {
            if (! Schema::hasTable('admin_notifications')) {
                return ['unread_count' => 0, 'items' => []];
            }

            $unreadCount = AdminNotification::where('is_read', false)->count();
            $items = AdminNotification::latest('id')
                ->limit($limit)
                ->get()
                ->map(fn (AdminNotification $n) => [
                    'id' => $n->id,
                    'type' => $n->event_type,
                    'severity' => $n->severity,
                    'title' => $n->title,
                    'message' => $n->message,
                    'action_url' => $n->action_url,
                    'is_read' => (bool) $n->is_read,
                    'created_at_human' => $n->created_at?->diffForHumans() ?? 'Just now',
                ])
                ->all();

            return [
                'unread_count' => $unreadCount,
                'items' => $items,
            ];
        } catch (\Throwable $e) {
            return ['unread_count' => 0, 'items' => []];
        }
    }
}
