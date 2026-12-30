<?php

namespace App\Services;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\User;
use Carbon\Carbon;

/**
 * Computes duration-aware, flexible course installment schedules and authoritative
 * student payment balances from verified Payment records.
 */
class InstallmentPlanService
{
    public const VALID_FREQUENCIES = ['auto_duration', 'weekly', 'biweekly', 'monthly', 'custom_days'];

    /**
     * Parse human-readable course duration (e.g. "24 Weeks", "6 Months", "45 Days") into days.
     */
    public function parseDurationDays(?string $duration): int
    {
        $raw = strtolower(trim((string) $duration));
        if ($raw === '' || str_contains($raw, 'self')) {
            return 90;
        }

        if (preg_match('/(\d+(?:\.\d+)?)\s*(day|days|week|weeks|wk|wks|month|months|mo|mos|year|years|yr|yrs)/i', $raw, $m)) {
            $qty = (float) $m[1];
            $unit = strtolower($m[2]);

            return match (true) {
                str_starts_with($unit, 'day') => max(7, (int) round($qty)),
                str_starts_with($unit, 'week') || str_starts_with($unit, 'wk') => max(7, (int) round($qty * 7)),
                str_starts_with($unit, 'month') || str_starts_with($unit, 'mo') => max(14, (int) round($qty * 30)),
                str_starts_with($unit, 'year') || str_starts_with($unit, 'yr') => max(30, (int) round($qty * 365)),
                default => 90,
            };
        }

        if (preg_match('/(\d+)\s*hour/i', $raw, $hm)) {
            return max(14, min(180, (int) ceil(((int) $hm[1]) / 2)));
        }

        return 90;
    }

    /**
     * Suggest default installment count and spacing based on course duration and global settings.
     *
     * @return array{duration_days: int, count: int, frequency: string, interval_days: int}
     */
    public function recommendPlanForDuration(?string $duration): array
    {
        $days = $this->parseDurationDays($duration);
        $defaultInterval = (string) Setting::getValue('installment_default_interval', 'auto_duration');
        if (! in_array($defaultInterval, self::VALID_FREQUENCIES, true)) {
            $defaultInterval = 'auto_duration';
        }

        if ($days <= 21) {
            $count = 2;
            $interval = 7;
            $freq = 'weekly';
        } elseif ($days <= 45) {
            $count = 2;
            $interval = 14;
            $freq = 'biweekly';
        } elseif ($days <= 75) {
            $count = 3;
            $interval = max(14, (int) floor($days / 3));
            $freq = 'auto_duration';
        } elseif ($days <= 105) {
            $count = 3;
            $interval = 30;
            $freq = 'monthly';
        } elseif ($days <= 150) {
            $count = 4;
            $interval = 30;
            $freq = 'monthly';
        } elseif ($days <= 210) {
            $count = 6;
            $interval = 30;
            $freq = 'monthly';
        } else {
            $count = min(12, max(6, (int) floor($days / 30)));
            $interval = 30;
            $freq = 'monthly';
        }

        if ($defaultInterval !== 'auto_duration') {
            $freq = $defaultInterval;
            $interval = match ($defaultInterval) {
                'weekly' => 7,
                'biweekly' => 14,
                default => 30,
            };
        }

        return [
            'duration_days' => $days,
            'count' => $count,
            'frequency' => $freq,
            'interval_days' => $interval,
        ];
    }

