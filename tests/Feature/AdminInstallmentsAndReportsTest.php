<?php

namespace Tests\Feature;

use App\Mail\InstallmentReminderMail;
use App\Models\AdminAuditLog;
use App\Models\Course;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminInstallmentsAndReportsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_admin_installments_page_tracks_overdue_upcoming_and_sends_reminders_securely(): void
    {
        Mail::fake();
        Setting::setValue('installment_grace_days', '5');

        $admin = User::where('is_admin', true)->firstOrFail();
        $course = Course::where('status', 'published')->firstOrFail();
        $course->update([
            'is_free' => false,
            'price' => 20000,
            'discount_price' => null,
            'allow_installments' => true,
            'installment_count' => 2,
            'installment_frequency' => 'biweekly', // 14-day spacing
            'installment_plan_json' => null,
        ]);

        // Student A: Paid Installment 1 twenty-five days ago -> Installment 2 was due 11 days ago (> 5d grace = overdue_past_grace)
        $studentOverdue = User::factory()->create([
            'name' => '=SUM(1+1) Overdue Student',
            'email' => 'overdue.student@example.com',
            'is_admin' => false,
            'email_verified_at' => now(),
        ]);
        Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $studentOverdue->id,
            'course_id' => $course->id,
            'gateway' => 'razorpay',
            'amount' => 10000,
            'currency' => 'INR',
            'payment_plan' => 'installment',
            'installment_number' => 1,
            'total_installments' => 2,
            'status' => 'paid',
            'paid_at' => now()->subDays(25),
        ]);

        // Student B: Paid Installment 1 ten days ago -> Installment 2 due in 4 days (upcoming_7d)
        $studentUpcoming = User::factory()->create([
            'name' => 'Upcoming Student',
            'email' => 'upcoming.student@example.com',
            'is_admin' => false,
            'email_verified_at' => now(),
        ]);
        Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $studentUpcoming->id,
            'course_id' => $course->id,
            'gateway' => 'offline',
            'amount' => 10000,
            'currency' => 'INR',
            'payment_plan' => 'installment',
            'installment_number' => 1,
            'total_installments' => 2,
            'status' => 'paid',
            'paid_at' => now()->subDays(10),
        ]);

        // Student cannot access admin installments or reports endpoints
        $this->actingAs($studentOverdue)->get('/admin/lms/installments')->assertForbidden();
        $this->actingAs($studentOverdue)->get('/admin/reports')->assertForbidden();
        $this->actingAs($studentOverdue)->get('/admin/reports/export?dataset=installments')->assertForbidden();

        // Admin views all installment plans and KPI buckets
        $this->actingAs($admin)
            ->get('/admin/lms/installments')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Lms/Installments')
                ->where('stats.overduePastGraceCount', fn ($v) => (int) $v >= 1)
                ->where('stats.upcoming7dCount', fn ($v) => (int) $v >= 1)
                ->where('stats.totalReceivableBalance', fn ($v) => abs((float) $v - 20000) < 0.01)
                ->has('rows.1')
            );

        // Filter to overdue only
        $this->actingAs($admin)
            ->get('/admin/lms/installments?status=overdue')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('rows.0.student_email', 'overdue.student@example.com')
                ->where('rows.0.due_status', 'overdue_past_grace')
                ->where('rows.0.next_amount_due', fn ($v) => abs((float) $v - 10000) < 0.01)
            );

        // Send due reminder email & verify audit trail
        $this->actingAs($admin)
            ->post('/admin/lms/installments/remind', [
                'student_id' => $studentOverdue->route_key,
                'course_id' => $course->route_key,
                'custom_note' => 'Please clear tranche #2 by Friday.',
            ])
            ->assertRedirect();

        Mail::assertSent(InstallmentReminderMail::class, function (InstallmentReminderMail $mail) use ($studentOverdue) {
            $html = $mail->render();

            return $mail->hasTo($studentOverdue->email)
                && str_contains($html, 'Installment #2')
                && str_contains($html, 'Please clear tranche #2 by Friday.');
        });

        $this->assertTrue(
            AdminAuditLog::where('action', 'installment.reminder_sent')->exists()
        );
    }

    public function test_admin_reports_center_and_formula_safe_csv_exports_work_across_modules(): void
    {
        $admin = User::where('is_admin', true)->firstOrFail();
        $course = Course::where('status', 'published')->firstOrFail();
        $course->update(['is_free' => false, 'price' => 20000, 'allow_installments' => true, 'installment_count' => 2]);

        $student = User::factory()->create([
            'name' => '=HYPERLINK("http://evil.test","Click")',
            'email' => 'csv.formula@example.com',
            'is_admin' => false,
            'email_verified_at' => now(),
        ]);

        Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'razorpay',
            'amount' => 10000,
            'currency' => 'INR',
            'payment_plan' => 'installment',
            'installment_number' => 1,
            'total_installments' => 2,
            'status' => 'paid',
            'paid_at' => now()->subDays(5),
        ]);

        // Reports Center renders all 5 sections cleanly
        $this->actingAs($admin)
            ->get('/admin/reports?range=30d')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Reports')
                ->where('filters.range', '30d')
                ->has('revenueReport.gatewayBreakdown')
                ->has('installmentsReport.agingBuckets', 6)
                ->has('lmsReport.coursePerformance')
                ->has('growthReport.eventsBreakdown')
                ->has('securityReport.totalAttempts')
            );

        // Formula-injection neutralization check on CSV downloads
        foreach (['installments', 'revenue', 'courses', 'students', 'inquiries', 'security'] as $dataset) {
            $resp = $this->actingAs($admin)->get("/admin/reports/export?dataset={$dataset}&range=30d");
            $resp->assertOk();
            $content = $resp->streamedContent();
            $this->assertNotEmpty($content);

            if (in_array($dataset, ['installments', 'revenue', 'students'], true)) {
                $this->assertStringContainsString("'=HYPERLINK(", $content);
            }
        }

        $this->assertTrue(AdminAuditLog::where('action', 'report.exported')->exists());
    }
}
