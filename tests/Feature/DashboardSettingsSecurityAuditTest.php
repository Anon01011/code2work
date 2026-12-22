<?php

namespace Tests\Feature;

use App\Models\AdminAuditLog;
use App\Models\BlogPost;
use App\Models\Certificate;
use App\Models\Course;
use App\Models\CourseLesson;
use App\Models\Enrollment;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use LogicException;
use Tests\TestCase;

class DashboardSettingsSecurityAuditTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function baseSettingsPayload(array $overrides = []): array
    {
        return array_merge([
            'site_name' => 'CODE2WORK',
            'site_tagline' => 'From Code to Career',
            'contact_email' => 'admissions@code2work.io',
            'contact_phone' => '+1 (800) 555-0248',
            'default_meta_title' => '{site_name} | Launch Your Tech Career',
            'default_meta_description' => 'Full Stack and Data Science LMS platform.',
            'default_meta_keywords' => 'lms, full stack, data science',
        ], $overrides);
    }

    public function test_admin_dashboard_provides_real_database_kpis_charts_and_date_filters(): void
    {
        $admin = User::where('is_admin', true)->firstOrFail();
        $student = User::where('is_admin', false)->firstOrFail();
        $course = Course::where('status', 'published')->firstOrFail();

        $totalStudents = User::where('is_admin', false)->count();
        $totalCourses = Course::count();
        $publishedCourses = Course::where('status', 'published')->count();
        $totalRevenue = round((float) Payment::where('status', 'paid')->sum('amount'), 2);

        $this->actingAs($admin)
            ->get('/admin?range=7d')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->where('filters.range', '7d')
                ->where('stats.totalStudents', $totalStudents)
                ->where('stats.totalCourses', $totalCourses)
                ->where('stats.publishedCourses', $publishedCourses)
                ->where('stats.totalRevenue', fn ($val) => abs((float) $val - $totalRevenue) < 0.01)
                ->has('analytics.timeSeries', 7)
                ->has('analytics.paymentDistribution')
                ->has('analytics.coursePopularity')
                ->has('recentStudents')
                ->has('recentEnrollments')
                ->has('recentPayments')
                ->has('recentInquiries')
                ->has('upcomingEventsList')
            );

        // Custom date range narrows or expands time series buckets accurately
        $start = now()->subDays(2)->toDateString();
        $end = now()->toDateString();
        $this->actingAs($admin)
            ->get("/admin?range=custom&start_date={$start}&end_date={$end}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.range', 'custom')
                ->where('filters.start_date', $start)
                ->where('filters.end_date', $end)
                ->has('analytics.timeSeries', 3)
            );

        // Student cannot access Admin Dashboard
        $this->actingAs($student)
            ->get('/admin')
            ->assertStatus(403);
    }

    public function test_student_dashboard_isolates_enrollments_progress_and_certificates(): void
    {
        $courses = Course::where('status', 'published')->take(2)->get();
        $this->assertGreaterThanOrEqual(2, $courses->count());

        $studentA = User::create([
            'name' => 'Student Alpha',
            'email' => 'alpha@example.com',
            'password' => Hash::make('Str0ng!PassA'),
            'is_admin' => false,
            'email_verified_at' => now(),
        ]);

        $studentB = User::create([
            'name' => 'Student Beta',
            'email' => 'beta@example.com',
            'password' => Hash::make('Str0ng!PassB'),
            'is_admin' => false,
            'email_verified_at' => now(),
        ]);

        Enrollment::create([
            'user_id' => $studentA->id,
            'course_id' => $courses[0]->id,
            'progress_percent' => 60,
            'completed_lessons' => 3,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);

        Enrollment::create([
            'user_id' => $studentB->id,
            'course_id' => $courses[1]->id,
            'progress_percent' => 100,
            'completed_lessons' => 10,
            'status' => 'completed',
            'enrolled_at' => now(),
        ]);

        Certificate::create([
            'user_id' => $studentB->id,
            'course_id' => $courses[1]->id,
            'certificate_code' => 'CERT-BETA-9999',
            'title' => 'Beta Certificate',
            'issued_at' => now(),
        ]);

        $this->actingAs($studentA)
            ->get('/student')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Student/Dashboard')
                ->where('stats.enrolledCourses', 1)
                ->where('stats.activeCourses', 1)
                ->where('stats.completedCourses', 0)
                ->where('stats.avgProgress', 60)
                ->where('stats.certificatesCount', 0)
                ->has('enrollments', 1)
                ->where('enrollments.0.course.id', $courses[0]->id)
            );
    }

    public function test_settings_persistence_secret_masking_clearing_and_items_per_page(): void
    {
        $admin = User::where('is_admin', true)->firstOrFail();
        $student = User::where('is_admin', false)->firstOrFail();

        // Store sensitive credentials and verify student cannot modify settings
        $this->actingAs($student)
            ->put('/admin/settings', $this->baseSettingsPayload(['site_name' => 'HackedBrand']))
            ->assertStatus(403);

        $this->actingAs($admin)
            ->put('/admin/settings', $this->baseSettingsPayload([
                'smtp_password' => 'MySmtpSecret99!',
                'razorpay_key_secret' => 'rzp_secret_abc123',
                'admin_login_key' => 'portalKey2026',
                'items_per_page' => '4',
            ]))
            ->assertRedirect();

        // Admin Settings UI never returns plaintext secrets; returns _configured flags instead
        $this->actingAs($admin)
            ->get('/admin/settings')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Settings')
                ->where('settingsData.smtp_password', '')
                ->where('settingsData.smtp_password_configured', '1')
                ->where('settingsData.razorpay_key_secret', '')
                ->where('settingsData.razorpay_key_secret_configured', '1')
                ->where('settingsData.admin_login_key', '')
                ->where('settingsData.admin_login_key_configured', '1')
            );

        // Blank submission preserves stored secrets, whereas explicit clear_* removes them
        $this->actingAs($admin)
            ->put('/admin/settings', $this->baseSettingsPayload([
                'smtp_password' => '',
                'admin_login_key' => '',
            ]))
            ->assertRedirect();

        $this->assertSame('MySmtpSecret99!', Setting::getValue('smtp_password'));
        $this->assertSame('portalKey2026', Setting::getValue('admin_login_key'));

        $this->actingAs($admin)
            ->put('/admin/settings', $this->baseSettingsPayload([
                'admin_login_key' => '',
                'clear_admin_login_key' => '1',
            ]))
            ->assertRedirect();

        $this->assertSame('', (string) Setting::getValue('admin_login_key', ''));

        // Public blog pagination honors updated items_per_page setting (4 instead of hardcoded 9)
        $publishedBlogCount = BlogPost::where('status', 'published')->count();
        if ($publishedBlogCount >= 4) {
            $this->get('/blog')
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->where('posts.per_page', 4)
                );
        }
    }

    public function test_admin_audit_logs_are_recorded_redacted_and_immutable(): void
    {
        $admin = User::where('is_admin', true)->firstOrFail();

        // Admin login writes an audit entry
        $this->post('/admin/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->assertRedirect();

        $this->assertDatabaseHas('admin_audit_logs', [
            'action' => 'auth.login',
            'admin_email' => $admin->email,
        ]);

        // Settings update writes an audit entry with secrets redacted
        $this->actingAs($admin)
            ->put('/admin/settings', $this->baseSettingsPayload([
                'smtp_password' => 'UltraSecretSMTP123',
            ]))
            ->assertRedirect();

        $settingsLog = AdminAuditLog::where('action', 'settings.updated')->latest('id')->firstOrFail();
        $encoded = json_encode($settingsLog->changes);
        $this->assertStringNotContainsString('UltraSecretSMTP123', (string) $encoded);
        $this->assertStringContainsString('[REDACTED]', (string) $encoded);

        // Security Monitor loads adminAuditLogs cleanly
        $this->actingAs($admin)
            ->get('/admin/security?tab=activity')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Security')
                ->has('adminAuditLogs.data')
                ->where('stats.admin_logs', AdminAuditLog::count())
            );

        // Audit logs cannot be updated or deleted once written
        $this->expectException(LogicException::class);
        $settingsLog->update(['summary' => 'Tampered']);
    }

    public function test_auth_login_and_register_default_to_light_mode(): void
    {
        $this->get('/login')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/Login')
                ->where('authThemes.login.wrapper_styles.bg_color', '#f8fafc')
            );

        $this->get('/register')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/Register')
                ->where('authThemes.register.wrapper_styles.bg_color', '#f8fafc')
            );
    }

    public function test_seo_manager_preserves_configured_global_theme_colors(): void
    {
        $admin = User::where('is_admin', true)->firstOrFail();

        $this->actingAs($admin)
            ->put('/admin/settings', $this->baseSettingsPayload([
                'primary_color' => '#0f766e',
                'global_button_bg' => '#0f766e',
                'global_button_text' => '#ffffff',
            ]))
            ->assertRedirect();

        $this->actingAs($admin)
            ->get('/admin/seo')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/SeoManager')
                ->where('settings.primary_color', '#0f766e')
                ->where('settings.global_button_bg', '#0f766e')
                ->has('seoSettings.site_name')
            );
    }
}