    /**
     * Global installment policy settings (safe for checkout/course rendering).
     *
     * @return array{global_enabled: bool, default_interval: string, unlock_policy: string, grace_days: int}
     */
    public function globalPolicy(): array
    {
        $unlockPolicy = (string) Setting::getValue('installment_unlock_policy', 'on_first_payment');
        if (! in_array($unlockPolicy, ['on_first_payment', 'on_full_payment'], true)) {
            $unlockPolicy = 'on_first_payment';
        }

        $defaultInterval = (string) Setting::getValue('installment_default_interval', 'auto_duration');
        if (! in_array($defaultInterval, self::VALID_FREQUENCIES, true)) {
            $defaultInterval = 'auto_duration';
        }

        $graceDays = max(0, min(60, (int) Setting::getValue('installment_grace_days', '7')));
        $certificatePolicy = (string) Setting::getValue('installment_certificate_policy', 'require_full_payment');
        if (! in_array($certificatePolicy, ['require_full_payment', 'allow_with_balance'], true)) {
            $certificatePolicy = 'require_full_payment';
        }

        return [
            'global_enabled' => Setting::getValue('allow_installment_payments', '1') === '1',
            'default_interval' => $defaultInterval,
            'unlock_policy' => $unlockPolicy,
            'grace_days' => $graceDays,
            'certificate_policy' => $certificatePolicy,
            'suspend_overdue_access' => Setting::getValue('installment_suspend_overdue_access', '0') === '1',
        ];
    }

    /**
     * Build the authoritative installment schedule for a course.
     */
    public function buildCourseSchedule(Course $course, ?Carbon $startDate = null): array
    {
        $policy = $this->globalPolicy();
        $totalAmount = $course->effective_price;
        $recommended = $this->recommendPlanForDuration($course->duration);

        $count = max(2, min(12, (int) ($course->installment_count ?: $recommended['count'])));
        $frequency = in_array($course->installment_frequency, self::VALID_FREQUENCIES, true)
            ? $course->installment_frequency
            : $recommended['frequency'];

        $intervalDays = match ($frequency) {
            'weekly' => 7,
            'biweekly' => 14,
            'monthly' => 30,
            'auto_duration' => max(7, (int) floor($recommended['duration_days'] / $count)),
            'custom_days' => max(1, min(365, (int) ($course->installment_interval_days ?: $recommended['interval_days']))),
            default => 30,
        };

        $enabled = $policy['global_enabled'] && (bool) $course->allow_installments && $totalAmount > 0;
        $anchor = ($startDate ?? now())->copy()->startOfDay();

        $customRows = is_array($course->installment_plan_json) ? $course->installment_plan_json : [];
        $validCustom = $this->normalizeCustomPlanRows($customRows, $totalAmount, $count, $intervalDays);

        $installments = [];
        $isCustomSplit = false;

        if ($validCustom !== null) {
            $isCustomSplit = true;
            foreach ($validCustom as $row) {
                $dueDate = $anchor->copy()->addDays($row['due_days']);
                $installments[] = [
                    'number' => $row['number'],
                    'label' => $row['label'],
                    'amount' => $row['amount'],
                    'percent' => $row['percent'],
                    'due_days' => $row['due_days'],
                    'due_date' => $dueDate->toDateString(),
                ];
            }
        } else {
            $amounts = $this->splitEqualAmounts($totalAmount, $count);
            foreach ($amounts as $index => $amt) {
                $num = $index + 1;
                $dueDays = $index * $intervalDays;
                $dueDate = $anchor->copy()->addDays($dueDays);
                $pct = $totalAmount > 0 ? round(($amt / $totalAmount) * 100, 1) : 0;

                $installments[] = [
                    'number' => $num,
                    'label' => $num === 1 ? 'Installment 1 (Enroll Today)' : "Installment {$num} of {$count}",
                    'amount' => $amt,
                    'percent' => $pct,
                    'due_days' => $dueDays,
                    'due_date' => $dueDate->toDateString(),
                ];
            }
        }

        return [
            'enabled' => $enabled,
            'global_enabled' => $policy['global_enabled'],
            'course_enabled' => (bool) $course->allow_installments,
            'unlock_policy' => $policy['unlock_policy'],
            'grace_days' => $policy['grace_days'],
            'total_amount' => $totalAmount,
            'count' => count($installments),
            'frequency' => $frequency,
            'interval_days' => $intervalDays,
            'duration_days' => $recommended['duration_days'],
            'is_custom_split' => $isCustomSplit,
            'first_installment_amount' => $installments[0]['amount'] ?? $totalAmount,
            'installments' => $installments,
        ];
    }

