<?php

namespace Tests\Feature;

use App\Mail\MobileOtpMail;
use App\Models\Course;
use App\Models\Event;
use App\Models\MobileOtpCode;
use App\Models\Page;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AuthUxAndAdminEnhancementsTest extends TestCase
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

    public function test_email_otp_endpoints_are_forbidden_when_disabled(): void
    {
        Setting::updateOrCreate(['key' => 'enable_email_otp_login'], ['value' => '0']);

        $this->post('/login/email-otp/request', [
            'email' => 'student@example.com',
        ])->assertStatus(403);

        $this->post('/login/email-otp/verify', [
            'email' => 'student@example.com',
            'otp' => '123456',
        ])->assertStatus(403);
    }

    public function test_student_can_request_and_verify_single_use_email_otp_while_admin_is_excluded(): void
    {
        Mail::fake();

        $admin = User::factory()->create([
            'email' => 'admin@example.com',
            'is_admin' => true,
        ]);

        $student = User::factory()->create([
            'name' => 'Aarav Patel',
            'email' => 'aarav.otp@example.com',
            'is_admin' => false,
            'email_verified_at' => now(),
        ]);

        // Admin enables Email OTP login via Admin Settings
        $this->actingAs($admin)
            ->put('/admin/settings', $this->baseSettingsPayload([
                'enable_email_otp_login' => '1',
                'otp_expiry_minutes' => 10,
            ]))
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        auth()->logout();
        $this->assertEquals('1', Setting::getValue('enable_email_otp_login'));

        // Admin email stays ineligible & must not receive Email OTP
        $this->post('/login/email-otp/request', [
            'email' => 'admin@example.com',
        ])->assertRedirect();
        Mail::assertNothingSent();

        // Eligible student requests Email OTP
        $capturedOtp = null;
        $this->post('/login/email-otp/request', [
            'email' => 'aarav.otp@example.com',
        ])->assertRedirect();

        Mail::assertSent(MobileOtpMail::class, function (MobileOtpMail $mail) use ($student, &$capturedOtp) {
            $capturedOtp = $mail->otpCode;

            return $mail->hasTo($student->email)
                && $mail->otpMethod === 'email'
                && preg_match('/^\d{6}$/', $mail->otpCode) === 1;
        });

        $this->assertNotNull($capturedOtp);

        $otpRecord = MobileOtpCode::where('user_id', $student->id)
            ->where('channel', 'email')
            ->first();
        $this->assertNotNull($otpRecord);
        $this->assertNotEquals($capturedOtp, $otpRecord->code_hash);
        $this->assertTrue(Hash::check($capturedOtp, $otpRecord->code_hash));

        // Verify Email OTP signs student in and marks record consumed
        $this->post('/login/email-otp/verify', [
            'email' => 'aarav.otp@example.com',
            'otp' => $capturedOtp,
            'remember' => true,
        ])->assertRedirect(route('student.dashboard', absolute: false));

        $this->assertAuthenticatedAs($student);
        $otpRecord->refresh();
        $this->assertNotNull($otpRecord->consumed_at);

        // Replay of the already-used OTP fails
        auth()->logout();
        $this->post('/login/email-otp/verify', [
            'email' => 'aarav.otp@example.com',
            'otp' => $capturedOtp,
        ])->assertSessionHasErrors('otp');
        $this->assertGuest();
    }

    public function test_email_otp_invalidates_after_five_wrong_attempts(): void
    {
        Mail::fake();
        Setting::updateOrCreate(['key' => 'enable_email_otp_login'], ['value' => '1']);

        $student = User::factory()->create([
            'email' => 'brute@example.com',
            'is_admin' => false,
        ]);

        $capturedOtp = null;
        $this->post('/login/email-otp/request', [
            'email' => 'brute@example.com',
        ])->assertRedirect();

        Mail::assertSent(MobileOtpMail::class, function (MobileOtpMail $mail) use (&$capturedOtp) {
            $capturedOtp = $mail->otpCode;

            return true;
        });

        $wrongCode = $capturedOtp === '000000' ? '999999' : '000000';
        for ($i = 0; $i < 5; $i++) {
            $this->post('/login/email-otp/verify', [
                'email' => 'brute@example.com',
                'otp' => $wrongCode,
            ])->assertSessionHasErrors('otp');
        }

        // Now even the real OTP is burned
        $this->post('/login/email-otp/verify', [
            'email' => 'brute@example.com',
            'otp' => $capturedOtp,
        ])->assertSessionHasErrors('otp');
        $this->assertGuest();
    }

    public function test_registration_email_verification_toggle_enforces_verification_only_when_enabled(): void
    {
        Notification::fake();

        // 1. Default disabled ('0'): direct login & dashboard access without forced verification email
        Setting::updateOrCreate(['key' => 'require_email_verification'], ['value' => '0']);
        $this->post('/register', [
            'name' => 'No Verify Student',
            'email' => 'noverify@example.com',
            'password' => 'StrongPass#2026!',
            'password_confirmation' => 'StrongPass#2026!',
            'accept_legal' => true,
        ])->assertRedirect(route('student.dashboard', absolute: false));

        Notification::assertNothingSent();
        $this->get('/student')->assertOk();
        auth()->logout();

        // 2. Admin enables require_email_verification ('1')
        $admin = User::factory()->create(['is_admin' => true]);
        $this->actingAs($admin)
            ->put('/admin/settings', $this->baseSettingsPayload([
                'require_email_verification' => '1',
            ]))
            ->assertRedirect()
            ->assertSessionHasNoErrors();
        auth()->logout();

        $this->post('/register', [
            'name' => 'Verified Student',
            'email' => 'mustverify@example.com',
            'password' => 'StrongPass#2026!',
            'password_confirmation' => 'StrongPass#2026!',
            'accept_legal' => true,
        ])->assertRedirect(route('verification.notice', absolute: false));

        $newUser = User::where('email', 'mustverify@example.com')->firstOrFail();
        $this->assertNull($newUser->email_verified_at);
        Notification::assertSentTo($newUser, VerifyEmail::class);

        // Unverified student attempting /student is redirected to /verify-email
        $this->actingAs($newUser)
            ->get('/student')
            ->assertRedirect(route('verification.notice'));

        // Verify via signed URL -> gains access to /student
        $verifyUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => $newUser->id, 'hash' => sha1($newUser->getEmailForVerification())]
        );

        $this->actingAs($newUser)
            ->get($verifyUrl)
            ->assertRedirect('/student');

        $newUser->refresh();
        $this->assertNotNull($newUser->email_verified_at);

        $this->actingAs($newUser)
            ->get('/student')
            ->assertOk();
    }

    public function test_admin_can_customize_auth_login_and_register_appearance_safely(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        // Visiting admin pages list auto-provisions auth-login & auth-register templates
        $this->actingAs($admin)->get('/admin/pages')->assertOk();

        $loginPage = Page::where('slug', 'auth-login')->first();
        $this->assertNotNull($loginPage);

        // Admin saves custom animation preset, copy, and tries injecting javascript: image URI
        $this->actingAs($admin)
            ->put("/admin/pages/{$loginPage->route_key}", [
                'title' => 'Student Login UI',
                'wrapper_styles' => [
                    'bg_color' => '#1e1b4b',
                    'bg_gradient' => 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
                    'bg_image' => 'javascript:alert(1)',
                    'animation_preset' => 'aurora_wave',
                    'card_style' => 'glass',
                ],
                'blocks' => [
                    [
                        'id' => 'auth-login-hero',
                        'type' => 'auth_appearance',
                        'data' => [
                            'badge' => 'Cohort Portal',
                            'headline' => 'Sign In Now',
                            'subtitle' => 'Welcome back to your coding labs.',
                        ],
                    ],
                ],
            ])
            ->assertRedirect();

        $loginPage->refresh();
        $this->assertSame('#', $loginPage->wrapper_styles['bg_image'] ?? null);
        $this->assertSame('aurora_wave', $loginPage->wrapper_styles['animation_preset'] ?? null);

        auth()->logout();
        $this->get('/login')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/Login')
                ->where('authThemes.login.wrapper_styles.animation_preset', 'aurora_wave')
                ->where('authThemes.login.content.headline', 'Sign In Now')
            );
    }

    public function test_404_page_renders_with_errors_404_component(): void
    {
        $this->get('/this-lms-route-does-not-exist-404-check')
            ->assertStatus(404)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Errors/404')
                ->where('status', 404)
            );
    }

    public function test_opaque_route_keys_protect_all_record_urls_and_reject_sequential_ids(): void
    {
        $admin = User::where('is_admin', true)->firstOrFail();
        $student = User::where('is_admin', false)->firstOrFail();
        $course = Course::firstOrFail();
        $page = Page::where('slug', 'home')->firstOrFail();

        $this->assertNotSame((string) $course->id, $course->route_key);
        $this->assertSame(22, strlen($course->route_key));
        $this->assertFalse(ctype_digit($course->route_key));

        // Raw numeric IDs must fail with 404 across admin and student routes
        $this->actingAs($admin)->get("/admin/lms/courses/{$course->id}")->assertStatus(404);
        $this->actingAs($admin)->get("/admin/lms/courses/{$course->id}/edit")->assertStatus(404);
        $this->actingAs($admin)->get("/admin/lms/students/{$student->id}")->assertStatus(404);
        $this->actingAs($admin)->get("/admin/pages/{$page->id}/edit")->assertStatus(404);
        $this->actingAs($student)->get("/student/courses/{$course->id}")->assertStatus(404);

        // Cross-domain route_key tampering must also fail with 404
        $this->actingAs($admin)->get("/admin/lms/students/{$course->route_key}")->assertStatus(404);
        $this->actingAs($admin)->get("/admin/pages/{$course->route_key}/edit")->assertStatus(404);

        // Valid opaque route keys resolve normally
        $this->actingAs($admin)->get("/admin/lms/courses/{$course->route_key}")->assertOk();
        $this->actingAs($admin)->get("/admin/lms/students/{$student->route_key}")->assertOk();
        $this->actingAs($admin)->get("/admin/pages/{$page->route_key}/edit")->assertOk();
    }

    public function test_legal_compliance_pages_are_editable_toggleable_and_enforced_on_register(): void
    {
        $admin = User::where('is_admin', true)->firstOrFail();

        // 1. Seeded legal pages resolve publicly with 200 and >= 5 editable blocks
        foreach (['/terms-and-conditions', '/privacy-policy', '/refund-policy', '/refund-and-return-policy', '/cookie-policy'] as $url) {
            $this->get($url)->assertOk();
        }

        $termsPage = Page::where('slug', 'terms-and-conditions')->firstOrFail();
        $this->assertGreaterThanOrEqual(5, count($termsPage->blocks ?? []));

        // 2. Register shares legalPages prop and requires accept_legal when active
        $this->get('/register')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/Register')
                ->has('legalPages', 4)
            );

        $this->post('/register', [
            'name' => 'Unaccepted Policy User',
            'email' => 'unaccepted@example.com',
            'password' => 'StrongPass#2026!',
            'password_confirmation' => 'StrongPass#2026!',
        ])->assertSessionHasErrors('accept_legal');

        $this->post('/register', [
            'name' => 'Accepted Policy User',
            'email' => 'accepted@example.com',
            'password' => 'StrongPass#2026!',
            'password_confirmation' => 'StrongPass#2026!',
            'accept_legal' => true,
        ])->assertRedirect(route('student.dashboard', absolute: false));

        $acceptedUser = User::where('email', 'accepted@example.com')->firstOrFail();
        $this->assertNotNull($acceptedUser->legal_accepted_at);
        auth()->logout();

        // 3. Admin can edit Terms & Conditions inside Page Builder & changes reflect publicly
        $blocks = $termsPage->blocks;
        $blocks[0]['data']['title'] = 'Updated Terms & Student Agreement 2027';
        $this->actingAs($admin)
            ->put("/admin/pages/{$termsPage->route_key}", [
                'title' => 'Terms & Conditions',
                'slug' => 'terms-and-conditions',
                'status' => 'published',
                'blocks' => $blocks,
            ])
            ->assertRedirect();

        $this->get('/terms-and-conditions')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('page.blocks.0.data.title', 'Updated Terms & Student Agreement 2027')
            );

        // 4. Disabling a legal page in Admin Settings hides it everywhere and returns 404 publicly
        $this->actingAs($admin)
            ->put('/admin/settings', $this->baseSettingsPayload([
                'enable_terms_page' => '1',
                'enable_privacy_page' => '1',
                'enable_refund_page' => '0',
                'enable_cookie_page' => '0',
            ]))
            ->assertRedirect()
            ->assertSessionHasNoErrors();
        auth()->logout();

        $this->get('/refund-policy')->assertStatus(404);
        $this->get('/refund-and-return-policy')->assertStatus(404);
        $this->get('/cookie-policy')->assertStatus(404);
        $this->get('/terms-and-conditions')->assertOk();

        $this->get('/register')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('legalPages', 2)
            );

        // 5. Disabling all legal pages waives accept_legal requirement on Register
        $this->actingAs($admin)
            ->put('/admin/settings', $this->baseSettingsPayload([
                'enable_terms_page' => '0',
                'enable_privacy_page' => '0',
                'enable_refund_page' => '0',
                'enable_cookie_page' => '0',
            ]))
            ->assertRedirect();
        auth()->logout();

        $this->get('/terms-and-conditions')->assertStatus(404);
        $this->get('/privacy-policy')->assertStatus(404);

        $this->post('/register', [
            'name' => 'No Legal Toggle User',
            'email' => 'nolegal@example.com',
            'password' => 'StrongPass#2026!',
            'password_confirmation' => 'StrongPass#2026!',
        ])->assertRedirect(route('student.dashboard', absolute: false));
    }

    public function test_enhanced_events_admin_crud_duplicate_status_toggle_and_public_filtering(): void
    {
        $admin = User::where('is_admin', true)->firstOrFail();

        $this->actingAs($admin)
            ->post('/admin/events', [
                'title' => 'System Design & Distributed Caching Bootcamp',
                'event_type' => 'demo_day',
                'mode' => 'online',
                'description' => 'Live architecture deep dive covering Redis sharding and circuit breakers.',
                'event_date' => now()->addDays(15)->toDateString(),
                'event_time' => '8:00 PM – 9:30 PM IST',
                'location' => 'Zoom Engineering Stage',
                'price' => 499,
                'capacity' => 80,
                'speaker_name' => 'Arjun Nair',
                'speaker_role' => 'Principal Systems Engineer',
                'status' => 'published',
                'is_featured' => true,
                'registration_enabled' => true,
            ])
            ->assertRedirect(route('admin.events.index'));

        $event = Event::where('slug', 'system-design-distributed-caching-bootcamp')->firstOrFail();
        $this->assertSame('demo_day', $event->event_type);
        $this->assertSame('online', $event->mode);
        $this->assertTrue($event->is_featured);

        // Public events filtering & detail page work
        $this->get('/events?event_type=demo_day&mode=online')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Events')
                ->where('events.data.0.slug', $event->slug)
            );

        $this->get("/events/{$event->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/EventDetail')
                ->where('event.speaker_name', 'Arjun Nair')
            );

        // Duplicate event creates a draft copy
        $this->actingAs($admin)
            ->post("/admin/events/{$event->route_key}/duplicate")
            ->assertRedirect();

        $copy = Event::where('title', 'System Design & Distributed Caching Bootcamp (Copy)')->firstOrFail();
        $this->assertSame('draft', $copy->status);

        // Toggle status publishes & unpublishes
        $this->actingAs($admin)->patch("/admin/events/{$copy->route_key}/toggle-status")->assertRedirect();
        $this->assertSame('published', $copy->fresh()->status);

        // Closed registration blocks public RSVP
        $this->actingAs($admin)
            ->put("/admin/events/{$event->route_key}", [
                'title' => $event->title,
                'event_type' => 'demo_day',
                'mode' => 'online',
                'description' => $event->description,
                'event_date' => $event->event_date,
                'location' => $event->location,
                'status' => 'published',
                'registration_enabled' => false,
            ])
            ->assertRedirect(route('admin.events.index'));

        auth()->logout();
        $this->post("/events/{$event->slug}/register", [
            'name' => 'Late Attendee',
            'email' => 'late@example.com',
            'tickets' => 1,
        ])->assertSessionHasErrors('name');
    }
}
