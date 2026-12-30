<?php

namespace App\Http\Controllers;

use App\Models\AdminAuditLog;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\BlockedIp;
use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\Certificate;
use App\Models\CertificateTemplate;
use App\Models\ContactInquiry;
use App\Models\Course;
use App\Models\CourseCartItem;
use App\Models\CourseCategory;
use App\Models\CourseLesson;
use App\Models\Enrollment;
use App\Models\Event;
use App\Models\Instructor;
use App\Models\LearningMaterial;
use App\Models\LessonProgress;
use App\Models\LoginAttempt;
use App\Models\MaterialProgress;
use App\Models\Menu;
use App\Models\MobileOtpCode;
use App\Models\NewsletterSubscriber;
use App\Models\Page;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\StudentProject;
use App\Models\User;
use App\Services\AdminAuditService;
use App\Services\InstallmentPlanService;
use App\Support\LegalPages;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AdminController extends Controller
{
    public const DASHBOARD_DEFAULT_CONFIG = [
        'dashboard_show_kpis' => '1',
        'dashboard_show_action_queue' => '1',
        'dashboard_show_charts' => '1',
        'dashboard_show_security_tracker' => '1',
        'dashboard_show_live_trackers' => '1',
        'dashboard_show_courses_events' => '1',
        'dashboard_show_activity_feeds' => '1',
        'dashboard_auto_refresh_seconds' => '0',
        'dashboard_default_range' => '30d',
    ];

    public function dashboard(Request $request)
    {
        $dashboardConfig = $this->resolveDashboardConfig();
        if (! $request->filled('range')) {
            $request->merge(['range' => $dashboardConfig['dashboard_default_range']]);
        }

        [$rangeKey, $startDate, $endDate, $prevStart, $prevEnd] = $this->resolveDateWindow($request);
        $today = now()->toDateString();

        // Students
        $totalStudents = User::where('is_admin', false)->count();
        $activeStudents = (int) Enrollment::where('status', 'active')
            ->whereHas('user', fn ($q) => $q->where('is_admin', false))
            ->distinct('user_id')
            ->count('user_id');
        $inactiveStudents = max(0, $totalStudents - $activeStudents);
        $newStudentsPeriod = User::where('is_admin', false)
            ->whereBetween('created_at', [$startDate, $endDate])
            ->count();
        $newStudentsPrev = User::where('is_admin', false)
            ->whereBetween('created_at', [$prevStart, $prevEnd])
            ->count();

        // Courses
        $totalCourses = Course::count();
        $publishedCourses = Course::where('status', 'published')->count();
        $draftCourses = Course::where('status', '!=', 'published')->count();
        $totalInstructors = Instructor::count();
        $pendingSubmissions = AssignmentSubmission::whereNull('graded_at')->count();

        // Enrollments & Certificates
        $totalEnrollments = Enrollment::count();
        $activeEnrollments = Enrollment::where('status', 'active')->count();
        $completedCoursesCount = Enrollment::where('status', 'completed')->count();
        $newEnrollmentsPeriod = Enrollment::whereBetween('created_at', [$startDate, $endDate])->count();
        $newEnrollmentsPrev = Enrollment::whereBetween('created_at', [$prevStart, $prevEnd])->count();
        $avgCompletion = round((float) (Enrollment::avg('progress_percent') ?? 0), 1);

        $issuedCertificates = Certificate::count();
        $issuedCertKeys = Certificate::select('user_id', 'course_id')
            ->get()
            ->mapWithKeys(fn ($c) => [$c->user_id . '-' . $c->course_id => true]);
        $pendingCertificates = Enrollment::where('status', 'completed')
            ->get(['user_id', 'course_id'])
            ->filter(fn ($e) => ! isset($issuedCertKeys[$e->user_id . '-' . $e->course_id]))
            ->count();

        // Revenue & Payments
        $paymentCurrency = Setting::getValue('payment_currency', 'INR');
        $totalRevenue = round((float) Payment::where('status', 'paid')->sum('amount'), 2);
        $periodRevenue = round((float) Payment::where('status', 'paid')
            ->whereBetween(DB::raw('COALESCE(paid_at, created_at)'), [$startDate, $endDate])
            ->sum('amount'), 2);
        $prevPeriodRevenue = round((float) Payment::where('status', 'paid')
            ->whereBetween(DB::raw('COALESCE(paid_at, created_at)'), [$prevStart, $prevEnd])
            ->sum('amount'), 2);
        $successfulPayments = Payment::where('status', 'paid')->count();
        $pendingPayments = Payment::whereIn('status', ['pending_verification', 'created'])->count();

        // Inquiries, Events & Content
        $totalInquiries = ContactInquiry::count();
        $pendingInquiries = ContactInquiry::where('status', 'unread')->count();
        $newInquiriesPeriod = ContactInquiry::whereBetween('created_at', [$startDate, $endDate])->count();
        $newInquiriesPrev = ContactInquiry::whereBetween('created_at', [$prevStart, $prevEnd])->count();

        $upcomingEventsCount = Event::where('status', 'published')->where('event_date', '>=', $today)->count();
        $totalEventsCount = Event::count();
        $workshopRsvpTotal = ContactInquiry::where('subject', 'like', '[Workshop RSVP]%')->count();
        $abandonedCartCount = CourseCartItem::where('status', 'in_cart')->count();

        $receivables = collect(app(InstallmentPlanService::class)->collectInstallmentReceivables());
        $installmentsDueCount = $receivables->filter(fn ($r) => $r['is_overdue'] || in_array($r['due_status'], ['due_today', 'upcoming_7d'], true))->count();
        $installmentsReceivable = round((float) $receivables->sum('remaining_balance'), 2);

        $stats = [
            'totalStudents' => $totalStudents,
            'activeStudents' => $activeStudents,
            'inactiveStudents' => $inactiveStudents,
            'newStudentsPeriod' => $newStudentsPeriod,
            'studentsTrend' => $this->trendPercent($newStudentsPeriod, $newStudentsPrev),

            'totalCourses' => $totalCourses,
            'publishedCourses' => $publishedCourses,
            'draftCourses' => $draftCourses,
            'totalInstructors' => $totalInstructors,
            'pendingSubmissions' => $pendingSubmissions,

            'totalEnrollments' => $totalEnrollments,
            'activeEnrollments' => $activeEnrollments,
            'completedCourses' => $completedCoursesCount,
            'newEnrollmentsPeriod' => $newEnrollmentsPeriod,
            'enrollmentsTrend' => $this->trendPercent($newEnrollmentsPeriod, $newEnrollmentsPrev),
            'avgCompletion' => $avgCompletion,

            'issuedCertificates' => $issuedCertificates,
            'pendingCertificates' => $pendingCertificates,

            'paymentCurrency' => $paymentCurrency,
            'totalRevenue' => $totalRevenue,
            'periodRevenue' => $periodRevenue,
            'revenueTrend' => $this->trendPercent($periodRevenue, $prevPeriodRevenue),
            'successfulPayments' => $successfulPayments,
            'pendingPayments' => $pendingPayments,
            'abandonedCartCount' => $abandonedCartCount,

            'totalInquiries' => $totalInquiries,
            'pendingInquiries' => $pendingInquiries,
            'newInquiriesPeriod' => $newInquiriesPeriod,
            'inquiriesTrend' => $this->trendPercent($newInquiriesPeriod, $newInquiriesPrev),

            'upcomingEvents' => $upcomingEventsCount,
            'totalEvents' => $totalEventsCount,
            'workshopRsvpTotal' => $workshopRsvpTotal,

            'pagesCount' => Page::whereNull('deleted_at')->where('status', 'published')->count(),
            'postsCount' => BlogPost::where('status', 'published')->count(),
            'failedLogins' => LoginAttempt::whereIn('status', ['failed', 'locked'])
                ->whereBetween('created_at', [$startDate, $endDate])
                ->count(),
            'blockedIpsCount' => BlockedIp::count(),
            'installmentsDueCount' => $installmentsDueCount,
            'installmentsReceivable' => $installmentsReceivable,
        ];

        // Time-series trend buckets (daily for <= 92 days, monthly beyond)
        $timeSeries = $this->buildTimeSeries($startDate, $endDate);

        // Payment Status Distribution (real DB aggregate)
        $paymentDistribution = Payment::selectRaw('status, COUNT(*) as count, COALESCE(SUM(amount), 0) as total_amount')
            ->groupBy('status')
            ->get()
            ->map(fn ($row) => [
                'status' => $row->status,
                'count' => (int) $row->count,
                'amount' => round((float) $row->total_amount, 2),
            ])
            ->values();

        // Course Popularity & Completion Rates
        $coursePopularity = Course::withCount([
            'enrollments',
            'enrollments as completed_enrollments_count' => fn ($q) => $q->where('status', 'completed'),
        ])
            ->withAvg('enrollments as avg_progress', 'progress_percent')
            ->orderByDesc('enrollments_count')
            ->orderBy('title')
            ->take(6)
            ->get(['id', 'title', 'category', 'status'])
            ->map(fn ($c) => [
                'route_key' => $c->route_key,
                'title' => $c->title,
                'category' => $c->category ?: 'General',
                'status' => $c->status,
                'enrollments' => (int) $c->enrollments_count,
                'completed' => (int) $c->completed_enrollments_count,
                'avg_progress' => round((float) ($c->avg_progress ?? 0), 1),
            ])
            ->values();

        // Event Registration Stats
        $rsvpCounts = ContactInquiry::where('subject', 'like', '[Workshop RSVP]%')
            ->pluck('subject')
            ->countBy(fn ($sub) => trim(Str::after((string) $sub, '[Workshop RSVP]')))
            ->all();

        $siteName = Setting::siteName();
        $upcomingEventsList = Event::where('status', 'published')
            ->where('event_date', '>=', $today)
            ->orderBy('event_date')
            ->take(5)
            ->get(['id', 'title', 'event_type', 'mode', 'event_date', 'event_time', 'capacity', 'is_featured'])
            ->map(fn ($e) => [
                'route_key' => $e->route_key,
                'title' => str_ireplace('{site_name}', $siteName, (string) $e->title),
                'event_type' => $e->event_type,
                'mode' => $e->mode,
                'event_date' => $e->event_date instanceof \DateTimeInterface ? $e->event_date->format('Y-m-d') : (string) $e->event_date,
                'event_time' => $e->event_time,
                'capacity' => $e->capacity,
                'rsvps' => (int) ($rsvpCounts[$e->title] ?? 0),
                'is_featured' => (bool) $e->is_featured,
                'link' => '/admin/events/' . $e->route_key . '/edit',
            ])
            ->values();

        // Recent Activity Feeds (all with safe route_key links)
        $recentStudents = User::where('is_admin', false)
            ->orderByDesc('created_at')
            ->take(6)
            ->get(['id', 'name', 'email', 'cohort', 'created_at', 'email_verified_at'])
            ->map(fn ($u) => [
                'route_key' => $u->route_key,
                'name' => $u->name,
                'email' => $u->email,
                'cohort' => $u->cohort ?: 'Unassigned',
                'verified' => $u->email_verified_at !== null,
                'time' => $u->created_at,
                'link' => '/admin/lms/students/' . $u->route_key,
            ])
            ->values();

        $recentEnrollments = Enrollment::with(['user:id,name,email', 'course:id,title'])
            ->orderByDesc('created_at')
            ->take(6)
            ->get()
            ->map(fn ($en) => [
                'route_key' => $en->route_key,
                'student_name' => $en->user?->name ?? 'Student',
                'student_link' => $en->user ? '/admin/lms/students/' . $en->user->route_key : '/admin/lms/students',
                'course_title' => $en->course?->title ?? 'Course',
                'progress_percent' => (int) $en->progress_percent,
                'status' => $en->status,
                'time' => $en->created_at,
            ])
            ->values();

        $recentPayments = Payment::with(['user:id,name,email', 'course:id,title'])
            ->orderByDesc('created_at')
            ->take(6)
            ->get()
            ->map(fn ($p) => [
                'route_key' => $p->route_key,
                'receipt_number' => $p->receipt_number,
                'student_name' => $p->user?->name ?? 'Student',
                'course_title' => $p->course?->title ?? 'Course',
                'amount' => (float) $p->amount,
                'currency' => $p->currency,
                'gateway' => $p->gateway,
                'status' => $p->status,
                'time' => $p->paid_at ?? $p->created_at,
                'link' => '/admin/lms/payments',
            ])
            ->values();

        $recentInquiries = ContactInquiry::orderByDesc('created_at')
            ->take(6)
            ->get(['id', 'name', 'email', 'subject', 'status', 'created_at'])
            ->map(fn ($i) => [
                'route_key' => $i->route_key,
                'name' => $i->name,
                'email' => $i->email,
                'subject' => $i->subject,
                'status' => $i->status,
                'time' => $i->created_at,
                'link' => '/admin/inquiries',
            ])
            ->values();

        $recentAdminLogs = AdminAuditLog::orderByDesc('created_at')
            ->take(8)
            ->get(['id', 'action', 'admin_name', 'summary', 'ip_address', 'created_at'])
            ->map(fn ($log) => [
                'id' => $log->id,
                'action' => $log->action,
                'admin_name' => $log->admin_name ?: 'System',
                'summary' => $log->summary,
                'ip_address' => $log->ip_address,
                'time' => $log->created_at,
            ])
            ->values();

        // Cross-Module Live Trackers
        $mediaDir = public_path('uploads/media');
        $mediaFilesCount = File::isDirectory($mediaDir) ? count(File::files($mediaDir)) : 0;

        $materialTopicsCount = count(Setting::materialTopics());
        $legalSummary = LegalPages::adminSummary();
        $legalEnabledCount = collect($legalSummary)->where('enabled', true)->count();

        $moduleTrackers = [
            'lms' => [
                'categoriesCount' => CourseCategory::count(),
                'lessonsCount' => CourseLesson::count(),
                'publishedLessonsCount' => CourseLesson::where('is_published', true)->count(),
                'materialsCount' => LearningMaterial::count(),
                'materialTopicsCount' => $materialTopicsCount,
                'instructorsTotal' => $totalInstructors,
                'instructorsActive' => Instructor::where('is_active', true)->count(),
                'assignmentsCount' => Assignment::count(),
                'pendingSubmissionsCount' => $pendingSubmissions,
                'projectsTotal' => StudentProject::count(),
                'projectsReviewPending' => StudentProject::where('status', 'submitted')->count(),
                'certTemplatesCount' => CertificateTemplate::count(),
                'activeCertTemplatesCount' => CertificateTemplate::where('is_active', true)->count(),
            ],
            'learning' => [
                'lessonsCompletedPeriod' => LessonProgress::where('is_completed', true)
                    ->whereBetween('completed_at', [$startDate, $endDate])
                    ->count(),
                'materialsCompletedPeriod' => MaterialProgress::where('is_completed', true)
                    ->whereBetween('completed_at', [$startDate, $endDate])
                    ->count(),
                'submissionsInPeriod' => AssignmentSubmission::whereBetween('created_at', [$startDate, $endDate])->count(),
                'certificatesPeriod' => Certificate::whereBetween('issued_at', [$startDate, $endDate])->count(),
            ],
            'carts' => [
                'inCartCount' => CourseCartItem::where('status', 'in_cart')->count(),
                'checkoutStartedCount' => CourseCartItem::where('status', 'checkout_started')->count(),
                'paymentAbandonedCount' => CourseCartItem::where('status', 'payment_abandoned')->count(),
                'convertedCount' => CourseCartItem::where('status', 'converted')->count(),
                'unrecoveredValue' => round((float) CourseCartItem::whereIn('status', CourseCartItem::INCOMPLETE_STATUSES)->sum('amount'), 2),
            ],
            'cmsAndMarketing' => [
                'pagesPublished' => Page::whereNull('deleted_at')->where('status', 'published')->count(),
                'pagesDraft' => Page::whereNull('deleted_at')->where('status', 'draft')->count(),
                'pagesTrashed' => Page::onlyTrashed()->count(),
                'blogPublished' => BlogPost::where('status', 'published')->count(),
                'blogDraft' => BlogPost::where('status', '!=', 'published')->count(),
                'blogCategoriesCount' => BlogCategory::count(),
                'newsletterSubscribers' => NewsletterSubscriber::count(),
                'mediaFilesCount' => $mediaFilesCount,
                'menusCount' => Menu::count(),
                'legalEnabledCount' => $legalEnabledCount,
                'legalTotalCount' => count($legalSummary),
                'sitemapExists' => file_exists(storage_path('app/sitemap.xml')),
                'sitemapUpdatedAt' => file_exists(storage_path('app/sitemap.xml')) ? date('Y-m-d H:i', (int) filemtime(storage_path('app/sitemap.xml'))) : null,
            ],
            'inquiriesAndEvents' => [
                'unreadInquiries' => $pendingInquiries,
                'enrolledInquiries' => ContactInquiry::where('status', 'enrolled')->count(),
                'upcomingEvents' => $upcomingEventsCount,
                'draftEvents' => Event::where('status', '!=', 'published')->count(),
                'rsvpCount' => $workshopRsvpTotal,
            ],
        ];

        $instructorRoster = Instructor::withCount('courses')
            ->orderByDesc('is_active')
            ->orderByDesc('courses_count')
            ->orderBy('name')
            ->take(5)
            ->get(['id', 'name', 'title', 'company', 'is_active'])
            ->map(fn ($inst) => [
                'route_key' => $inst->route_key,
                'name' => $inst->name,
                'title' => $inst->title,
                'company' => $inst->company,
                'courses_count' => (int) $inst->courses_count,
                'is_active' => (bool) $inst->is_active,
                'link' => '/admin/lms/instructors/' . $inst->route_key . '/edit',
            ])
            ->values();

        // Live Security, OTP & Infrastructure Posture Tracker
        $allSettings = Setting::allCached();
        $customSlug = trim((string) ($allSettings['custom_admin_slug'] ?? ''), "/ \t\n\r\0\x0B");
        $razorpayToggle = ($allSettings['razorpay_enabled'] ?? '0') === '1';
        $razorpayConfigured = trim((string) ($allSettings['razorpay_key_id'] ?? '')) !== ''
            && trim((string) ($allSettings['razorpay_key_secret'] ?? '')) !== '';

        $securityMonitor = [
            'attemptsInPeriod' => LoginAttempt::whereBetween('created_at', [$startDate, $endDate])->count(),
            'successLoginsPeriod' => LoginAttempt::where('status', 'success')->whereBetween('created_at', [$startDate, $endDate])->count(),
            'failedLoginsPeriod' => LoginAttempt::whereIn('status', ['failed', 'locked'])->whereBetween('created_at', [$startDate, $endDate])->count(),
            'lockedLoginsPeriod' => LoginAttempt::where('status', 'locked')->whereBetween('created_at', [$startDate, $endDate])->count(),
            'botAttemptsPeriod' => LoginAttempt::where('is_bot_suspected', true)->whereBetween('created_at', [$startDate, $endDate])->count(),
            'blockedIpsCount' => BlockedIp::count(),
            'activeOtpCount' => MobileOtpCode::whereNull('consumed_at')->where('expires_at', '>', now())->count(),
            'otpRequestsPeriod' => MobileOtpCode::whereBetween('created_at', [$startDate, $endDate])->count(),
            'unverifiedStudentsCount' => User::where('is_admin', false)->whereNull('email_verified_at')->count(),
            'adminAccountsCount' => User::where('is_admin', true)->count(),
            'recentThreatAttempts' => LoginAttempt::where(function ($q) {
                $q->whereIn('status', ['failed', 'locked'])->orWhere('is_bot_suspected', true);
            })
                ->orderByDesc('created_at')
                ->take(8)
                ->get(['id', 'email', 'ip_address', 'city', 'country', 'status', 'failure_reason', 'is_bot_suspected', 'created_at'])
                ->map(fn ($attempt) => [
                    'id' => $attempt->id,
                    'email' => $attempt->email,
                    'ip_address' => $attempt->ip_address,
                    'location' => trim(implode(', ', array_filter([$attempt->city, $attempt->country]))) ?: 'Unknown',
                    'status' => $attempt->status,
                    'failure_reason' => $attempt->failure_reason ?: ($attempt->is_bot_suspected ? 'Bot honeypot detected' : 'Authentication failed'),
                    'is_bot_suspected' => (bool) $attempt->is_bot_suspected,
                    'time' => $attempt->created_at,
                ])
                ->values(),
            'posture' => [
                'maintenance_mode' => ($allSettings['maintenance_mode'] ?? '0') === '1',
                'custom_admin_slug' => $customSlug !== '' && $customSlug !== 'admin',
                'admin_login_key' => trim((string) ($allSettings['admin_login_key'] ?? '')) !== '',
                'honeypot_enabled' => ($allSettings['enable_honeypot_bot_trap'] ?? '1') !== '0',
                'email_verification_required' => ($allSettings['require_email_verification'] ?? '0') === '1',
                'mobile_otp_enabled' => ($allSettings['enable_mobile_otp_login'] ?? '0') === '1',
                'email_otp_enabled' => ($allSettings['enable_email_otp_login'] ?? '0') === '1',
                'razorpay_status' => ($razorpayToggle && $razorpayConfigured) ? (($allSettings['razorpay_mode'] ?? 'test') === 'live' ? 'live' : 'test') : 'disabled',
                'offline_payment_enabled' => ($allSettings['offline_payment_enabled'] ?? '1') !== '0',
                'smtp_configured' => trim((string) ($allSettings['smtp_host'] ?? '')) !== '',
                'storage_linked' => Setting::isStorageLinked(),
                'app_debug' => (bool) config('app.debug', false),
            ],
        ];

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'dashboardConfig' => $dashboardConfig,
            'moduleTrackers' => $moduleTrackers,
            'securityMonitor' => $securityMonitor,
            'filters' => [
                'range' => $rangeKey,
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
            ],
            'analytics' => [
                'timeSeries' => $timeSeries,
                'paymentDistribution' => $paymentDistribution,
                'coursePopularity' => $coursePopularity,
            ],
            'recentStudents' => $recentStudents,
            'recentEnrollments' => $recentEnrollments,
            'recentPayments' => $recentPayments,
            'recentInquiries' => $recentInquiries,
            'upcomingEventsList' => $upcomingEventsList,
            'recentAdminLogs' => $recentAdminLogs,
            'instructorRoster' => $instructorRoster,
        ]);
    }

    /**
     * Save Admin Dashboard visibility & live auto-refresh preferences directly from Dashboard or Settings.
     */
    public function updatePreferences(Request $request)
    {
        $validated = $request->validate([
            'dashboard_show_kpis' => 'required|in:0,1',
            'dashboard_show_action_queue' => 'required|in:0,1',
            'dashboard_show_charts' => 'required|in:0,1',
            'dashboard_show_security_tracker' => 'required|in:0,1',
            'dashboard_show_live_trackers' => 'required|in:0,1',
            'dashboard_show_courses_events' => 'required|in:0,1',
            'dashboard_show_activity_feeds' => 'required|in:0,1',
            'dashboard_auto_refresh_seconds' => 'required|in:0,15,30,60',
            'dashboard_default_range' => 'required|in:today,7d,30d,90d,year',
        ]);

        foreach ($validated as $key => $value) {
            Setting::setValue($key, (string) $value);
        }

        AdminAuditService::log(
            'dashboard.preferences_updated',
            'Updated Admin Dashboard widget visibility and live tracker preferences.',
            'setting',
            null,
            'Admin Dashboard Preferences',
            $validated
        );

        return back()->with('success', 'Dashboard layout and live tracker preferences saved.');
    }

    /**
     * @return array<string, string>
     */
    private function resolveDashboardConfig(): array
    {
        $stored = Setting::allCached();
        $resolved = [];
        foreach (self::DASHBOARD_DEFAULT_CONFIG as $key => $default) {
            $val = isset($stored[$key]) ? trim((string) $stored[$key]) : '';
            $resolved[$key] = $val !== '' ? $val : $default;
        }

        return $resolved;
    }

    /**
     * Resolve and validate dashboard date window & comparison period.
     *
     * @return array{0: string, 1: Carbon, 2: Carbon, 3: Carbon, 4: Carbon}
     */
    private function resolveDateWindow(Request $request): array
    {
        $range = trim((string) $request->input('range', '30d'));
        $now = now()->endOfDay();

        if ($range === 'custom') {
            try {
                $rawStart = $request->input('start_date');
                $rawEnd = $request->input('end_date');
                if ($rawStart && $rawEnd) {
                    $start = Carbon::parse($rawStart)->startOfDay();
                    $end = Carbon::parse($rawEnd)->endOfDay();
                    if ($start->gt($end)) {
                        [$start, $end] = [$end->copy()->startOfDay(), $start->copy()->endOfDay()];
                    }
                    $days = max(1, (int) $start->diffInDays($end) + 1);
                    if ($days > 366) {
                        $start = $end->copy()->subDays(365)->startOfDay();
                        $days = 366;
                    }
                    $prevEnd = $start->copy()->subSecond();
                    $prevStart = $prevEnd->copy()->subDays($days - 1)->startOfDay();

                    return ['custom', $start, $end, $prevStart, $prevEnd];
                }
            } catch (\Throwable) {
                // Fall back to 30d cleanly on malformed dates
            }
            $range = '30d';
        }

        return match ($range) {
            'today' => [
                'today',
                now()->startOfDay(),
                $now,
                now()->subDay()->startOfDay(),
                now()->subDay()->endOfDay(),
            ],
            '7d' => [
                '7d',
                now()->subDays(6)->startOfDay(),
                $now,
                now()->subDays(13)->startOfDay(),
                now()->subDays(7)->endOfDay(),
            ],
            '90d' => [
                '90d',
                now()->subDays(89)->startOfDay(),
                $now,
                now()->subDays(179)->startOfDay(),
                now()->subDays(90)->endOfDay(),
            ],
            'year' => [
                'year',
                now()->startOfYear(),
                $now,
                now()->subYear()->startOfYear(),
                now()->subYear()->endOfDay(),
            ],
            default => [
                '30d',
                now()->subDays(29)->startOfDay(),
                $now,
                now()->subDays(59)->startOfDay(),
                now()->subDays(30)->endOfDay(),
            ],
        };
    }

    private function trendPercent(float|int $current, float|int $previous): ?float
    {
        if ((float) $previous <= 0.0) {
            return (float) $current > 0.0 ? 100.0 : 0.0;
        }

        return round((($current - $previous) / $previous) * 100, 1);
    }

    /**
     * Build database-agnostic daily/monthly time series using bounded range queries.
     */
    private function buildTimeSeries(Carbon $startDate, Carbon $endDate): array
    {
        $totalDays = max(1, (int) $startDate->diffInDays($endDate) + 1);
        $useMonthly = $totalDays > 95;
        $bucketFormat = $useMonthly ? 'Y-m' : 'Y-m-d';
        $labelFormat = $useMonthly ? 'M Y' : ($totalDays > 35 ? 'M j' : 'M j');

        $buckets = [];
        $period = CarbonPeriod::create(
            $useMonthly ? $startDate->copy()->startOfMonth() : $startDate->copy()->startOfDay(),
            $useMonthly ? '1 month' : '1 day',
            $useMonthly ? $endDate->copy()->startOfMonth() : $endDate->copy()->startOfDay()
        );

        foreach ($period as $dt) {
            $key = $dt->format($bucketFormat);
            $buckets[$key] = [
                'key' => $key,
                'label' => $dt->format($labelFormat),
                'registrations' => 0,
                'enrollments' => 0,
                'inquiries' => 0,
                'failed_logins' => 0,
                'revenue' => 0.0,
            ];
        }

        User::where('is_admin', false)
            ->whereBetween('created_at', [$startDate, $endDate])
            ->get(['created_at'])
            ->each(function ($row) use (&$buckets, $bucketFormat) {
                $k = $row->created_at?->format($bucketFormat);
                if ($k && isset($buckets[$k])) {
                    $buckets[$k]['registrations']++;
                }
            });

        Enrollment::whereBetween('created_at', [$startDate, $endDate])
            ->get(['created_at'])
            ->each(function ($row) use (&$buckets, $bucketFormat) {
                $k = $row->created_at?->format($bucketFormat);
                if ($k && isset($buckets[$k])) {
                    $buckets[$k]['enrollments']++;
                }
            });

        ContactInquiry::whereBetween('created_at', [$startDate, $endDate])
            ->get(['created_at'])
            ->each(function ($row) use (&$buckets, $bucketFormat) {
                $k = $row->created_at?->format($bucketFormat);
                if ($k && isset($buckets[$k])) {
                    $buckets[$k]['inquiries']++;
                }
            });

        LoginAttempt::whereIn('status', ['failed', 'locked'])
            ->whereBetween('created_at', [$startDate, $endDate])
            ->get(['created_at'])
            ->each(function ($row) use (&$buckets, $bucketFormat) {
                $k = $row->created_at?->format($bucketFormat);
                if ($k && isset($buckets[$k])) {
                    $buckets[$k]['failed_logins']++;
                }
            });

        Payment::where('status', 'paid')
            ->whereBetween(DB::raw('COALESCE(paid_at, created_at)'), [$startDate, $endDate])
            ->get(['amount', 'paid_at', 'created_at'])
            ->each(function ($row) use (&$buckets, $bucketFormat) {
                $ts = $row->paid_at ?? $row->created_at;
                $k = $ts?->format($bucketFormat);
                if ($k && isset($buckets[$k])) {
                    $buckets[$k]['revenue'] = round($buckets[$k]['revenue'] + (float) $row->amount, 2);
                }
            });

        return array_values($buckets);
    }
}