    /**
     * Compute a student's complete payment ledger & remaining installment schedule for a course.
     *
     * @param  \Illuminate\Support\Collection<int, Payment>|null  $prefetchedPayments
     */
    public function studentCoursePaymentSummary(
        int $userId,
        Course $course,
        ?\Illuminate\Support\Collection $prefetchedPayments = null,
        ?Enrollment $prefetchedEnrollment = null,
        ?Carbon $referenceDate = null
    ): array {
        $payments = $prefetchedPayments
            ? $prefetchedPayments->sortBy([['created_at', 'asc'], ['id', 'asc']])->values()
            : Payment::where('user_id', $userId)
                ->where('course_id', $course->id)
                ->orderBy('created_at')
                ->orderBy('id')
                ->get();

        $paidPayments = $payments->where('status', 'paid')->values();
        $firstPaid = $paidPayments->first();
        $anchorDate = $firstPaid?->paid_at ? Carbon::parse($firstPaid->paid_at) : now();

        $enrollment = $prefetchedEnrollment ?? Enrollment::where('user_id', $userId)
            ->where('course_id', $course->id)
            ->first();

        $schedule = $this->buildCourseSchedule($course, $anchorDate);

        if ($enrollment && $enrollment->agreed_fee !== null && ! empty($enrollment->agreed_schedule_json)) {
            $totalFee = (float) $enrollment->agreed_fee;
            $schedule['total_amount'] = $totalFee;
            $schedule['installments'] = $enrollment->agreed_schedule_json;
            $schedule['count'] = count($enrollment->agreed_schedule_json);
            $schedule['first_installment_amount'] = $enrollment->agreed_schedule_json[0]['amount'] ?? $totalFee;
        } else {
            $totalFee = $course->effective_price;
        }

        $lockedCurrency = strtoupper(trim((string) (
            $enrollment?->agreed_currency
            ?: $firstPaid?->currency
            ?: Setting::getValue('payment_currency', 'INR')
        )) ?: 'INR');

        $paidTotal = round((float) $paidPayments->sum('amount'), 2);
        $pendingTotal = round((float) $payments->where('status', 'pending_verification')->sum('amount'), 2);
        $remainingBalance = max(0.0, round($totalFee - $paidTotal, 2));
        $isFullyPaid = $totalFee <= 0 || $remainingBalance < 0.01;

        $tranches = [];
        $runningTarget = 0.0;
        $pendingBudget = $pendingTotal;
        $nextInstallment = null;
        $today = ($referenceDate ?? now())->copy()->startOfDay();
        $hasPaidInstallmentPlan = $paidPayments->contains(fn ($p) => $p->payment_plan === 'installment');
        $hasPendingInstallmentPlan = $payments->where('status', 'pending_verification')->contains(fn ($p) => $p->payment_plan === 'installment');

        foreach ($schedule['installments'] as $item) {
            $runningTarget = round($runningTarget + $item['amount'], 2);
            $prevTarget = round($runningTarget - $item['amount'], 2);
            $itemDueDate = ! empty($item['due_date']) ? Carbon::parse($item['due_date'])->startOfDay() : null;
            $daysDiff = $itemDueDate ? (int) $today->diffInDays($itemDueDate, false) : null;

            if ($paidTotal >= $runningTarget - 0.01 || $isFullyPaid) {
                $status = 'paid';
                $dueAmount = 0.0;
            } elseif ($paidTotal > $prevTarget + 0.01) {
                $partialPaid = round($paidTotal - $prevTarget, 2);
                $dueAmount = max(0.0, min($remainingBalance, round($item['amount'] - $partialPaid, 2)));
                if ($pendingBudget > 0.01) {
                    $status = 'pending_verification';
                    $pendingBudget = max(0.0, round($pendingBudget - $dueAmount, 2));
                } else {
                    $status = 'due';
                }
            } else {
                $dueAmount = min($remainingBalance, $item['amount']);
                if ($pendingBudget > 0.01) {
                    $status = 'pending_verification';
                    $pendingBudget = max(0.0, round($pendingBudget - $dueAmount, 2));
                } else {
                    $status = 'upcoming';
                }
            }

            $isTrancheOverdue = ! in_array($status, ['paid', 'pending_verification'], true)
                && $daysDiff !== null
                && $daysDiff < 0;

            $tranche = array_merge($item, [
                'status' => $status,
                'amount_due' => $dueAmount,
                'is_overdue' => $isTrancheOverdue,
                'days_overdue' => $isTrancheOverdue ? abs($daysDiff) : 0,
            ]);
            $tranches[] = $tranche;

            if ($nextInstallment === null && $status !== 'paid' && $dueAmount >= 0.01) {
                $nextInstallment = $tranche;
            }
        }

        if ($nextInstallment !== null && $nextInstallment['status'] === 'upcoming') {
            $nextInstallment['status'] = $nextInstallment['is_overdue'] ? 'overdue' : 'due';
        }

        $paidCount = collect($tranches)->where('status', 'paid')->count();
        $graceDays = (int) ($schedule['grace_days'] ?? 7);
        $nextDueDate = $nextInstallment && ! empty($nextInstallment['due_date'])
            ? Carbon::parse($nextInstallment['due_date'])->startOfDay()
            : null;
        $daysDiff = $nextDueDate ? (int) $today->diffInDays($nextDueDate, false) : null;
        $nextIsPending = ($nextInstallment['status'] ?? '') === 'pending_verification';
        $isOverduePastGrace = ! $isFullyPaid && ! $nextIsPending && $nextInstallment !== null && $daysDiff !== null && $daysDiff < -$graceDays;
        $suspendOverdue = Setting::getValue('installment_suspend_overdue_access', '0') === '1';

        return [
            'currency' => $lockedCurrency,
            'total_fee' => $totalFee,
            'paid_total' => $paidTotal,
            'pending_total' => $pendingTotal,
            'has_pending_verification' => $pendingTotal > 0.01,
            'remaining_balance' => $isFullyPaid ? 0.0 : $remainingBalance,
            'is_fully_paid' => $isFullyPaid,
            'has_started_payments' => $paidTotal > 0,
            'is_installment_enrollment' => $hasPaidInstallmentPlan || $hasPendingInstallmentPlan || ($paidTotal > 0 && ! $isFullyPaid),
            'paid_installments_count' => $paidCount,
            'total_installments_count' => $schedule['count'],
            'unlock_policy' => $schedule['unlock_policy'],
            'grace_days' => $graceDays,
            'overdue_access_suspended' => $suspendOverdue && $isOverduePastGrace && ($hasPaidInstallmentPlan || $paidTotal > 0),
            'schedule' => $schedule,
            'tranches' => $tranches,
            'next_installment' => $nextInstallment,
        ];
    }

