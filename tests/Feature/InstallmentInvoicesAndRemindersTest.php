<?php

namespace Tests\Feature;

use App\Jobs\SendInstallmentReminderJob;
use App\Mail\InstallmentLifecycleMail;
use App\Models\AdminNotification;
use App\Models\Course;
use App\Models\InstallmentReminderLog;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\User;
use App\Services\InstallmentReminderService;
use App\Services\InvoiceService;
use App\Services\RazorpayService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class InstallmentInvoicesAndRemindersTest extends TestCase
{
    use RefreshDatabase;

    private function createStudent(string $email = 'student@example.com'): User
    {
        $user = new User([
            'name' => 'Test Student',
            'email' => $email,
            'password' => bcrypt('StrongPass@123'),
        ]);
        $user->forceFill([
            'is_admin' => false,
            'email_verified_at' => now(),
        ])->save();

        return $user;
    }

    private function createAdmin(): User
    {
        $user = new User([
            'name' => 'Platform Admin',
            'email' => 'admin@example.com',
            'password' => bcrypt('AdminStrong@123'),
        ]);
        $user->forceFill([
            'is_admin' => true,
            'email_verified_at' => now(),
        ])->save();

        return $user;
    }

    private function createInstallmentCourse(float $price = 60000): Course
    {
        return Course::create([
            'title' => 'Full Stack Engineering',
            'slug' => 'full-stack-engineering-' . uniqid(),
            'description' => 'Comprehensive engineering track.',
            'category' => 'Full Stack Development',
            'level' => 'Beginner to Job-Ready',
            'duration' => '16 Weeks',
            'price' => $price,
            'is_free' => false,
            'status' => 'published',
            'allow_installments' => true,
            'installment_count' => 4,
            'installment_frequency' => 'monthly',
            'installment_interval_days' => 30,
        ]);
    }

    public function test_invoice_numbering_and_installment_balances_are_accurate(): void
    {
        Mail::fake();
        Setting::setValue('payment_currency', 'LKR');
        Setting::setValue('allow_installment_payments', '1');

        $student = $this->createStudent();
        $course = $this->createInstallmentCourse(60000);

        $p1 = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'razorpay',
            'amount' => 15000,
            'currency' => 'LKR',
            'payment_plan' => 'installment',
            'installment_number' => 1,
            'total_installments' => 4,
            'due_date' => now()->toDateString(),
            'status' => 'created',
        ]);

        app(RazorpayService::class)->activateEnrollmentForPayment($p1);

        $p2 = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'razorpay',
            'amount' => 15000,
            'currency' => 'LKR',
            'payment_plan' => 'installment',
            'installment_number' => 2,
            'total_installments' => 4,
            'due_date' => now()->addDays(30)->toDateString(),
            'status' => 'created',
        ]);

        app(RazorpayService::class)->activateEnrollmentForPayment($p2);

        $inv1 = Invoice::where('payment_id', $p1->id)->first();
        $inv2 = Invoice::where('payment_id', $p2->id)->first();

        $this->assertNotNull($inv1);
        $this->assertNotNull($inv2);
        $this->assertNotSame($inv1->invoice_number, $inv2->invoice_number);
        $this->assertEquals(15000.0, $inv1->current_amount);
        $this->assertEquals(45000.0, $inv1->remaining_balance);
        $this->assertEquals(15000.0, $inv2->previously_paid);
        $this->assertEquals(15000.0, $inv2->current_amount);
        $this->assertEquals(30000.0, $inv2->remaining_balance);
        $this->assertSame('LKR', $inv2->currency);
        $this->assertSame(Invoice::STATUS_PAID, $inv2->status);

        // Ownership IDOR check: another student gets 404 on invoice view/download
        $otherStudent = $this->createStudent('other@example.com');
        $this->actingAs($otherStudent)->get("/student/invoices/{$inv2->route_key}")->assertNotFound();
        $this->actingAs($otherStudent)->get("/student/invoices/{$inv2->route_key}/download")->assertNotFound();

        // Owning student can view and download
        $this->actingAs($student)
            ->get("/student/invoices/{$inv2->route_key}")
            ->assertOk()
            ->assertSee($inv2->invoice_number)
            ->assertSee('LKR')
            ->assertSee('watermark-inner');

        $this->actingAs($student)
            ->get("/student/invoices/{$inv2->route_key}/download")
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff');
    }

    public function test_offline_pending_vs_approved_invoice_and_refund_credit_note(): void
    {
        Mail::fake();
        $admin = $this->createAdmin();
        $student = $this->createStudent();
        $course = $this->createInstallmentCourse(40000);

        $offline = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'offline',
            'amount' => 10000,
            'currency' => 'INR',
            'payment_plan' => 'installment',
            'installment_number' => 1,
            'total_installments' => 4,
            'due_date' => now()->toDateString(),
            'status' => 'pending_verification',
            'offline_reference' => 'UTR-TEST-9988',
        ]);

        $pendingInv = app(InvoiceService::class)->syncInvoiceForPayment($offline);
        $this->assertNotNull($pendingInv);
        $this->assertSame(Invoice::STATUS_PENDING, $pendingInv->status);

        // Approve as admin
        $this->actingAs($admin)
            ->patch("/admin/lms/payments/{$offline->route_key}/approve", ['admin_notes' => 'Verified UTR'])
            ->assertRedirect();

        $pendingInv->refresh();
        $this->assertSame(Invoice::STATUS_PAID, $pendingInv->status);

        // Refund & Credit Note
        $this->actingAs($admin)
            ->post("/admin/lms/payments/{$offline->route_key}/refund", [
                'refund_amount' => 10000,
                'reason' => 'Student withdrew within policy window',
            ])
            ->assertRedirect();

        $pendingInv->refresh();
        $this->assertSame(Invoice::STATUS_REFUNDED, $pendingInv->status);
        $creditNote = Invoice::where('payment_id', $offline->id)->where('invoice_type', 'credit_note')->first();
        $this->assertNotNull($creditNote);
        $this->assertEquals(-10000.0, $creditNote->current_amount);
        $this->assertDatabaseHas('admin_notifications', ['event_type' => 'payment_refunded', 'payment_id' => $offline->id]);
    }

    public function test_automated_reminders_deduplicate_and_stop_once_paid(): void
    {
        Mail::fake();
        Setting::setValue('auto_reminders_enabled', '1');
        Setting::setValue('reminder_days_before', '7,3,1');
        Setting::setValue('reminder_days_after', '1,3,7');

        $student = $this->createStudent();
        $course = $this->createInstallmentCourse(40000);

        // Installment #1 paid 27 days ago -> Installment #2 is due in 3 days (day 30)
        $p1 = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'razorpay',
            'amount' => 10000,
            'currency' => 'INR',
            'payment_plan' => 'installment',
            'installment_number' => 1,
            'total_installments' => 4,
            'due_date' => now()->subDays(27)->toDateString(),
            'status' => 'paid',
            'paid_at' => now()->subDays(27),
        ]);
        app(InvoiceService::class)->syncInvoiceForPayment($p1);

        $service = app(InstallmentReminderService::class);
        $firstRun = $service->processScheduledReminders(now());
        $this->assertSame(1, $firstRun['queued']);

        // Second run on the same day must NOT duplicate
        $secondRun = $service->processScheduledReminders(now());
        $this->assertSame(0, $secondRun['queued']);
        $this->assertSame(1, InstallmentReminderLog::count());

        Mail::assertSent(InstallmentLifecycleMail::class, 1);

        // If installment #2 is settled before a job retries, job skips sending
        Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'razorpay',
            'amount' => 10000,
            'currency' => 'INR',
            'payment_plan' => 'installment',
            'installment_number' => 2,
            'total_installments' => 4,
            'due_date' => now()->addDays(3)->toDateString(),
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        $newLog = InstallmentReminderLog::create([
            'user_id' => $student->id,
            'course_id' => $course->id,
            'installment_number' => 2,
            'reminder_type' => 'due_today',
            'trigger_source' => 'automatic',
            'event_key' => 'test-paid-skip-' . uniqid(),
            'scheduled_for' => now()->toDateString(),
            'recipient_email' => $student->email,
            'delivery_status' => 'queued',
        ]);

        (new SendInstallmentReminderJob($newLog->id))->handle($service);
        $newLog->refresh();
        $this->assertSame('skipped', $newLog->delivery_status);
    }

    public function test_admin_can_send_and_retry_reminders_and_student_cannot_access_admin_endpoints(): void
    {
        Mail::fake();
        $admin = $this->createAdmin();
        $student = $this->createStudent();
        $course = $this->createInstallmentCourse(30000);

        Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'razorpay',
            'amount' => 10000,
            'currency' => 'INR',
            'payment_plan' => 'installment',
            'installment_number' => 1,
            'total_installments' => 3,
            'status' => 'paid',
            'paid_at' => now()->subDays(10),
        ]);

        // Student cannot hit admin reminder or retry endpoints
        $this->actingAs($student)->post('/admin/lms/installments/remind', [
            'student_id' => $student->route_key,
            'course_id' => $course->route_key,
        ])->assertStatus(403);

        // Admin manual reminder succeeds
        $this->actingAs($admin)->post('/admin/lms/installments/remind', [
            'student_id' => $student->route_key,
            'course_id' => $course->route_key,
            'custom_note' => 'Please clear tranche #2.',
        ])->assertRedirect();

        $this->assertDatabaseHas('installment_reminder_logs', [
            'user_id' => $student->id,
            'course_id' => $course->id,
            'trigger_source' => 'manual',
            'delivery_status' => 'sent',
        ]);

        // Failed reminder retry
        $failedLog = InstallmentReminderLog::create([
            'user_id' => $student->id,
            'course_id' => $course->id,
            'installment_number' => 2,
            'reminder_type' => 'upcoming_reminder',
            'trigger_source' => 'automatic',
            'event_key' => 'retry-test-' . uniqid(),
            'scheduled_for' => now()->toDateString(),
            'recipient_email' => $student->email,
            'delivery_status' => 'failed',
            'failure_reason' => 'Temporary SMTP timeout',
        ]);

        $this->actingAs($admin)
            ->post("/admin/lms/installments/reminders/{$failedLog->route_key}/retry")
            ->assertRedirect();

        $failedLog->refresh();
        $this->assertSame('sent', $failedLog->delivery_status);

        // Admin notification mark read
        $notif = AdminNotification::create([
            'event_type' => 'installment_overdue',
            'severity' => 'danger',
            'title' => 'Overdue test',
            'message' => 'Test alert',
            'is_read' => false,
        ]);

        $this->actingAs($admin)->post("/admin/notifications/{$notif->id}/read")->assertRedirect();
        $this->assertTrue((bool) $notif->fresh()->is_read);
    }

    public function test_certificate_gated_until_full_payment_and_agreed_fee_is_frozen(): void
    {
        Mail::fake();
        Setting::setValue('installment_certificate_policy', 'require_full_payment');
        Setting::setValue('installment_unlock_policy', 'on_first_payment');

        $student = $this->createStudent('cert.gate@example.com');
        $course = $this->createInstallmentCourse(20000);
        $course->update(['installment_count' => 2]);

        $lesson = \App\Models\CourseLesson::create([
            'course_id' => $course->id,
            'title' => 'Module 1 Lesson',
            'module_name' => 'Core',
            'lesson_type' => 'reading',
            'content' => 'Lesson content',
            'sort_order' => 1,
            'is_published' => true,
        ]);

        // Pay Installment #1 (10,000 of 20,000)
        $p1 = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'razorpay',
            'amount' => 10000,
            'currency' => 'INR',
            'payment_plan' => 'installment',
            'installment_number' => 1,
            'total_installments' => 2,
            'status' => 'created',
        ]);

        $enrollment = app(RazorpayService::class)->activateEnrollmentForPayment($p1);
        $this->assertNotNull($enrollment);
        $this->assertEquals(20000.0, $enrollment->agreed_fee);

        // Admin later increases course price to 35,000 — student's agreed fee must stay 20,000
        $course->update(['price' => 35000]);
        $summary = app(\App\Services\InstallmentPlanService::class)->studentCoursePaymentSummary($student->id, $course->fresh());
        $this->assertEquals(20000.0, $summary['total_fee']);
        $this->assertEquals(10000.0, $summary['remaining_balance']);

        // Complete 100% of lessons while balance remains -> certificate must NOT be issued yet
        $this->actingAs($student)
            ->post("/student/courses/{$course->route_key}/lessons/{$lesson->route_key}/toggle")
            ->assertRedirect();

        $this->assertSame(100, $enrollment->fresh()->progress_percent);
        $this->assertDatabaseMissing('certificates', ['user_id' => $student->id, 'course_id' => $course->id]);

        // Pay final installment -> certificate must now be issued automatically
        $p2 = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'razorpay',
            'amount' => 10000,
            'currency' => 'INR',
            'payment_plan' => 'installment',
            'installment_number' => 2,
            'total_installments' => 2,
            'status' => 'created',
        ]);
        app(RazorpayService::class)->activateEnrollmentForPayment($p2);

        $this->assertDatabaseHas('certificates', ['user_id' => $student->id, 'course_id' => $course->id]);
    }

    public function test_overdue_access_suspension_and_settings_validation(): void
    {
        Mail::fake();
        $admin = $this->createAdmin();
        $student = $this->createStudent('overdue.lock@example.com');
        $course = $this->createInstallmentCourse(20000);
        $course->update(['installment_count' => 2, 'installment_frequency' => 'weekly', 'installment_interval_days' => 7]);

        Setting::setValue('installment_suspend_overdue_access', '1');
        Setting::setValue('installment_grace_days', '2');

        // Installment #1 paid 15 days ago -> #2 due 7 days ago -> 8 days overdue (> 2d grace)
        $p1 = Payment::create([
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
            'paid_at' => now()->subDays(15),
        ]);
        \App\Models\Enrollment::create([
            'user_id' => $student->id,
            'course_id' => $course->id,
            'status' => 'active',
            'enrolled_at' => now()->subDays(15),
        ]);

        // Overdue student is redirected to checkout when accessing course player
        $this->actingAs($student)
            ->get("/student/courses/{$course->route_key}")
            ->assertRedirect(route('student.courses.checkout', $course->route_key));

        // Settings validation rejects malformed reminder_days_before and accepts LKR currency
        $baseSettings = [
            'site_name' => 'Test Academy',
            'site_tagline' => 'Learn by building',
            'contact_email' => 'admissions@example.com',
            'contact_phone' => '+1 555 0100',
            'default_meta_title' => 'Test Academy',
            'default_meta_description' => 'Academy portal',
            'default_meta_keywords' => 'lms, courses',
        ];

        $this->actingAs($admin)
            ->put('/admin/settings', array_merge($baseSettings, ['reminder_days_before' => 'invalid, -5']))
            ->assertSessionHasErrors(['reminder_days_before']);

        $this->actingAs($admin)
            ->put('/admin/settings', array_merge($baseSettings, [
                'payment_currency' => 'LKR',
                'reminder_days_before' => '10,5,1',
                'reminder_days_after' => '1,3,7',
            ]))
            ->assertSessionHasNoErrors();
        $this->assertSame('LKR', Setting::getValue('payment_currency'));
    }

    public function test_pending_offline_installment_is_marked_pending_and_blocks_reminders_and_suspension(): void
    {
        Mail::fake();
        Setting::setValue('installment_suspend_overdue_access', '1');
        Setting::setValue('installment_grace_days', '1');

        $admin = $this->createAdmin();
        $student = $this->createStudent('pending.inst@example.com');
        $course = $this->createInstallmentCourse(40000);
        $course->update(['installment_count' => 4, 'installment_frequency' => 'weekly', 'installment_interval_days' => 7]);

        // Installment #1 paid 15 days ago -> #2 would be overdue
        Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'razorpay',
            'amount' => 10000,
            'currency' => 'INR',
            'payment_plan' => 'installment',
            'installment_number' => 1,
            'total_installments' => 4,
            'status' => 'paid',
            'paid_at' => now()->subDays(15),
        ]);
        \App\Models\Enrollment::create([
            'user_id' => $student->id,
            'course_id' => $course->id,
            'status' => 'active',
            'enrolled_at' => now()->subDays(15),
        ]);

        // Student submits Installment #2 (10,000) offline -> pending_verification
        Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'offline',
            'amount' => 10000,
            'currency' => 'INR',
            'payment_plan' => 'installment',
            'installment_number' => 2,
            'total_installments' => 4,
            'status' => 'pending_verification',
            'offline_reference' => 'UTR-PEND-222',
        ]);

        $summary = app(\App\Services\InstallmentPlanService::class)->studentCoursePaymentSummary($student->id, $course);
        $this->assertTrue($summary['has_pending_verification']);
        $this->assertSame('pending_verification', $summary['next_installment']['status']);
        $this->assertFalse($summary['overdue_access_suspended']);

        $receivables = app(\App\Services\InstallmentPlanService::class)->collectInstallmentReceivables();
        $row = collect($receivables)->firstWhere('student_id', $student->id);
        $this->assertNotNull($row);
        $this->assertSame('pending_verification', $row['due_status']);
        $this->assertTrue($row['is_pending_verification']);

        // Manual reminder is blocked while installment #2 is pending verification
        $manualResult = app(InstallmentReminderService::class)->sendManualReminder($student->id, $course->id, 2, $admin->id);
        $this->assertFalse($manualResult['ok']);
    }
}
