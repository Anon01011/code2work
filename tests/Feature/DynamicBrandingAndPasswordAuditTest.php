<?php

namespace Tests\Feature;

use App\Mail\CourseCompletionCertificateMail;
use App\Mail\MobileOtpMail;
use App\Mail\PaymentInvoiceMail;
use App\Models\Certificate;
use App\Models\Course;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\User;
use App\Services\StudentMailService;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class DynamicBrandingAndPasswordAuditTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Cache::flush();
        $this->seed();
    }

    public function test_changing_site_name_in_admin_settings_updates_public_student_admin_emails_and_certificates(): void
    {
        Mail::fake();
        Notification::fake();

        $admin = User::factory()->create(['name' => 'Portal Admin', 'is_admin' => true, 'email_verified_at' => now()]);
        $student = User::factory()->create(['name' => 'Portal Student', 'is_admin' => false, 'email_verified_at' => now()]);
        $newBrand = 'NovaTech Academy';

        $this->actingAs($admin)->put('/admin/settings', [
            'site_name' => $newBrand,
            'site_tagline' => 'Engineer The Future',
            'contact_email' => 'hello@novatech.example',
            'contact_phone' => '+1 (800) 555-9000',
            'default_meta_title' => '{site_name} | Launch Your Engineering Career',
            'default_meta_description' => 'Training cohorts powered by {site_name}.',
            'default_meta_keywords' => '{site_name}, coding, lms',
            'footer_text' => '© {year} {site_name}. All Rights Reserved.',
            'smtp_from_name' => $newBrand,
            'smtp_from_email' => 'noreply@novatech.example',
            'enable_mobile_otp_login' => '1',
        ])->assertRedirect()->assertSessionHasNoErrors();

        $this->assertSame($newBrand, Setting::siteName());

        // Check public pages as guest (ensuring page metadata, Inertia settings, and blocks use NovaTech Academy)
        auth()->logout();
        foreach (['/', '/programs', '/about', '/contact', '/blog', '/events'] as $uri) {
            $res = $this->get($uri)->assertOk();
            $html = $res->getContent();
            $this->assertStringContainsString($newBrand, $html, "Missing new brand on {$uri}");
            $this->assertStringNotContainsString('&quot;badge&quot;:&quot;CODE2WORK', $html, "Page block badge still hardcoded on {$uri}");
            $this->assertStringNotContainsString('<title inertia>CODE2WORK', $html, "HTML title still hardcoded on {$uri}");
            $this->assertStringNotContainsString('meta property="og:site_name" content="CODE2WORK"', $html, "OG site_name still hardcoded on {$uri}");
        }

        // 2. Guest login & registration pages reflect dynamic brand
        $loginHtml = $this->get('/login')->assertOk()->getContent();
        $this->assertStringContainsString($newBrand, $loginHtml);
        $this->assertStringNotContainsString('CODE2WORK', $loginHtml);

        $registerHtml = $this->get('/register')->assertOk()->getContent();
        $this->assertStringContainsString($newBrand, $registerHtml);
        $this->assertStringNotContainsString('CODE2WORK', $registerHtml);

        // 3. Student portal pages reflect dynamic brand
        $studentDash = $this->actingAs($student)->get('/student')->assertOk()->getContent();
        $this->assertStringContainsString($newBrand, $studentDash);
        $this->assertStringNotContainsString('CODE2WORK', $studentDash);

        // 4. Admin panel pages reflect dynamic brand
        $adminDash = $this->actingAs($admin)->get('/admin')->assertOk()->getContent();
        $this->assertStringContainsString($newBrand, $adminDash);
        $this->assertStringContainsString('meta property="og:site_name" content="' . $newBrand . '"', $adminDash);
        $this->assertStringNotContainsString('<title inertia>CODE2WORK', $adminDash);
        $this->assertStringNotContainsString('&quot;site_name&quot;:&quot;CODE2WORK', $adminDash);

        // 5. Email notifications & mailables reflect dynamic brand
        $course = Course::firstOrFail();
        $payment = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'admin_manual',
            'payment_method_label' => 'Manual Check',
            'amount' => 15000,
            'currency' => 'INR',
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        $mailService = app(StudentMailService::class);
        $mailService->sendPaymentInvoice($payment);

        Mail::assertSent(PaymentInvoiceMail::class, function (PaymentInvoiceMail $mail) use ($newBrand) {
            $html = $mail->render();
            return str_contains($html, $newBrand) && ! str_contains($html, 'CODE2WORK');
        });

        $mailService->sendMobileLoginOtp($student, '654321', 10, '127.0.0.1');
        Mail::assertSent(MobileOtpMail::class, function (MobileOtpMail $mail) use ($newBrand) {
            $html = $mail->render();
            return str_contains($html, $newBrand) && ! str_contains($html, 'CODE2WORK');
        });

        $cert = Certificate::first();
        if ($cert) {
            $mailService->sendCourseCompletionCertificate($cert);
            Mail::assertSent(CourseCompletionCertificateMail::class, function (CourseCompletionCertificateMail $mail) use ($newBrand) {
                $html = $mail->render();
                return str_contains($html, $newBrand) && ! str_contains($html, 'CODE2WORK');
            });
        }

        $resetMail = (new ResetPassword('test-token-123'))->toMail($student);
        $resetHtml = $resetMail->render();
        $this->assertStringContainsString($newBrand, $resetHtml);
        $this->assertStringNotContainsString('CODE2WORK', $resetHtml);

        // 6. Empty site_name falls back cleanly to neutral "Application" instead of CODE2WORK
        Setting::setValue('site_name', '');
        Cache::forget('public_settings');
        $this->assertSame('Application', Setting::siteName());

        $fallbackHome = $this->get('/')->assertOk()->getContent();
        $this->assertStringContainsString('Application', $fallbackHome);
    }

    public function test_registration_password_complexity_and_confirmation_validation(): void
    {
        $basePayload = [
            'name' => 'Devika Rao',
            'email' => 'devika.rao@example.com',
            'phone' => '+91 98111 22334',
        ];

        $invalidPasswords = [
            ['password' => 'Sh0rt!', 'confirm' => 'Sh0rt!'],                   // < 8 chars
            ['password' => 'alllower123!', 'confirm' => 'alllower123!'],       // missing uppercase
            ['password' => 'ALLUPPER123!', 'confirm' => 'ALLUPPER123!'],       // missing lowercase
            ['password' => 'NoNumbersHere!', 'confirm' => 'NoNumbersHere!'],   // missing digit
            ['password' => 'NoSpecial1234', 'confirm' => 'NoSpecial1234'],     // missing special char
            ['password' => 'Password123', 'confirm' => 'Password123'],         // missing special char
            ['password' => 'Devika.rao@2026!', 'confirm' => 'Devika.rao@2026!'], // contains email local part
            ['password' => 'StrongPass#2026!', 'confirm' => 'Mismatch#2026!'], // mismatch confirmation
            ['password' => 'StrongPass#2026!', 'confirm' => ''],               // empty confirmation
        ];

        foreach ($invalidPasswords as $case) {
            $this->post('/register', [
                ...$basePayload,
                'password' => $case['password'],
                'password_confirmation' => $case['confirm'],
                'accept_legal' => true,
            ])->assertSessionHasErrors('password');
            $this->assertGuest();
        }

        // Valid strong password succeeds and authenticates
        $this->post('/register', [
            ...$basePayload,
            'password' => 'StrongPass#2026!',
            'password_confirmation' => 'StrongPass#2026!',
            'accept_legal' => true,
        ])->assertRedirect(route('student.dashboard', absolute: false));

        $this->assertAuthenticated();
        $created = User::where('email', 'devika.rao@example.com')->firstOrFail();
        $this->assertSame('919811122334', $created->phone_normalized);
    }
}