    /**
     * Split a positive tuition total into equal subunit amounts whose sum equals $total exactly.
     *
     * @return array<int, float>
     */
    public function splitEqualAmounts(float $total, int $count): array
    {
        if ($count <= 1 || $total <= 0) {
            return [round(max(0, $total), 2)];
        }

        $totalSubunits = (int) round($total * 100);
        $base = intdiv($totalSubunits, $count);
        $remainder = $totalSubunits - ($base * $count);

        $amounts = [];
        for ($i = 0; $i < $count; $i++) {
            // Put any remainder paisa/cents cleanly on the final installment or first; final avoids odd deposit
            $subunits = $base + ($i === $count - 1 ? $remainder : 0);
            $amounts[] = round($subunits / 100, 2);
        }

        return $amounts;
    }

    /**
     * Validate and normalize optional custom installment schedule rows saved on a course.
     *
     * @return array<int, array{number: int, label: string, amount: float, percent: float, due_days: int}>|null
     */
    public function normalizeCustomPlanRows(array $rows, float $totalAmount, int $expectedCount, int $defaultIntervalDays): ?array
    {
        if (empty($rows) || $totalAmount <= 0 || count($rows) !== $expectedCount) {
            return null;
        }

        $normalized = [];
        $sum = 0.0;

        foreach (array_values($rows) as $idx => $row) {
            if (! is_array($row)) {
                return null;
            }
            $amt = round((float) ($row['amount'] ?? 0), 2);
            if ($amt < 1) {
                return null;
            }
            $dueDays = max(0, min(730, (int) ($row['due_days'] ?? ($idx * $defaultIntervalDays))));
            $label = trim((string) ($row['label'] ?? ''));
            if ($label === '') {
                $label = $idx === 0 ? 'Installment 1 (Enroll Today)' : 'Installment ' . ($idx + 1) . " of {$expectedCount}";
            }

            $sum = round($sum + $amt, 2);
            $normalized[] = [
                'number' => $idx + 1,
                'label' => mb_substr($label, 0, 80),
                'amount' => $amt,
                'percent' => round(($amt / $totalAmount) * 100, 1),
                'due_days' => $dueDays,
            ];
        }

        // Allow minor 0.05 rounding variance and snap final tranche cleanly
        $diff = round($totalAmount - $sum, 2);
        if (abs($diff) > 0.05) {
            return null;
        }

        if (abs($diff) > 0) {
            $last = count($normalized) - 1;
            $normalized[$last]['amount'] = round($normalized[$last]['amount'] + $diff, 2);
            $normalized[$last]['percent'] = round(($normalized[$last]['amount'] / $totalAmount) * 100, 1);
        }

        return $normalized;
    }

