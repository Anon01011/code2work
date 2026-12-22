<?php

namespace Tests\Feature;

use App\Mail\CartReminderMail;
use App\Mail\CourseCompletionCertificateMail;
use App\Mail\MobileOtpMail;
use App\Mail\PaymentInvoiceMail;
use App\Models\Certificate;
use App\Models\Course;
use App\Models\CourseCartItem;
use App\Models\CourseLesson;
use App\Models\Enrollment;
use App\Models\LoginAttempt;
use App\Models\MobileOtpCode;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\User;
use App\Services\CartTrackingService;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class EmailsAndMobileOtpTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_payment_invoice_email_is_sent_on_razorpay_verify_webhook_manual_payment_and_admin_resend(): void
    {
        Mail::fake();

        Setting::updateOrCreate(['key' => 'razorpay_enabled'], ['value' => '1']);
        Setting::updateOrCreate(['key' => 'razorpay_key_id'], ['value' => 'rzp_test_key123']);
        Setting::updateOrCreate(['key' => 'razorpay_key_secret'], ['value' => 'rzp_test_secret_xyz']);
        Setting::updateOrCreate(['key' => 'razorpay_webhook_secret'], ['value' => 'whsec_test_secret']);

        $student = User::factory()->create([
            'name' => 'Riya <Sharma>',
            'email' => 'riya@example.com',
            'is_admin' => false,
            'email_verified_at' => now(),
        ]);
        $admin = User::factory()->create(['is_admin' => true, 'email_verified_at' => now()]);
        $courses = Course::take(3)->get();
        $this->assertGreaterThanOrEqual(3, $courses->count());

        // 1. Razorpay Checkout Callback Verify
        $payment1 = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $courses[0]->id,
            'gateway' => 'razorpay',
            'payment_method_label' => 'Razorpay Online (TEST)',
            'amount' => 14999,
            'currency' => 'INR',
            'status' => 'created',
            'gateway_order_id' => 'order_rzp_001',
        ]);

        $sig1 = hash_hmac('sha256', 'order_rzp_001|pay_rzp_001', 'rzp_test_secret_xyz');

        $this->actingAs($student)
            ->postJson('/student/razorpay/verify', [
                'payment_id' => $payment1->id,
                'razorpay_order_id' => 'order_rzp_001',
                'razorpay_payment_id' => 'pay_rzp_001',
                'razorpay_signature' => $sig1,
            ])
            ->assertOk();

        Mail::assertSent(PaymentInvoiceMail::class, function (PaymentInvoiceMail $mail) use ($student, $payment1) {
            $html = $mail->render();

            return $mail->hasTo($student->email)
                && str_contains($html, $payment1->receipt_number)
                && str_contains($html, 'Riya &lt;Sharma&gt;')
                && ! str_contains($html, 'Riya <Sharma>');
        });

        // 2. Razorpay Signed Webhook Captured
        $payment2 = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $courses[1]->id,
            'gateway' => 'razorpay',
            'payment_method_label' => 'Razorpay Online (TEST)',
            'amount' => 19999,
            'currency' => 'INR',
            'status' => 'created',
            'gateway_order_id' => 'order_rzp_002',
        ]);

        $webhookPayload = json_encode([
            'event' => 'payment.captured',
            'payload' => [
                'payment' => [
                    'entity' => [
                        'id' => 'pay_rzp_002',
                        'order_id' => 'order_rzp_002',
                    ],
                ],
            ],
        ]);
        $whSig = hash_hmac('sha256', $webhookPayload, 'whsec_test_secret');

        $this->call(
            'POST',
            '/payments/razorpay/webhook',
            [],
            [],
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'HTTP_X_RAZORPAY_SIGNATURE' => $whSig,
            ],
            $webhookPayload
        )->assertOk();

        $this->assertSame('paid', $payment2->fresh()->status);

        // 3. Admin Manual Recorded Payment
        $this->actingAs($admin)
            ->post('/admin/lms/payments/manual', [
                'user_id' => $student->id,
                'course_id' => $courses[2]->id,
                'amount' => 9500,
                'payment_method_label' => 'NEFT Bank Transfer',
                'offline_reference' => 'NEFT-88221100',
                'admin_notes' => 'Verified on company bank statement.',
            ])
            ->assertRedirect();

        // 4. Student cannot trigger Admin resend; Admin can resend
        $this->actingAs($student)
            ->post("/admin/lms/payments/{$payment1->route_key}/send-invoice")
            ->assertForbidden();

        $this->actingAs($admin)
            ->post("/admin/lms/payments/{$payment1->route_key}/send-invoice")
            ->assertRedirect();

        Mail::assertSentCount(4);
    }

    public function test_admin_cart_reminder_emails_student_escapes_notes_and_tracks_followup(): void
    {
        Mail::fake();

        $student = User::factory()->create(['email' => 'buyer@example.com', 'is_admin' => false, 'email_verified_at' => now()]);
        $admin = User::factory()->create(['is_admin' => true, 'email_verified_at' => now()]);
        $course = Course::firstOrFail();

        $cartItem = CourseCartItem::create([
            'user_id' => $student->id,
            'course_id' => $course->id,
            'status' => CourseCartItem::STATUS_PAYMENT_ABANDONED,
            'course_price' => $course->effective_price,
            'currency' => 'INR',
            'added_at' => now()->subHours(5),
            'checkout_started_at' => now()->subHours(4),
            'abandoned_at' => now()->subHours(3),
            'abandoned_reason' => 'Closed Razorpay modal',
            'follow_up_status' => 'pending',
        ]);

        // Student forbidden
        $this->actingAs($student)
            ->post("/admin/lms/cart-checkouts/{$cartItem->route_key}/send-reminder")
            ->assertForbidden();

        // Admin dispatches branded cart reminder with XSS payload check
        $this->actingAs($admin)
            ->post("/admin/lms/cart-checkouts/{$cartItem->route_key}/send-reminder", [
                'custom_note' => '<script>alert("xss")</script> Flat 10% early-bird seat reserved for 24h.',
            ])
            ->assertRedirect();

        Mail::assertSent(CartReminderMail::class, function (CartReminderMail $mail) use ($student, $course) {
            $html = $mail->render();

            return $mail->hasTo($student->email)
                && str_contains($html, $course->title)
                && str_contains($html, '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;')
                && ! str_contains($html, '<script>alert');
        });

        $fresh = $cartItem->fresh();
        $this->assertSame('contacted', $fresh->follow_up_status);
        $this->assertNotNull($fresh->followed_up_at);
        $this->assertStringContainsString('early-bird seat reserved', (string) $fresh->admin_notes);

        // Converted cart item should not dispatch reminder
        $fresh->update(['status' => CourseCartItem::STATUS_CONVERTED]);
        $this->actingAs($admin)
            ->post("/admin/lms/cart-checkouts/{$fresh->route_key}/send-reminder")
            ->assertRedirect()
            ->assertSessionHas('error');

        Mail::assertSentCount(1);
    }

    public function test_course_completion_and_admin_certificate_issuance_and_resend_dispatch_branded_emails(): void
    {
        Mail::fake();

        $student = User::factory()->create(['email' => 'graduate@example.com', 'is_admin' => false, 'email_verified_at' => now()]);
        $admin = User::factory()->create(['is_admin' => true, 'email_verified_at' => now()]);

        $course1 = Course::create([
            'slug' => 'cloud-devops-sprint',
            'title' => 'Cloud & DevOps Engineering Sprint',
            'category' => 'Cloud & DevOps',
            'level' => 'Intermediate',
            'duration' => '8 Weeks',
            'description' => 'Production CI/CD and Kubernetes.',
            'instructor_name' => 'Lead Instructor',
            'total_lessons' => 1,
            'price' => 12000,
            'status' => 'active',
        ]);

        $lesson = CourseLesson::create([
            'course_id' => $course1->id,
            'module_name' => 'Module 1',
            'title' => 'Kubernetes Deployments',
            'lesson_type' => 'reading',
            'duration_minutes' => 25,
            'summary' => 'Rollouts & health checks.',
            'content' => 'Full lesson walkthrough.',
            'sort_order' => 1,
            'is_published' => true,
        ]);

        Enrollment::create([
            'user_id' => $student->id,
            'course_id' => $course1->id,
            'progress_percent' => 0,
            'completed_lessons' => 0,
            'current_lesson_id' => $lesson->id,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);

        // 1. Completing final lesson reaches 100% and automatically issues + emails certificate
        $this->actingAs($student)
            ->post("/student/courses/{$course1->route_key}/lessons/{$lesson->route_key}/toggle")
            ->assertRedirect();

        $cert1 = Certificate::where('user_id', $student->id)->where('course_id', $course1->id)->first();
        $this->assertNotNull($cert1);

        Mail::assertSent(CourseCompletionCertificateMail::class, function (CourseCompletionCertificateMail $mail) use ($student, $cert1, $course1) {
            $html = $mail->render();

            return $mail->hasTo($student->email)
                && str_contains($html, $cert1->certificate_code)
                && str_contains($html, e($course1->title));
        });

        // 2. Admin manual issuance on another course also sends email
        $course2 = Course::firstOrFail();
        $this->actingAs($admin)
            ->post("/admin/lms/students/{$student->route_key}/certificate", [
                'course_id' => $course2->id,
                'title' => $course2->title . ' Honors Certificate',
            ])
            ->assertRedirect();

        // 3. Admin resend certificate email + RBAC block for students
        $this->actingAs($student)
            ->post("/admin/lms/certificates/{$cert1->route_key}/send-email")
            ->assertForbidden();

        $this->actingAs($admin)
            ->post("/admin/lms/certificates/{$cert1->route_key}/send-email")
            ->assertRedirect();

        Mail::assertSentCount(3);
    }

    public function test_password_reset_and_email_verification_notifications_use_branded_code2work_templates(): void
    {
        Notification::fake();

        $student = User::factory()->create([
            'name' => 'Aarav Patel',
            'email' => 'aarav.reset@example.com',
            'is_admin' => false,
            'email_verified_at' => null,
        ]);

        $this->post('/forgot-password', [
            'email' => $student->email,
        ])->assertRedirect();

        Notification::assertSentTo($student, ResetPassword::class, function (ResetPassword $notification) use ($student) {
            $mailMessage = $notification->toMail($student);
            $html = $mailMessage->render();

            return $mailMessage->view === 'emails.forgot-password'
                && str_contains($html, 'Aarav Patel')
                && str_contains($html, 'reset-password')
                && str_contains($html, 'CODE2WORK');
        });

        $verifyMail = (new VerifyEmail())->toMail($student);
        $verifyHtml = $verifyMail->render();
        $this->assertSame('emails.verify-email', $verifyMail->view);
        $this->assertStringContainsString('Verify Email Address', $verifyHtml);
        $this->assertStringContainsString('Aarav Patel', $verifyHtml);
    }

    public function test_mobile_otp_login_respects_admin_toggle_hashing_rate_limits_lockout_ssrf_and_cart_flush(): void
    {
        Mail::fake();
        Http::fake();

        $admin = User::factory()->create([
            'is_admin' => true,
            'phone' => '+91 90000 00001',
            'phone_normalized' => '919000000001',
            'email_verified_at' => now(),
        ]);

        // 1. Disabled by default -> 403
        $this->post('/login/otp/request', ['phone' => '+91 98765 43210'])
            ->assertForbidden();
        $this->post('/login/otp/verify', ['phone' => '+91 98765 43210', 'otp' => '123456'])
            ->assertForbidden();

        // 2. Admin enables Mobile OTP Login + tests SSRF-risk private webhook URL handling
        $this->actingAs($admin)
            ->put('/admin/settings', [
                'site_name' => 'CODE2WORK',
                'site_tagline' => 'From Code to Career',
                'contact_email' => 'admissions@code2work.io',
                'contact_phone' => '+1 (800) 555-0248',
                'default_meta_title' => 'CODE2WORK Academy',
                'default_meta_description' => 'Career-first software engineering programs.',
                'default_meta_keywords' => 'coding, full stack, lms',
                'enable_mobile_otp_login' => '1',
                'otp_delivery_channel' => 'email_and_webhook',
                'otp_expiry_minutes' => '10',
                'otp_webhook_url' => 'https://127.0.0.1/internal-sms-hook',
                'otp_webhook_secret' => 'wh_top_secret_123',
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertSame('1', Setting::getValue('enable_mobile_otp_login'));

        // Log out admin before student registration & OTP flow
        auth()->logout();

        // 3. Student registers with mobile number -> phone_normalized computed cleanly
        $this->post('/register', [
            'name' => 'Neha Verma',
            'email' => 'neha.otp@example.com',
            'phone' => '+91 98765 43210',
            'password' => 'StrongPass#2026!',
            'password_confirmation' => 'StrongPass#2026!',
            'accept_legal' => true,
        ])->assertRedirect();

        $student = User::where('email', 'neha.otp@example.com')->firstOrFail();
        $this->assertSame('919876543210', $student->phone_normalized);
        auth()->logout();

        // 4. Duplicate formatted mobile number is rejected at registration
        $this->post('/register', [
            'name' => 'Duplicate Student',
            'email' => 'dup.otp@example.com',
            'phone' => '91-98765-43210',
            'password' => 'StrongPass#2026!',
            'password_confirmation' => 'StrongPass#2026!',
            'accept_legal' => true,
        ])->assertSessionHasErrors('phone');

        // 5. Enumeration check: Admin phone & unknown phone return generic status and create NO OTP
        $this->post('/login/otp/request', ['phone' => '+91 90000 00001'])
            ->assertRedirect()
            ->assertSessionHas('status');
        $this->post('/login/otp/request', ['phone' => '+91 91111 22222'])
            ->assertRedirect()
            ->assertSessionHas('status');

        $this->assertSame(0, MobileOtpCode::count());
        Mail::assertNothingSent();

        // 6. Request OTP for valid student
        $capturedOtp = null;
        $this->post('/login/otp/request', ['phone' => '+91 98765 43210'])
            ->assertRedirect()
            ->assertSessionHas('status');

        // Private loopback webhook URL must be blocked by SSRF check (0 outbound HTTP calls)
        Http::assertNothingSent();

        Mail::assertSent(MobileOtpMail::class, function (MobileOtpMail $mail) use ($student, &$capturedOtp) {
            $capturedOtp = $mail->otpCode;
            $html = $mail->render();

            return $mail->hasTo($student->email)
                && strlen($capturedOtp) === 6
                && str_contains($html, $capturedOtp);
        });

        $this->assertNotNull($capturedOtp);
        $otpRow = MobileOtpCode::where('user_id', $student->id)->latest('id')->firstOrFail();
        // Verify raw OTP is NOT stored plaintext
        $this->assertNotSame($capturedOtp, $otpRow->code_hash);
        $this->assertTrue(Hash::check($capturedOtp, $otpRow->code_hash));

        // 7. Immediate resend blocked by 45s cooldown
        $this->post('/login/otp/request', ['phone' => '+91 98765 43210'])
            ->assertSessionHasErrors('phone');

        // 8. Five wrong OTP guesses exhaust and consume the challenge
        for ($i = 1; $i <= 5; $i++) {
            $this->post('/login/otp/verify', [
                'phone' => '+91 98765 43210',
                'otp' => '000000',
            ])->assertSessionHasErrors('otp');
        }

        $exhaustedRow = $otpRow->fresh();
        $this->assertSame(5, $exhaustedRow->attempts);
        $this->assertNotNull($exhaustedRow->consumed_at);

        // Even the real code cannot authenticate on the exhausted challenge
        $this->post('/login/otp/verify', [
            'phone' => '+91 98765 43210',
            'otp' => $capturedOtp,
        ])->assertSessionHasErrors('otp');
        $this->assertGuest();

        // 9. Travel past cooldown & lockout window to test fresh valid OTP login + pending guest cart flush
        $this->travel(16)->minutes();
        Setting::updateOrCreate(['key' => 'otp_delivery_channel'], ['value' => 'email']);

        $freshOtp = null;
        $this->post('/login/otp/request', ['phone' => '+91 98765 43210'])
            ->assertRedirect()
            ->assertSessionHas('status');

        $sentOtps = Mail::sent(MobileOtpMail::class);
        $this->assertCount(2, $sentOtps);
        $freshOtp = $sentOtps->last()->otpCode;
        $this->assertNotSame($capturedOtp, $freshOtp);

        $course = Course::where('status', 'published')->firstOrFail();
        $this->post("/cart/add/{$course->route_key}", ['source' => 'public_catalog'])
            ->assertRedirect(route('login', absolute: false));

        $this->post('/login/otp/verify', [
            'phone' => '+91 98765 43210',
            'otp' => $freshOtp,
            'remember' => true,
        ])
            ->assertRedirect('/student/cart');

        $this->assertAuthenticatedAs($student);
        $this->assertTrue(
            CourseCartItem::where('user_id', $student->id)
                ->where('course_id', $course->id)
                ->exists()
        );
        $this->assertTrue(
            LoginAttempt::where('email', $student->email)
                ->where('status', 'success')
                ->where('failure_reason', 'Mobile OTP Login Successful')
                ->exists()
        );

        // 10. Replay of consumed OTP after logging out must fail
        auth()->logout();
        $this->post('/login/otp/verify', [
            'phone' => '+91 98765 43210',
            'otp' => $freshOtp,
        ])->assertSessionHasErrors('otp');
        $this->assertGuest();
    }
}
