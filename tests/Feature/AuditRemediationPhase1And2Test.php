<?php

namespace Tests\Feature;

use App\Mail\CourseCompletionCertificateMail;
use App\Mail\PaymentInvoiceMail;
use App\Models\AdminAuditLog;
use App\Models\Certificate;
use App\Models\Course;
use App\Models\CourseLesson;
use App\Models\Enrollment;
use App\Models\LearningMaterial;
use App\Models\LessonProgress;
use App\Models\MaterialProgress;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\User;
use App\Support\OpaqueId;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class AuditRemediationPhase1And2Test extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\DatabaseSeeder::class);
    }

    public function test_email_links_use_opaque_route_keys_instead_of_raw_ids(): void
    {
        $student = User::where('email', 'student@code2work.io')->firstOrFail();
        $course = Course::firstOrFail();
        $enrollment = Enrollment::firstOrCreate(
            ['user_id' => $student->id, 'course_id' => $course->id],
            ['progress_percent' => 100, 'completed_lessons' => 1, 'status' => 'completed']
        );

        $payment = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'enrollment_id' => $enrollment->id,
            'gateway' => 'razorpay',
            'amount' => 4999,
            'currency' => 'INR',
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        $invoiceHtml = (new PaymentInvoiceMail($payment->load(['user', 'course'])))->render();
        $this->assertStringContainsString('/student/courses/' . $course->route_key, $invoiceHtml);
        $this->assertStringNotContainsString('/student/courses/' . $course->id . '"', $invoiceHtml);

        $certificate = Certificate::create([
            'user_id' => $student->id,
            'course_id' => $course->id,
            'certificate_code' => 'C2W-MAILTEST1',
            'title' => $course->title . ' — Verified Completion',
            'issued_at' => now(),
        ]);

        $certHtml = (new CourseCompletionCertificateMail($certificate->load(['user', 'course'])))->render();
        $this->assertStringContainsString('/student/certificates/' . $certificate->route_key, $certHtml);
        $this->assertStringNotContainsString('/student/certificates/' . $certificate->id . '"', $certHtml);

        // Clicking rendered route_key URLs succeeds for the owning student
        $this->actingAs($student)->get('/student/courses/' . $course->route_key)->assertOk();
        $this->actingAs($student)->get('/student/certificates/' . $certificate->route_key)->assertOk();
    }

    public function test_material_toggle_accepts_route_key_and_rejects_raw_numeric_id(): void
    {
        $student = User::where('email', 'student@code2work.io')->firstOrFail();
        $course = Course::firstOrFail();
        Enrollment::firstOrCreate(
            ['user_id' => $student->id, 'course_id' => $course->id],
            ['progress_percent' => 0, 'completed_lessons' => 0, 'status' => 'active']
        );

        $material = LearningMaterial::create([
            'course_id' => $course->id,
            'title' => 'Opaque Key Reading Guide',
            'topic' => 'Python',
            'type' => 'guide',
            'delivery_mode' => 'reading',
            'reading_content' => 'Test study guide content.',
            'duration_minutes' => 15,
            'description' => 'Reading mode material test.',
        ]);

        // Raw numeric ID fails closed with 404
        $this->actingAs($student)
            ->post('/student/materials/' . $material->id . '/toggle')
            ->assertNotFound();

        // Valid route_key succeeds and updates MaterialProgress
        $this->actingAs($student)
            ->post('/student/materials/' . $material->route_key . '/toggle')
            ->assertRedirect();

        $this->assertTrue(
            MaterialProgress::where('user_id', $student->id)
                ->where('learning_material_id', $material->id)
                ->value('is_completed')
        );
    }

    public function test_maintenance_mode_allows_razorpay_webhook_and_email_verification(): void
    {
        Setting::setValue('maintenance_mode', '1');
        Setting::setValue('razorpay_webhook_secret', 'whsec_maint_test_123');

        // Public pages still return 503
        $this->get('/')->assertStatus(503);

        // Signed Razorpay webhook bypasses 503 (verified via 200 JSON)
        $payload = json_encode([
            'event' => 'payment.captured',
            'payload' => ['payment' => ['entity' => ['order_id' => 'order_none', 'id' => 'pay_none']]],
        ]);
        $sig = hash_hmac('sha256', (string) $payload, 'whsec_maint_test_123');

        $this->call('POST', '/payments/razorpay/webhook', [], [], [], [
            'HTTP_X_RAZORPAY_SIGNATURE' => $sig,
            'CONTENT_TYPE' => 'application/json',
        ], (string) $payload)->assertOk();

        // Unauthenticated /verify-email redirects to login rather than 503
        $this->get('/verify-email')->assertRedirect();
    }

    public function test_sensitive_settings_are_encrypted_at_rest_and_transparently_decrypted(): void
    {
        Setting::setValue('smtp_password', 'EncryptedMailSecret!2026');

        $rawDbValue = DB::table('settings')->where('key', 'smtp_password')->value('value');
        $this->assertIsString($rawDbValue);
        $this->assertStringStartsWith('enc:', $rawDbValue);
        $this->assertStringNotContainsString('EncryptedMailSecret!2026', $rawDbValue);
        $this->assertSame('EncryptedMailSecret!2026', Setting::getValue('smtp_password'));
    }

    public function test_user_is_admin_cannot_be_mass_assigned_and_opaque_id_fails_closed(): void
    {
        $user = new User();
        $user->fill([
            'name' => 'Mass Assign Tester',
            'email' => 'massassign@example.com',
            'password' => bcrypt('StrongPass#2026!'),
            'is_admin' => true,
        ]);
        $user->save();

        $this->assertFalse((bool) $user->fresh()->is_admin);

        // OpaqueId rejects missing APP_KEY
        $originalKey = Config::get('app.key');
        Config::set('app.key', '');
        try {
            $this->expectException(\RuntimeException::class);
            OpaqueId::encode('user', 1);
        } finally {
            Config::set('app.key', $originalKey);
        }
    }

    public function test_peer_admin_password_reset_and_deletion_require_current_password_and_write_audit_logs(): void
    {
        $primaryAdmin = User::where('is_admin', true)->firstOrFail();
        $peerAdmin = User::factory()->create([
            'email' => 'peeradmin@code2work.io',
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);

        // Missing or wrong current_password fails validation
        $this->actingAs($primaryAdmin)
            ->put('/admin/profile/users/' . $peerAdmin->route_key . '/password', [
                'current_password' => 'wrong-pass',
                'password' => 'PeerNewPass#2026!',
                'password_confirmation' => 'PeerNewPass#2026!',
            ])
            ->assertSessionHasErrors('current_password');

        // Valid current_password updates peer password & logs audit event
        $this->actingAs($primaryAdmin)
            ->put('/admin/profile/users/' . $peerAdmin->route_key . '/password', [
                'current_password' => 'password',
                'password' => 'PeerNewPass#2026!',
                'password_confirmation' => 'PeerNewPass#2026!',
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('admin_audit_logs', [
            'action' => 'admin.peer_password_reset',
            'resource_label' => 'peeradmin@code2work.io',
        ]);

        // Delete requires valid current_password and logs deletion
        $this->actingAs($primaryAdmin)
            ->delete('/admin/profile/users/' . $peerAdmin->route_key, [
                'current_password' => 'wrong-pass',
            ])
            ->assertSessionHasErrors('current_password');

        $this->assertDatabaseHas('users', ['id' => $peerAdmin->id]);

        $this->actingAs($primaryAdmin)
            ->delete('/admin/profile/users/' . $peerAdmin->route_key, [
                'current_password' => 'password',
            ])
            ->assertRedirect();

        $this->assertDatabaseMissing('users', ['id' => $peerAdmin->id]);
        $this->assertDatabaseHas('admin_audit_logs', [
            'action' => 'admin.account_deleted',
            'resource_label' => 'peeradmin@code2work.io',
        ]);
    }

    public function test_admin_manual_progress_override_syncs_lesson_progress_and_issues_certificate(): void
    {
        Mail::fake();

        $admin = User::where('is_admin', true)->firstOrFail();
        $student = User::factory()->create(['is_admin' => false, 'email_verified_at' => now()]);
        $course = Course::firstOrFail();

        $lessons = CourseLesson::where('course_id', $course->id)
            ->where('is_published', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $this->assertGreaterThanOrEqual(2, $lessons->count());

        $enrollment = Enrollment::create([
            'user_id' => $student->id,
            'course_id' => $course->id,
            'progress_percent' => 0,
            'completed_lessons' => 0,
            'status' => 'active',
        ]);

        // Admin marks all published lessons completed
        $this->actingAs($admin)
            ->patch('/admin/lms/enrollments/' . $enrollment->route_key, [
                'completed_lessons' => $lessons->count(),
                'status' => 'completed',
            ])
            ->assertRedirect();

        $enrollment->refresh();
        $this->assertSame('completed', $enrollment->status);
        $this->assertSame(100, $enrollment->progress_percent);
        $this->assertSame(
            $lessons->count(),
            LessonProgress::where('user_id', $student->id)->where('is_completed', true)->count()
        );
        $this->assertDatabaseHas('certificates', [
            'user_id' => $student->id,
            'course_id' => $course->id,
        ]);
    }
}
