<?php

namespace App\Http\Controllers;

use App\Models\AdminAuditLog;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\BlockedIp;
use App\Models\Certificate;
use App\Models\ContactInquiry;
use App\Models\Course;
use App\Models\CourseCartItem;
use App\Models\Enrollment;
use App\Models\Event;
use App\Models\LessonProgress;
use App\Models\LoginAttempt;
use App\Models\MobileOtpCode;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\StudentProject;
use App\Models\User;
use App\Services\AdminAuditService;
use App\Services\InstallmentPlanService;
use App\Services\StudentMailService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminReportController extends Controller
{
    /**
     * Admin Installments Due, Upcoming & Receivables Tracker.
     */
    public function installments(Request $request, InstallmentPlanService $installmentService)
    {
        $statusFilter = trim((string) $request->input('status', 'all'));
        $search = trim((string) $request->input('search', ''));
        $courseId = $request->filled('course_id')
            ? (Course::resolveOpaqueId((string) $request->input('course_id')) ?: $request->integer('course_id'))
            : null;

        $allRows = collect($installmentService->collectInstallmentReceivables());

        $overdueRows = $allRows->filter(fn ($r) => $r['is_overdue']);
        $overduePastGrace = $allRows->where('due_status', 'overdue_past_grace');
        $overdueInGrace = $allRows->where('due_status', 'overdue_in_grace');
        $dueTodayRows = $allRows->where('due_status', 'due_today');
        $upcoming7dRows = $allRows->where('due_status', 'upcoming_7d');
        $upcoming30dRows = $allRows->where('due_status', 'upcoming_30d');

        $stats = [
            'activePlansCount' => $allRows->where('is_fully_paid', false)->count(),
            'completedPlansCount' => $allRows->where('is_fully_paid', true)->count(),
            'overdueCount' => $overdueRows->count(),
            'overduePastGraceCount' => $overduePastGrace->count(),
            'overdueInGraceCount' => $overdueInGrace->count(),
            'overdueAmount' => round((float) $overdueRows->sum('next_amount_due'), 2),
            'dueTodayCount' => $dueTodayRows->count(),
            'dueTodayAmount' => round((float) $dueTodayRows->sum('next_amount_due'), 2),
            'upcoming7dCount' => $dueTodayRows->count() + $upcoming7dRows->count(),
            'upcoming7dAmount' => round((float) ($dueTodayRows->sum('next_amount_due') + $upcoming7dRows->sum('next_amount_due')), 2),
            'upcoming30dCount' => $dueTodayRows->count() + $upcoming7dRows->count() + $upcoming30dRows->count(),
            'upcoming30dAmount' => round((float) ($dueTodayRows->sum('next_amount_due') + $upcoming7dRows->sum('next_amount_due') + $upcoming30dRows->sum('next_amount_due')), 2),
            'totalReceivableBalance' => round((float) $allRows->sum('remaining_balance'), 2),
            'totalCollectedInstallment' => round((float) $allRows->sum('paid_total'), 2),
        ];

        $filtered = $allRows
            ->when($courseId, fn ($c) => $c->where('course_id', (int) $courseId))
            ->when($statusFilter !== 'all', function ($c) use ($statusFilter) {
                return match ($statusFilter) {
                    'overdue' => $c->where('is_overdue', true),
                    'overdue_past_grace' => $c->where('due_status', 'overdue_past_grace'),
                    'due_today' => $c->where('due_status', 'due_today'),
                    'upcoming_7d' => $c->filter(fn ($r) => in_array($r['due_status'], ['due_today', 'upcoming_7d'], true)),
                    'upcoming_30d' => $c->filter(fn ($r) => in_array($r['due_status'], ['due_today', 'upcoming_7d', 'upcoming_30d'], true)),
                    'pending_verification' => $c->where('due_status', 'pending_verification'),
                    'completed' => $c->where('is_fully_paid', true),
                    default => $c->where('due_status', $statusFilter),
                };
            })
            ->when($search !== '', function ($c) use ($search) {
                $q = mb_strtolower($search);
                return $c->filter(fn ($r) => str_contains(mb_strtolower((string) $r['student_name']), $q)
                    || str_contains(mb_strtolower((string) $r['student_email']), $q)
                    || str_contains(mb_strtolower((string) ($r['student_phone'] ?? '')), $q)
                    || str_contains(mb_strtolower((string) $r['course_title']), $q));
            })
            ->values();

        $currency = strtoupper(trim((string) Setting::getValue('payment_currency', 'INR')) ?: 'INR');
        $courses = Course::orderBy('title')->get(['id', 'title', 'duration', 'allow_installments']);

        $reminderStatusFilter = trim((string) $request->input('reminder_status', 'all'));
        $reminderLogs = \App\Models\InstallmentReminderLog::with([
            'user:id,name,email',
            'course:id,title',
            'invoice:id,invoice_number',
            'triggeredByAdmin:id,name',
        ])
            ->when($courseId, fn ($q) => $q->where('course_id', (int) $courseId))
            ->when($reminderStatusFilter !== 'all', fn ($q) => $q->where('delivery_status', $reminderStatusFilter))
            ->when($search !== '', function ($q) use ($search) {
                $like = \App\Support\SqlHelper::escapeLike($search);
                $q->where(function ($sub) use ($like) {
                    $sub->where('recipient_email', 'like', "%{$like}%")
                        ->orWhere('reminder_type', 'like', "%{$like}%")
                        ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$like}%"))
                        ->orWhereHas('course', fn ($c) => $c->where('title', 'like', "%{$like}%"));
                });
            })
            ->orderByDesc('id')
            ->limit(120)
            ->get()
            ->map(fn (\App\Models\InstallmentReminderLog $log) => [
                'id' => $log->id,
                'route_key' => $log->route_key,
                'student_name' => $log->user?->name ?? 'Student',
                'recipient_email' => $log->recipient_email,
                'course_title' => $log->course?->title ?? 'Course',
                'invoice_number' => $log->invoice?->invoice_number,
                'invoice_route_key' => $log->invoice?->route_key,
                'installment_number' => $log->installment_number,
                'reminder_type' => $log->reminder_type,
                'trigger_source' => $log->trigger_source,
                'triggered_by' => $log->triggeredByAdmin?->name,
                'status' => $log->delivery_status,
                'attempt_count' => (int) $log->attempt_count,
                'failure_reason' => $log->failure_reason,
                'scheduled_for' => $log->scheduled_for?->toDateString(),
                'sent_at' => $log->sent_at?->toIso8601String(),
                'created_at' => $log->created_at?->toIso8601String(),
            ])
            ->values();

        $reminderStats = [
            'queued' => \App\Models\InstallmentReminderLog::where('delivery_status', 'queued')->count(),
            'sent' => \App\Models\InstallmentReminderLog::where('delivery_status', 'sent')->count(),
            'failed' => \App\Models\InstallmentReminderLog::where('delivery_status', 'failed')->count(),
            'skipped' => \App\Models\InstallmentReminderLog::where('delivery_status', 'skipped')->count(),
        ];

        return Inertia::render('Admin/Lms/Installments', [
            'rows' => $filtered,
            'stats' => $stats,
            'courses' => $courses,
            'currency' => $currency,
            'reminderLogs' => $reminderLogs,
            'reminderStats' => $reminderStats,
            'reminderConfig' => app(\App\Services\InstallmentReminderService::class)->config(),
            'filters' => [
                'status' => $statusFilter,
                'course_id' => $courseId ? (string) $courseId : '',
                'search' => $search,
                'reminder_status' => $reminderStatusFilter,
            ],
        ]);
    }

    /**
     * Email a scheduled installment payment reminder directly to the student.
     */
    public function sendInstallmentReminder(
        Request $request,
        InstallmentPlanService $installmentService,
        StudentMailService $mailService
    ) {
        $validated = $request->validate([
            'student_id' => ['required', 'string'],
            'course_id' => ['required', 'string'],
            'custom_note' => ['nullable', 'string', 'max:600'],
        ]);

        $resolvedStudentId = User::resolveOpaqueId($validated['student_id']) ?: (is_numeric($validated['student_id']) ? (int) $validated['student_id'] : 0);
        $resolvedCourseId = Course::resolveOpaqueId($validated['course_id']) ?: (is_numeric($validated['course_id']) ? (int) $validated['course_id'] : 0);

        $student = User::where('is_admin', false)->findOrFail($resolvedStudentId);
        $course = Course::findOrFail($resolvedCourseId);

        $note = trim((string) ($validated['custom_note'] ?? '')) ?: null;
        $result = app(\App\Services\InstallmentReminderService::class)->sendManualReminder(
            $student->id,
            $course->id,
            null,
            $request->user()->id,
            $note
        );

        if (! $result['ok']) {
            return back()->with('error', $result['message']);
        }

        $currency = strtoupper(trim((string) Setting::getValue('payment_currency', 'INR')) ?: 'INR');
        $summary = $installmentService->studentCoursePaymentSummary($student->id, $course);

        AdminAuditService::log(
            'installment.reminder_sent',
            "Sent installment payment reminder to {$student->email} for {$course->title} (Balance: {$currency} " . number_format((float) $summary['remaining_balance'], 2) . ').',
            'user',
            $student->route_key,
            $student->name,
            [
                'course_id' => $course->id,
                'remaining_balance' => $summary['remaining_balance'],
                'next_installment' => $summary['next_installment']['number'] ?? null,
            ]
        );

        return back()->with('success', $result['message']);
    }

    /**
     * Retry an eligible failed installment reminder email delivery.
     */
    public function retryInstallmentReminder(Request $request, string $id)
    {
        $log = \App\Models\InstallmentReminderLog::findByRouteKeyOrFail($id);
        $result = app(\App\Services\InstallmentReminderService::class)->retryFailedLog($log);

        if (! $result['ok']) {
            return back()->with('error', $result['message']);
        }

        AdminAuditService::log(
            'installment.reminder_retried',
            "Retried failed reminder #{$log->id} to {$log->recipient_email}.",
            'reminder_log',
            $log->route_key,
            $log->recipient_email
        );

        return back()->with('success', $result['message']);
    }

    /**
     * Mark a single admin notification as read.
     */
    public function markNotificationRead(int $id)
    {
        app(\App\Services\AdminNotificationService::class)->markRead($id);

        return back();
    }

    /**
     * Mark all unread admin notifications as read.
     */
    public function markAllNotificationsRead()
    {
        app(\App\Services\AdminNotificationService::class)->markAllRead();

        return back();
    }

    /**
     * Comprehensive Multi-Module Admin Reports Center with Date & Course Filtering.
     */
    public function reports(Request $request, InstallmentPlanService $installmentService)
    {
        [$rangeKey, $startDate, $endDate] = $this->resolveDateWindow($request);
        $courseId = $request->filled('course_id')
            ? (Course::resolveOpaqueId((string) $request->input('course_id')) ?: $request->integer('course_id'))
            : null;
        $currency = strtoupper(trim((string) Setting::getValue('payment_currency', 'INR')) ?: 'INR');

        // 1. Revenue & Gateways Report
        $paidInPeriodQuery = Payment::where('status', 'paid')
            ->when($courseId, fn ($q) => $q->where('course_id', (int) $courseId))
            ->whereBetween(DB::raw('COALESCE(paid_at, created_at)'), [$startDate, $endDate]);

        $totalPaidAllTime = round((float) Payment::where('status', 'paid')
            ->when($courseId, fn ($q) => $q->where('course_id', (int) $courseId))
            ->sum('amount'), 2);
        $periodRevenue = round((float) (clone $paidInPeriodQuery)->sum('amount'), 2);
        $periodPaidCount = (int) (clone $paidInPeriodQuery)->count();
        $periodInstallmentRevenue = round((float) (clone $paidInPeriodQuery)->where('payment_plan', 'installment')->sum('amount'), 2);
        $periodFullRevenue = round((float) (clone $paidInPeriodQuery)->where('payment_plan', '!=', 'installment')->sum('amount'), 2);

        $gatewayBreakdown = Payment::where('status', 'paid')
            ->when($courseId, fn ($q) => $q->where('course_id', (int) $courseId))
            ->whereBetween(DB::raw('COALESCE(paid_at, created_at)'), [$startDate, $endDate])
            ->selectRaw('gateway, COUNT(*) as count, COALESCE(SUM(amount), 0) as total')
            ->groupBy('gateway')
            ->get()
            ->map(fn ($r) => [
                'gateway' => $r->gateway,
                'count' => (int) $r->count,
                'total' => round((float) $r->total, 2),
            ])
            ->values();

        // 2. Installment Receivables & Aging
        $receivables = collect($installmentService->collectInstallmentReceivables())
            ->when($courseId, fn ($c) => $c->where('course_id', (int) $courseId))
            ->values();

        $agingBuckets = [
            'overdue_past_grace' => [
                'label' => 'Overdue (Past Grace)',
                'count' => $receivables->where('due_status', 'overdue_past_grace')->count(),
                'amount' => round((float) $receivables->where('due_status', 'overdue_past_grace')->sum('next_amount_due'), 2),
            ],
            'overdue_in_grace' => [
                'label' => 'Overdue (In Grace Window)',
                'count' => $receivables->where('due_status', 'overdue_in_grace')->count(),
                'amount' => round((float) $receivables->where('due_status', 'overdue_in_grace')->sum('next_amount_due'), 2),
            ],
            'due_today' => [
                'label' => 'Due Today',
                'count' => $receivables->where('due_status', 'due_today')->count(),
                'amount' => round((float) $receivables->where('due_status', 'due_today')->sum('next_amount_due'), 2),
            ],
            'upcoming_7d' => [
                'label' => 'Due in 1–7 Days',
                'count' => $receivables->where('due_status', 'upcoming_7d')->count(),
                'amount' => round((float) $receivables->where('due_status', 'upcoming_7d')->sum('next_amount_due'), 2),
            ],
            'upcoming_30d' => [
                'label' => 'Due in 8–30 Days',
                'count' => $receivables->where('due_status', 'upcoming_30d')->count(),
                'amount' => round((float) $receivables->where('due_status', 'upcoming_30d')->sum('next_amount_due'), 2),
            ],
            'scheduled' => [
                'label' => 'Scheduled (31+ Days)',
                'count' => $receivables->where('due_status', 'scheduled')->count(),
                'amount' => round((float) $receivables->where('due_status', 'scheduled')->sum('next_amount_due'), 2),
            ],
        ];

        $receivableByCourse = $receivables->groupBy('course_id')->map(fn ($items) => round((float) $items->sum('remaining_balance'), 2));
        $periodRevenueByCourse = Payment::where('status', 'paid')
            ->whereBetween(DB::raw('COALESCE(paid_at, created_at)'), [$startDate, $endDate])
            ->selectRaw('course_id, COUNT(*) as tx_count, COALESCE(SUM(amount), 0) as total')
            ->groupBy('course_id')
            ->get()
            ->keyBy('course_id');

        // 3. LMS Course Performance & Cohort Completion Report
        $coursePerformance = Course::with('instructor:id,name')
            ->when($courseId, fn ($q) => $q->where('id', (int) $courseId))
            ->withCount([
                'enrollments',
                'enrollments as active_enrollments_count' => fn ($q) => $q->where('status', 'active'),
                'enrollments as completed_enrollments_count' => fn ($q) => $q->where('status', 'completed'),
                'lessons as published_lessons_count' => fn ($q) => $q->where('is_published', true),
                'learningMaterials',
                'assignments',
            ])
            ->withAvg('enrollments as avg_progress', 'progress_percent')
            ->orderByDesc('enrollments_count')
            ->orderBy('title')
            ->get()
            ->map(function (Course $c) use ($periodRevenueByCourse, $receivableByCourse) {
                $revRow = $periodRevenueByCourse->get($c->id);
                $enrollCount = (int) $c->enrollments_count;
                $completedCount = (int) $c->completed_enrollments_count;

                return [
                    'id' => $c->id,
                    'route_key' => $c->route_key,
                    'title' => $c->title,
                    'category' => $c->category,
                    'duration' => $c->duration,
                    'status' => $c->status,
                    'instructor_name' => $c->instructor?->name ?? $c->instructor_name,
                    'effective_price' => $c->effective_price,
                    'allow_installments' => (bool) $c->allow_installments,
                    'enrollments_count' => $enrollCount,
                    'active_count' => (int) $c->active_enrollments_count,
                    'completed_count' => $completedCount,
                    'completion_rate' => $enrollCount > 0 ? round(($completedCount / $enrollCount) * 100, 1) : 0.0,
                    'avg_progress' => round((float) ($c->avg_progress ?? 0), 1),
                    'lessons_count' => (int) $c->published_lessons_count,
                    'materials_count' => (int) $c->learning_materials_count,
                    'assignments_count' => (int) $c->assignments_count,
                    'period_revenue' => round((float) ($revRow?->total ?? 0), 2),
                    'period_tx_count' => (int) ($revRow?->tx_count ?? 0),
                    'receivable_balance' => (float) ($receivableByCourse->get($c->id) ?? 0.0),
                ];
            })
            ->values();

        // 4. Growth: Inquiries, Cart Funnel & Events
        $inquiriesPeriod = ContactInquiry::whereBetween('created_at', [$startDate, $endDate])->get(['id', 'status', 'subject']);
        $cartRows = CourseCartItem::when($courseId, fn ($q) => $q->where('course_id', (int) $courseId))->get(['id', 'status', 'amount']);
        $rsvpCounts = ContactInquiry::where('subject', 'like', '[Workshop RSVP]%')
            ->pluck('subject')
            ->countBy(fn ($sub) => trim(Str::after((string) $sub, '[Workshop RSVP]')))
            ->all();
        $siteName = Setting::siteName();

        $eventsBreakdown = Event::orderByDesc('event_date')
            ->take(10)
            ->get(['id', 'title', 'event_type', 'mode', 'status', 'event_date', 'capacity'])
            ->map(fn ($e) => [
                'route_key' => $e->route_key,
                'title' => str_ireplace('{site_name}', $siteName, (string) $e->title),
                'event_type' => $e->event_type,
                'mode' => $e->mode,
                'status' => $e->status,
                'event_date' => $e->event_date instanceof \DateTimeInterface ? $e->event_date->format('Y-m-d') : (string) $e->event_date,
                'capacity' => $e->capacity,
                'rsvps' => (int) ($rsvpCounts[$e->title] ?? 0),
            ])
            ->values();

        // 5. Security & Audit Report
        $attemptsQuery = LoginAttempt::whereBetween('created_at', [$startDate, $endDate]);
        $securityReport = [
            'totalAttempts' => (clone $attemptsQuery)->count(),
            'successLogins' => (clone $attemptsQuery)->where('status', 'success')->count(),
            'failedLogins' => (clone $attemptsQuery)->where('status', 'failed')->count(),
            'lockedLogins' => (clone $attemptsQuery)->where('status', 'locked')->count(),
            'botSuspected' => (clone $attemptsQuery)->where('is_bot_suspected', true)->count(),
            'blockedIpsCount' => BlockedIp::count(),
            'otpIssuedPeriod' => MobileOtpCode::whereBetween('created_at', [$startDate, $endDate])->count(),
            'otpConsumedPeriod' => MobileOtpCode::whereBetween('created_at', [$startDate, $endDate])->whereNotNull('consumed_at')->count(),
            'topAuditActions' => AdminAuditLog::whereBetween('created_at', [$startDate, $endDate])
                ->selectRaw('action, COUNT(*) as count')
                ->groupBy('action')
                ->orderByDesc('count')
                ->take(8)
                ->get()
                ->map(fn ($r) => ['action' => $r->action, 'count' => (int) $r->count])
                ->values(),
        ];

        $coursesList = Course::orderBy('title')->get(['id', 'title']);

        return Inertia::render('Admin/Reports', [
            'currency' => $currency,
            'courses' => $coursesList,
            'filters' => [
                'range' => $rangeKey,
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
                'course_id' => $courseId ? (string) $courseId : '',
            ],
            'revenueReport' => [
                'totalPaidAllTime' => $totalPaidAllTime,
                'periodRevenue' => $periodRevenue,
                'periodPaidCount' => $periodPaidCount,
                'periodInstallmentRevenue' => $periodInstallmentRevenue,
                'periodFullRevenue' => $periodFullRevenue,
                'pendingVerificationAmount' => round((float) Payment::where('status', 'pending_verification')->when($courseId, fn ($q) => $q->where('course_id', (int) $courseId))->sum('amount'), 2),
                'pendingVerificationCount' => Payment::where('status', 'pending_verification')->when($courseId, fn ($q) => $q->where('course_id', (int) $courseId))->count(),
                'totalReceivables' => round((float) $receivables->sum('remaining_balance'), 2),
                'gatewayBreakdown' => $gatewayBreakdown,
            ],
            'installmentsReport' => [
                'agingBuckets' => array_values($agingBuckets),
                'totalActivePlans' => $receivables->where('is_fully_paid', false)->count(),
                'totalSettledPlans' => $receivables->where('is_fully_paid', true)->count(),
                'totalReceivableBalance' => round((float) $receivables->sum('remaining_balance'), 2),
                'topDues' => $receivables->where('is_fully_paid', false)->take(12)->values(),
            ],
            'lmsReport' => [
                'totalStudents' => User::where('is_admin', false)->count(),
                'newStudentsPeriod' => User::where('is_admin', false)->whereBetween('created_at', [$startDate, $endDate])->count(),
                'totalEnrollments' => Enrollment::when($courseId, fn ($q) => $q->where('course_id', (int) $courseId))->count(),
                'lessonsCompletedPeriod' => LessonProgress::where('is_completed', true)->whereBetween('completed_at', [$startDate, $endDate])->count(),
                'submissionsPeriod' => AssignmentSubmission::whereBetween('created_at', [$startDate, $endDate])->count(),
                'ungradedSubmissions' => AssignmentSubmission::whereNull('graded_at')->count(),
                'projectsReviewPending' => StudentProject::where('status', 'submitted')->count(),
                'certificatesPeriod' => Certificate::whereBetween('issued_at', [$startDate, $endDate])->count(),
                'totalAssignments' => Assignment::when($courseId, fn ($q) => $q->where('course_id', (int) $courseId))->count(),
                'coursePerformance' => $coursePerformance,
            ],
            'growthReport' => [
                'inquiriesPeriodCount' => $inquiriesPeriod->count(),
                'inquiriesUnread' => ContactInquiry::where('status', 'unread')->count(),
                'inquiriesEnrolled' => ContactInquiry::where('status', 'enrolled')->count(),
                'cartInCart' => $cartRows->where('status', 'in_cart')->count(),
                'cartCheckoutStarted' => $cartRows->where('status', 'checkout_started')->count(),
                'cartAbandoned' => $cartRows->where('status', 'payment_abandoned')->count(),
                'cartConverted' => $cartRows->where('status', 'converted')->count(),
                'cartPipelineValue' => round((float) $cartRows->whereIn('status', CourseCartItem::INCOMPLETE_STATUSES)->sum('amount'), 2),
                'eventsBreakdown' => $eventsBreakdown,
            ],
            'securityReport' => $securityReport,
        ]);
    }

    /**
     * Formula-safe CSV export across key admin report datasets.
     */
    public function exportCsv(Request $request, InstallmentPlanService $installmentService): StreamedResponse
    {
        $validated = $request->validate([
            'dataset' => ['required', 'in:revenue,installments,courses,students,inquiries,security'],
        ]);
        $dataset = $validated['dataset'];
        [$rangeKey, $startDate, $endDate] = $this->resolveDateWindow($request);
        $courseId = $request->filled('course_id')
            ? (Course::resolveOpaqueId((string) $request->input('course_id')) ?: $request->integer('course_id'))
            : null;

        $filename = "code2work-{$dataset}-report-" . now()->format('Ymd-His') . '.csv';

        AdminAuditService::log(
            'report.exported',
            "Exported {$dataset} CSV report ({$startDate->toDateString()} to {$endDate->toDateString()}).",
            'report',
            $dataset,
            $filename
        );

        return response()->streamDownload(function () use ($dataset, $startDate, $endDate, $courseId, $installmentService) {
            $handle = fopen('php://output', 'w');
            // UTF-8 BOM for clean Excel compatibility
            fwrite($handle, "\xEF\xBB\xBF");

            $writeSafeRow = function (array $cells) use ($handle): void {
                $escaped = array_map(function ($cell) {
                    $str = (string) ($cell ?? '');
                    if ($str !== '' && preg_match('/^[=+\-@\t\r]/', $str)) {
                        return "'" . $str;
                    }
                    return $str;
                }, $cells);
                fputcsv($handle, $escaped);
            };

            if ($dataset === 'installments') {
                $writeSafeRow(['Student Name', 'Student Email', 'Phone', 'Course', 'Plan Status', 'Paid Installments', 'Total Installments', 'Paid Total', 'Remaining Balance', 'Next Amount Due', 'Next Due Date', 'Days Overdue', 'Classroom Unlocked']);
                $rows = collect($installmentService->collectInstallmentReceivables())
                    ->when($courseId, fn ($c) => $c->where('course_id', (int) $courseId));
                foreach ($rows as $r) {
                    $writeSafeRow([
                        $r['student_name'],
                        $r['student_email'],
                        $r['student_phone'] ?: '-',
                        $r['course_title'],
                        $r['due_status'],
                        $r['paid_installments_count'],
                        $r['total_installments_count'],
                        number_format((float) $r['paid_total'], 2, '.', ''),
                        number_format((float) $r['remaining_balance'], 2, '.', ''),
                        number_format((float) $r['next_amount_due'], 2, '.', ''),
                        $r['next_due_date'] ?: '-',
                        $r['days_overdue'],
                        $r['classroom_unlocked'] ? 'Yes' : 'Locked',
                    ]);
                }
            } elseif ($dataset === 'revenue') {
                $writeSafeRow(['Receipt Number', 'Student Name', 'Student Email', 'Course', 'Gateway', 'Plan', 'Installment #', 'Amount', 'Currency', 'Status', 'Paid At', 'Created At']);
                Payment::with(['user:id,name,email', 'course:id,title'])
                    ->when($courseId, fn ($q) => $q->where('course_id', (int) $courseId))
                    ->whereBetween('created_at', [$startDate, $endDate])
                    ->orderByDesc('created_at')
                    ->chunk(200, function ($payments) use ($writeSafeRow) {
                        foreach ($payments as $p) {
                            $writeSafeRow([
                                $p->receipt_number,
                                $p->user?->name ?? '-',
                                $p->user?->email ?? '-',
                                $p->course?->title ?? '-',
                                $p->gateway,
                                $p->payment_plan ?: 'full',
                                $p->installment_number ? "{$p->installment_number}/{$p->total_installments}" : 'Full',
                                number_format((float) $p->amount, 2, '.', ''),
                                $p->currency,
                                $p->status,
                                $p->paid_at?->toDateTimeString() ?? '-',
                                $p->created_at?->toDateTimeString() ?? '-',
                            ]);
                        }
                    });
            } elseif ($dataset === 'courses') {
                $writeSafeRow(['Course Title', 'Category', 'Duration', 'Status', 'Effective Price', 'Installments Allowed', 'Total Enrollments', 'Completed', 'Avg Progress %']);
                Course::when($courseId, fn ($q) => $q->where('id', (int) $courseId))
                    ->withCount([
                        'enrollments',
                        'enrollments as completed_enrollments_count' => fn ($q) => $q->where('status', 'completed'),
                    ])
                    ->withAvg('enrollments as avg_progress', 'progress_percent')
                    ->orderBy('title')
                    ->chunk(100, function ($courses) use ($writeSafeRow) {
                        foreach ($courses as $c) {
                            $writeSafeRow([
                                $c->title,
                                $c->category,
                                $c->duration,
                                $c->status,
                                number_format((float) $c->effective_price, 2, '.', ''),
                                $c->allow_installments ? 'Yes' : 'No',
                                $c->enrollments_count,
                                $c->completed_enrollments_count,
                                round((float) ($c->avg_progress ?? 0), 1),
                            ]);
                        }
                    });
            } elseif ($dataset === 'students') {
                $writeSafeRow(['Student Name', 'Email', 'Phone', 'Cohort', 'Email Verified', 'Enrollments', 'Certificates', 'Joined At']);
                User::where('is_admin', false)
                    ->withCount(['enrollments', 'certificates'])
                    ->orderByDesc('created_at')
                    ->chunk(200, function ($students) use ($writeSafeRow) {
                        foreach ($students as $s) {
                            $writeSafeRow([
                                $s->name,
                                $s->email,
                                $s->phone ?: '-',
                                $s->cohort ?: '-',
                                $s->email_verified_at ? 'Yes' : 'No',
                                $s->enrollments_count,
                                $s->certificates_count,
                                $s->created_at?->toDateTimeString() ?? '-',
                            ]);
                        }
                    });
            } elseif ($dataset === 'inquiries') {
                $writeSafeRow(['Name', 'Email', 'Phone', 'Subject', 'Status', 'Submitted At']);
                ContactInquiry::whereBetween('created_at', [$startDate, $endDate])
                    ->orderByDesc('created_at')
                    ->chunk(200, function ($inquiries) use ($writeSafeRow) {
                        foreach ($inquiries as $inq) {
                            $writeSafeRow([
                                $inq->name,
                                $inq->email,
                                $inq->phone ?: '-',
                                $inq->subject ?: '-',
                                $inq->status,
                                $inq->created_at?->toDateTimeString() ?? '-',
                            ]);
                        }
                    });
            } elseif ($dataset === 'security') {
                $writeSafeRow(['Email', 'IP Address', 'Status', 'Bot Suspected', 'Failure Reason', 'Location', 'Attempted At']);
                LoginAttempt::whereBetween('created_at', [$startDate, $endDate])
                    ->orderByDesc('created_at')
                    ->chunk(200, function ($attempts) use ($writeSafeRow) {
                        foreach ($attempts as $a) {
                            $writeSafeRow([
                                $a->email ?: '-',
                                $a->ip_address,
                                $a->status,
                                $a->is_bot_suspected ? 'Yes' : 'No',
                                $a->failure_reason ?: '-',
                                trim(implode(', ', array_filter([$a->city, $a->country]))) ?: 'Unknown',
                                $a->created_at?->toDateTimeString() ?? '-',
                            ]);
                        }
                    });
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * Resolve safe bounded date window identically to AdminController.
     *
     * @return array{0: string, 1: Carbon, 2: Carbon}
     */
    private function resolveDateWindow(Request $request): array
    {
        $range = (string) $request->input('range', '30d');
        $end = now()->endOfDay();

        if ($range === 'custom' && $request->filled('start_date') && $request->filled('end_date')) {
            try {
                $start = Carbon::parse($request->input('start_date'))->startOfDay();
                $end = Carbon::parse($request->input('end_date'))->endOfDay();
                if ($start->gt($end)) {
                    [$start, $end] = [$end->copy()->startOfDay(), $start->copy()->endOfDay()];
                }
                return ['custom', $start, $end];
            } catch (\Throwable $e) {
                $range = '30d';
            }
        }

        $start = match ($range) {
            'today' => now()->startOfDay(),
            '7d' => now()->subDays(6)->startOfDay(),
            '90d' => now()->subDays(89)->startOfDay(),
            'year' => now()->startOfYear(),
            default => now()->subDays(29)->startOfDay(),
        };

        $resolvedKey = in_array($range, ['today', '7d', '30d', '90d', 'year'], true) ? $range : '30d';

        return [$resolvedKey, $start, $end];
    }
}
