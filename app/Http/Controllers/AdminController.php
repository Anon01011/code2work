<?php

namespace App\Http\Controllers;

use App\Models\ContactInquiry;
use App\Models\Course;
use App\Models\Event;
use App\Models\Instructor;
use App\Models\Page;
use App\Models\Setting;
use App\Models\LoginAttempt;
use App\Models\BlockedIp;
use App\Models\AssignmentSubmission;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;

class AdminController extends Controller
{
    /**
     * Display the admin dashboard with comprehensive WordPress-like stats and security metrics.
     */
    public function dashboard()
    {
        // Core counts (cached for 60s for speed optimization)
        $stats = Cache::remember('admin_dashboard_stats', 60, function () {
            $totalEvents      = Event::count();
            $totalPages       = Page::withTrashed()->whereNull('deleted_at')->count();
            $publishedEvents  = Event::where('status', 'published')->count();
            $totalInquiries   = ContactInquiry::count();
            $unreadInquiries  = ContactInquiry::where('status', 'unread')->count();
            $upcomingEvents   = Event::where('event_date', '>=', now())->count();
            $totalPublishedPages = Page::whereNull('deleted_at')->count();

            // Security metrics
            $failedLoginsToday = LoginAttempt::whereIn('status', ['failed', 'locked', 'bot'])
                ->where('created_at', '>=', now()->startOfDay())
                ->count();
            $blockedIps = BlockedIp::count();

            // SEO health: pages missing meta
            $pagesMissingMeta = Page::whereNull('deleted_at')
                ->where(function ($q) {
                    $q->whereNull('meta_title')
                      ->orWhere('meta_title', '')
                      ->orWhereNull('meta_description')
                      ->orWhere('meta_description', '');
                })->count();

            return [
                'totalEvents'         => $totalEvents,
                'totalPages'          => $totalPages,
                'publishedEvents'     => $publishedEvents,
                'upcomingEvents'      => $upcomingEvents,
                'totalInquiries'      => $totalInquiries,
                'unreadInquiries'     => $unreadInquiries,
                'pagesMissingMeta'    => $pagesMissingMeta,
                'totalPublishedPages' => $totalPublishedPages,
                'failedLoginsToday'   => $failedLoginsToday,
                'blockedIps'          => $blockedIps,
            ];
        });

        // Live LMS summary metrics (kept uncached so admin edits reflect immediately)
        $stats['totalCourses']       = Course::count();
        $stats['publishedCourses']   = Course::where('status', 'published')->count();
        $stats['totalInstructors']   = Instructor::count();
        $stats['activeInstructors']  = Instructor::where('is_active', true)->count();
        $stats['totalStudents']      = User::where('is_admin', false)->count();
        $stats['pendingSubmissions'] = AssignmentSubmission::whereNull('graded_at')->count();

        // Recent inquiries (last 5)
        $recentInquiries = ContactInquiry::orderBy('created_at', 'desc')
            ->take(5)
            ->get(['id', 'name', 'email', 'subject', 'message', 'status', 'created_at']);

        // Upcoming events (next 5)
        $upcomingEventsList = Event::orderBy('event_date', 'asc')
            ->where('event_date', '>=', now())
            ->take(5)
            ->get(['id', 'title', 'event_date', 'status', 'location']);

        // Site health checks
        $settings       = Setting::pluck('value', 'key')->all();
        $smtpConfigured = (!empty($settings['smtp_host'] ?? '') && !empty($settings['smtp_username'] ?? ''))
            || (!empty($settings['mail_host'] ?? '') && !empty($settings['mail_username'] ?? ''));
        $siteUrl        = url('/');
        $sslEnabled     = str_starts_with($siteUrl, 'https://');

        $dbDriver = strtoupper(config('database.default', 'sqlite'));
        $dbHealthy = true;
        $dbDetail = "{$dbDriver} connection healthy";
        try {
            DB::connection()->getPdo();
        } catch (\Throwable $e) {
            $dbHealthy = false;
            $dbDetail = "{$dbDriver} connection failed";
        }

        $siteHealth = [
            ['label' => 'SSL / HTTPS',          'status' => $sslEnabled     ? 'good' : 'warning', 'detail' => $sslEnabled     ? 'HTTPS is active'          : 'Site is served over HTTP'],
            ['label' => 'SMTP Email',            'status' => $smtpConfigured ? 'good' : 'warning', 'detail' => $smtpConfigured ? 'SMTP is configured'        : 'SMTP not configured yet'],
            ['label' => 'PHP Version',           'status' => version_compare(PHP_VERSION, '8.1', '>=') ? 'good' : 'error', 'detail' => 'PHP ' . PHP_VERSION],
            ['label' => 'Database Connection',   'status' => $dbHealthy ? 'good' : 'error', 'detail' => $dbDetail],
            ['label' => 'Page SEO Coverage',     'status' => $stats['pagesMissingMeta'] === 0 ? 'good' : 'warning', 'detail' => $stats['pagesMissingMeta'] === 0 ? 'All pages have meta tags' : "{$stats['pagesMissingMeta']} page(s) missing meta"],
            ['label' => 'Login Brute Force',     'status' => $stats['failedLoginsToday'] > 10 ? 'warning' : 'good', 'detail' => "{$stats['failedLoginsToday']} failed attempt(s) today"],
            ['label' => 'IP Firewall',           'status' => 'good',    'detail' => "{$stats['blockedIps']} IP(s) currently blocked"],
            ['label' => 'App Environment',       'status' => app()->environment('production') ? 'good' : 'warning', 'detail' => 'ENV: ' . app()->environment()],
            ['label' => 'Cache Driver',          'status' => 'good',    'detail' => 'Driver: ' . config('cache.default')],
            ['label' => 'Scheduled Maintenance', 'status' => ($settings['maintenance_mode'] ?? '0') === '1' ? 'error' : 'good', 'detail' => ($settings['maintenance_mode'] ?? '0') === '1' ? 'Site is in maintenance mode' : 'Site is live'],
            ['label' => 'Debug Mode',            'status' => config('app.debug') ? 'error' : 'good', 'detail' => config('app.debug') ? 'APP_DEBUG=true — disable in production!' : 'Debug mode is off'],
            ['label' => 'Session Encryption',   'status' => config('session.encrypt') ? 'good' : 'warning', 'detail' => config('session.encrypt') ? 'Sessions are encrypted' : 'SESSION_ENCRYPT=false — enable in production'],
        ];

        // Health score calculation
        $goodCount   = collect($siteHealth)->where('status', 'good')->count();
        $totalChecks = count($siteHealth);
        $healthScore = round(($goodCount / $totalChecks) * 100);
        $stats['healthScore'] = $healthScore;

        // Recent activity (last 5 updated events + pages combined)
        $recentActivity = collect();

        $recentEvents = Event::orderBy('updated_at', 'desc')->take(3)->get(['id', 'title', 'updated_at', 'status']);
        foreach ($recentEvents as $e) {
            $recentActivity->push(['type' => 'event', 'title' => $e->title, 'time' => $e->updated_at, 'status' => $e->status, 'link' => '/admin/events/' . $e->id . '/edit']);
        }

        $recentPages = Page::whereNull('deleted_at')->orderBy('updated_at', 'desc')->take(3)->get(['id', 'title', 'updated_at', 'slug']);
        foreach ($recentPages as $p) {
            $recentActivity->push(['type' => 'page', 'title' => $p->title, 'time' => $p->updated_at, 'status' => 'published', 'link' => '/admin/pages/' . $p->id . '/edit']);
        }

        $recentActivity = $recentActivity->sortByDesc('time')->take(5)->values();

        return Inertia::render('Admin/Dashboard', [
            'stats'          => $stats,
            'siteHealth'     => $siteHealth,
            'recentInquiries' => $recentInquiries,
            'upcomingEvents'  => $upcomingEventsList,
            'recentActivity'  => $recentActivity,
            'smtpConfigured'  => $smtpConfigured,
        ]);
    }
}