    /**
     * Build unified admin receivable & due/upcoming installment rows across all active student-course plans.
     *
     * @return array<int, array<string, mixed>>
     */
    public function collectInstallmentReceivables(?Carbon $referenceDate = null): array
    {
        $today = ($referenceDate ?? now())->copy()->startOfDay();
        $currency = strtoupper(trim((string) Setting::getValue('payment_currency', 'INR')) ?: 'INR');

        // Any student-course pair that either paid via installment plan OR paid partially against course price
        $allPayments = Payment::with([
            'user:id,name,email,phone,cohort',
            'course:id,slug,title,category,duration,price,discount_price,is_free,allow_installments,installment_count,installment_frequency,installment_interval_days,installment_plan_json',
        ])
            ->whereHas('user', fn ($q) => $q->where('is_admin', false))
            ->orderBy('created_at')
            ->orderBy('id')
            ->get();

        $enrollments = Enrollment::all(['id', 'user_id', 'course_id', 'status', 'progress_percent'])
            ->keyBy(fn ($e) => $e->user_id . '-' . $e->course_id);

        $rows = [];
        $grouped = $allPayments->groupBy(fn ($p) => $p->user_id . '-' . $p->course_id);

        foreach ($grouped as $pairKey => $pairPayments) {
            $first = $pairPayments->first();
            $student = $first?->user;
            $course = $first?->course;
            if (! $student || ! $course || $course->effective_price <= 0) {
                continue;
            }

            $paidPayments = $pairPayments->where('status', 'paid')->values();
            $pendingPayments = $pairPayments->where('status', 'pending_verification')->values();
            $hasInstallmentHistory = $pairPayments->contains(fn ($p) => $p->payment_plan === 'installment');
            $paidTotal = round((float) $paidPayments->sum('amount'), 2);
            $isPartialPaid = $paidTotal > 0 && $paidTotal + 0.01 < $course->effective_price;

            if (! $hasInstallmentHistory && ! $isPartialPaid) {
                continue;
            }

            $enrollment = $enrollments->get($pairKey);
            $summary = $this->studentCoursePaymentSummary($student->id, $course, $pairPayments, $enrollment, $today);
            $next = $summary['next_installment'];
            $pendingTotal = round((float) $pendingPayments->sum('amount'), 2);
            $graceDays = (int) $summary['grace_days'];

            $dueDate = $next && ! empty($next['due_date']) ? Carbon::parse($next['due_date'])->startOfDay() : null;
            $daysDiff = $dueDate ? (int) $today->diffInDays($dueDate, false) : null;

            $dueStatus = 'scheduled';
            if ($summary['is_fully_paid']) {
                $dueStatus = 'completed';
            } elseif ($pendingTotal > 0 && ($next === null || ($next['status'] ?? '') === 'pending_verification' || $pendingTotal >= ((float) ($next['amount_due'] ?? 0) - 0.01))) {
                $dueStatus = 'pending_verification';
            } elseif ($dueDate !== null) {
                if ($daysDiff < -$graceDays) {
                    $dueStatus = 'overdue_past_grace';
                } elseif ($daysDiff < 0) {
                    $dueStatus = 'overdue_in_grace';
                } elseif ($daysDiff === 0) {
                    $dueStatus = 'due_today';
                } elseif ($daysDiff <= 7) {
                    $dueStatus = 'upcoming_7d';
                } elseif ($daysDiff <= 30) {
                    $dueStatus = 'upcoming_30d';
                }
            }

            $lastPaid = $paidPayments->last();

            $rows[] = [
                'pair_key' => $pairKey,
                'student_id' => $student->id,
                'student_route_key' => $student->route_key,
                'student_name' => $student->name,
                'student_email' => $student->email,
                'student_phone' => $student->phone,
                'student_cohort' => $student->cohort,
                'course_id' => $course->id,
                'course_route_key' => $course->route_key,
                'course_title' => $course->title,
                'course_duration' => $course->duration,
                'currency' => $currency,
                'total_fee' => $summary['total_fee'],
                'paid_total' => $summary['paid_total'],
                'pending_total' => $pendingTotal,
                'remaining_balance' => $summary['remaining_balance'],
                'is_fully_paid' => $summary['is_fully_paid'],
                'paid_installments_count' => $summary['paid_installments_count'],
                'total_installments_count' => $summary['total_installments_count'],
                'next_installment_number' => $next['number'] ?? null,
                'next_amount_due' => $next['amount_due'] ?? 0.0,
                'next_due_date' => $dueDate?->toDateString(),
                'days_until_due' => $daysDiff,
                'days_overdue' => ($daysDiff !== null && $daysDiff < 0) ? abs($daysDiff) : 0,
                'grace_days' => $graceDays,
                'unlock_policy' => $summary['unlock_policy'],
                'classroom_unlocked' => (bool) $enrollment,
                'enrollment_progress' => $enrollment ? (int) $enrollment->progress_percent : null,
                'due_status' => $dueStatus,
                'is_pending_verification' => $dueStatus === 'pending_verification',
                'is_overdue' => in_array($dueStatus, ['overdue_past_grace', 'overdue_in_grace'], true),
                'last_payment_at' => $lastPaid?->paid_at?->toIso8601String() ?? $lastPaid?->created_at?->toIso8601String(),
                'tranches' => $summary['tranches'],
                'payments' => $pairPayments->map(fn ($p) => [
                    'id' => $p->id,
                    'route_key' => $p->route_key,
                    'receipt_number' => $p->receipt_number,
                    'gateway' => $p->gateway,
                    'amount' => (float) $p->amount,
                    'currency' => $p->currency,
                    'status' => $p->status,
                    'installment_number' => $p->installment_number,
                    'total_installments' => $p->total_installments,
                    'paid_at' => $p->paid_at?->toDateString(),
                    'created_at' => $p->created_at?->toDateString(),
                ])->values()->all(),
            ];
        }

        // Priority sort: overdue first, then due today, then closest upcoming, then pending, then completed
        $priorityMap = [
            'overdue_past_grace' => 0,
            'overdue_in_grace' => 1,
            'due_today' => 2,
            'upcoming_7d' => 3,
            'upcoming_30d' => 4,
            'pending_verification' => 5,
            'scheduled' => 6,
            'completed' => 7,
        ];

        usort($rows, function ($a, $b) use ($priorityMap) {
            $pa = $priorityMap[$a['due_status']] ?? 9;
            $pb = $priorityMap[$b['due_status']] ?? 9;
            if ($pa !== $pb) {
                return $pa <=> $pb;
            }
            return strcmp((string) ($a['next_due_date'] ?? '9999-12-31'), (string) ($b['next_due_date'] ?? '9999-12-31'));
        });

        return $rows;
    }
}
