<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\CourseCartItem;
use App\Models\Enrollment;
use App\Models\Page;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuditAndCartCheckoutTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_payment_model_hides_sensitive_internal_fields_from_client_serialization(): void
    {
        $student = User::factory()->create(['is_admin' => false, 'email_verified_at' => now()]);
        $course = Course::firstOrFail();

        $payment = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'offline',
            'payment_method_label' => 'NEFT',
            'amount' => 14999,
            'currency' => 'INR',
            'status' => 'pending_verification',
            'offline_reference' => 'UTR99998888777',
            'gateway_signature' => 'secret_hmac_signature_value',
            'proof_path' => 'lms/payment_proofs/secret-uuid.pdf',
            'proof_name' => 'receipt.pdf',
            'meta' => ['webhook_event' => 'internal_debug'],
        ]);

        $serialized = $payment->toArray();
        $this->assertArrayNotHasKey('proof_path', $serialized);
        $this->assertArrayNotHasKey('gateway_signature', $serialized);
        $this->assertArrayNotHasKey('meta', $serialized);
        $this->assertTrue($serialized['has_proof']);

        $this->actingAs($student)
            ->get('/student/payments')
            ->assertOk()
            ->assertDontSee('secret-uuid.pdf')
            ->assertDontSee('secret_hmac_signature_value')
            ->assertDontSee('internal_debug');
    }

    public function test_student_profile_rejects_unsafe_url_schemes_and_blocks_admin_mutations(): void
    {
        $student = User::factory()->create(['is_admin' => false, 'email_verified_at' => now()]);
        $admin = User::factory()->create(['is_admin' => true, 'email_verified_at' => now()]);

        $this->actingAs($student)
            ->patch('/student/profile', [
                'name' => 'Student Name',
                'email' => $student->email,
                'github_url' => 'javascript://evil.example/%0aalert(1)',
                'linkedin_url' => 'ftp://invalid.example/profile',
            ])
            ->assertSessionHasErrors(['github_url', 'linkedin_url']);

        $this->actingAs($admin)
            ->patch('/student/profile', [
                'name' => 'Admin Override Attempt',
                'email' => $admin->email,
            ])
            ->assertForbidden();

        $this->actingAs($admin)
            ->post('/student/projects', [
                'title' => 'Test Project',
                'summary' => 'Test Summary',
            ])
            ->assertForbidden();
    }

    public function test_seo_global_update_invalidates_public_settings_cache_and_draft_pages_stay_private(): void
    {
        $admin = User::factory()->create(['is_admin' => true, 'email_verified_at' => now()]);

        // Prime public_settings cache via home visit
        $this->get('/')->assertOk();
        $this->assertTrue(Cache::has('public_settings'));

        $this->actingAs($admin)
            ->put('/admin/seo/global', [
                'default_meta_title' => 'Updated SEO Brand Title',
                'default_meta_description' => 'Updated SEO description text.',
            ])
            ->assertRedirect();

        $this->assertFalse(Cache::has('public_settings'));
        $this->assertSame('Updated SEO Brand Title', Setting::getValue('default_meta_title'));

        // Drafting /about should make it return 404 publicly
        $aboutPage = Page::where('slug', 'about')->firstOrFail();
        $aboutPage->update(['status' => 'draft']);
        $this->get('/about')->assertNotFound();
    }

    public function test_guest_cart_handoff_abandoned_checkout_tracking_and_admin_conversion(): void
    {
        $course = Course::where('status', 'published')->firstOrFail();
        $course->update(['is_free' => false, 'price' => 24000, 'discount_price' => 19000]);

        Setting::setValue('razorpay_enabled', '1');
        Setting::setValue('razorpay_key_id', 'rzp_test_12345');
        Setting::setValue('razorpay_key_secret', 'rzp_secret_12345');
        Cache::forget('public_settings');

        // 1. Guest clicks "Add to Cart" -> session stores course and redirects to login
        $this->post("/cart/add/{$course->route_key}", ['source' => 'public_catalog'])
            ->assertRedirect(route('login', absolute: false));

        // 2. Student logs in -> queued guest cart automatically persists into CourseCartItem
        $student = User::factory()->create([
            'email' => 'cartstudent@example.com',
            'password' => Hash::make('StrongPass!2026'),
            'is_admin' => false,
            'email_verified_at' => now(),
        ]);

        $this->post('/login', [
            'email' => 'cartstudent@example.com',
            'password' => 'StrongPass!2026',
        ])->assertRedirect('/student/cart');

        $cartItem = CourseCartItem::where('user_id', $student->id)
            ->where('course_id', $course->id)
            ->firstOrFail();
        $this->assertSame(CourseCartItem::STATUS_IN_CART, $cartItem->status);
        $this->assertEquals(19000.0, $cartItem->amount);

        // 3. Student opens checkout -> status advances to checkout_started
        $this->actingAs($student)
            ->get("/student/courses/{$course->route_key}/checkout")
            ->assertOk();
        $this->assertSame(CourseCartItem::STATUS_CHECKOUT_STARTED, $cartItem->fresh()->status);

        // 4. Student dismisses/abandons Razorpay payment -> payment_abandoned logged
        $payment = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'razorpay',
            'amount' => 19000,
            'currency' => 'INR',
            'status' => 'created',
            'gateway_order_id' => 'order_abandon_01',
        ]);

        $this->actingAs($student)
            ->postJson('/student/razorpay/failed', [
                'payment_id' => $payment->id,
                'reason' => 'Closed Razorpay sheet before UPI confirmation.',
            ])
            ->assertOk();

        $abandoned = $cartItem->fresh();
        $this->assertSame(CourseCartItem::STATUS_PAYMENT_ABANDONED, $abandoned->status);
        $this->assertSame($payment->id, $abandoned->payment_id);
        $this->assertSame('Closed Razorpay sheet before UPI confirmation.', $abandoned->abandoned_reason);

        // 5. IDOR & Admin RBAC checks on Cart & Abandoned Checkouts
        $otherStudent = User::factory()->create(['is_admin' => false, 'email_verified_at' => now()]);
        $this->actingAs($otherStudent)->delete("/student/cart/{$cartItem->route_key}")->assertNotFound();
        $this->actingAs($student)->get('/admin/lms/cart-checkouts')->assertForbidden();

        // 6. Admin reviews Abandoned Carts, logs follow-up, and converts enrollment
        $admin = User::factory()->create(['is_admin' => true, 'email_verified_at' => now()]);
        $this->actingAs($admin)
            ->get('/admin/lms/cart-checkouts')
            ->assertOk()
            ->assertSee('cartstudent@example.com')
            ->assertSee($course->title);

        $this->actingAs($admin)
            ->patch("/admin/lms/cart-checkouts/{$cartItem->route_key}", [
                'follow_up_status' => 'contacted',
                'admin_notes' => 'Called student and shared installment schedule.',
            ])
            ->assertRedirect();

        $this->assertSame('contacted', $cartItem->fresh()->follow_up_status);

        $this->actingAs($admin)
            ->post("/admin/lms/cart-checkouts/{$cartItem->route_key}/enroll")
            ->assertRedirect();

        $this->assertSame(CourseCartItem::STATUS_CONVERTED, $cartItem->fresh()->status);
        $this->assertSame('recovered', $cartItem->fresh()->follow_up_status);
        $this->assertTrue(
            Enrollment::where('user_id', $student->id)->where('course_id', $course->id)->exists()
        );
    }
}
