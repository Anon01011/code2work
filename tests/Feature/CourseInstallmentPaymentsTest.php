<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\CourseCategory;
use App\Models\Enrollment;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\User;
use App\Services\InstallmentPlanService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CourseInstallmentPaymentsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_duration_recommendations_and_admin_course_installment_validation(): void
    {
        $service = app(InstallmentPlanService::class);
        $recShort = $service->recommendPlanForDuration('4 Weeks');
        $recMid = $service->recommendPlanForDuration('12 Weeks');
        $recLong = $service->recommendPlanForDuration('24 Weeks');

        $this->assertSame(2, $recShort['count']);
        $this->assertSame(3, $recMid['count']);
        $this->assertSame(6, $recLong['count']);

        $admin = User::factory()->create(['is_admin' => true, 'email_verified_at' => now()]);
        $cat = CourseCategory::first();

        // Invalid custom split (sum does not equal 24000) is rejected
        $this->actingAs($admin)
            ->post('/admin/lms/courses', [
                'title' => 'Cloud Architecture Bootcamp',
                'course_category_id' => $cat?->id,
                'category' => $cat?->name ?: 'Cloud Engineering',
                'level' => 'Intermediate',
                'duration' => '12 Weeks',
                'description' => 'Hands-on cloud systems track.',
                'instructor_name' => 'Lead Architect',
                'total_lessons' => 18,
                'is_free' => false,
                'price' => 24000,
                'status' => 'published',
                'allow_installments' => true,
                'installment_count' => 3,
                'installment_frequency' => 'monthly',
                'installment_plan_json' => [
                    ['label' => 'Seat Deposit', 'amount' => 5000, 'due_days' => 0],
                    ['label' => 'Midterm', 'amount' => 5000, 'due_days' => 30],
                    ['label' => 'Final', 'amount' => 5000, 'due_days' => 60],
                ],
            ])
            ->assertSessionHasErrors(['installment_plan_json']);

        // Valid custom split totaling exact effective price persists cleanly
        $this->actingAs($admin)
            ->post('/admin/lms/courses', [
                'title' => 'Cloud Architecture Bootcamp',
                'course_category_id' => $cat?->id,
                'category' => $cat?->name ?: 'Cloud Engineering',
                'level' => 'Intermediate',
                'duration' => '12 Weeks',
                'description' => 'Hands-on cloud systems track.',
                'instructor_name' => 'Lead Architect',
                'total_lessons' => 18,
                'is_free' => false,
                'price' => 24000,
                'status' => 'published',
                'allow_installments' => true,
                'installment_count' => 3,
                'installment_frequency' => 'custom_days',
                'installment_interval_days' => 25,
                'installment_plan_json' => [
                    ['label' => 'Seat Deposit', 'amount' => 10000, 'due_days' => 0],
                    ['label' => 'Phase 2', 'amount' => 7000, 'due_days' => 25],
                    ['label' => 'Final Phase', 'amount' => 7000, 'due_days' => 50],
                ],
            ])
            ->assertRedirect();

        $created = Course::where('title', 'Cloud Architecture Bootcamp')->firstOrFail();
        $this->assertTrue($created->allow_installments);
        $this->assertSame(3, $created->installment_count);
        $this->assertSame('custom_days', $created->installment_frequency);
        $this->assertSame(25, $created->installment_interval_days);
        $this->assertCount(3, $created->installment_plan_json);
    }

    public function test_admin_can_update_global_installment_policy_and_enforce_course_restrictions(): void
    {
        $admin = User::factory()->create(['is_admin' => true, 'email_verified_at' => now()]);
        $student = User::factory()->create(['is_admin' => false, 'email_verified_at' => now()]);

        Setting::setValue('razorpay_enabled', '1');
        Setting::setValue('razorpay_key_id', 'rzp_test_install01');
        Setting::setValue('razorpay_key_secret', 'rzp_secret_install01');

        $course = Course::where('status', 'published')->firstOrFail();
        $course->update([
            'is_free' => false,
            'price' => 18000,
            'discount_price' => null,
            'allow_installments' => false,
        ]);

        // Course-specific installments OFF -> student cannot create installment order
        $this->actingAs($student)
            ->postJson("/student/courses/{$course->route_key}/razorpay/order", [
                'payment_mode' => 'installment',
            ])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Installment payments are not enabled for this course.');

        // Enable course installments, but disable global switch in Settings
        $course->update(['allow_installments' => true, 'installment_count' => 3, 'installment_frequency' => 'monthly']);

        $this->actingAs($admin)
            ->put('/admin/settings', [
                'site_name' => 'CODE2WORK',
                'site_tagline' => 'From Code to Career',
                'contact_email' => 'admissions@code2work.io',
                'contact_phone' => '+1 (800) 555-0248',
                'default_meta_title' => '{site_name} | Career LMS',
                'default_meta_description' => 'LMS platform',
                'default_meta_keywords' => 'lms, engineering',
                'allow_installment_payments' => '0',
                'installment_default_interval' => 'biweekly',
                'installment_unlock_policy' => 'on_full_payment',
                'installment_grace_days' => '10',
            ])
            ->assertRedirect();

        $this->assertSame('0', Setting::getValue('allow_installment_payments'));
        $this->assertSame('biweekly', Setting::getValue('installment_default_interval'));
        $this->assertSame('on_full_payment', Setting::getValue('installment_unlock_policy'));
        $this->assertSame('10', Setting::getValue('installment_grace_days'));

        // Global master toggle OFF blocks installment checkout even if course flag is ON
        $this->actingAs($student)
            ->postJson("/student/courses/{$course->route_key}/razorpay/order", [
                'payment_mode' => 'installment',
            ])
            ->assertStatus(422);
    }

    public function test_razorpay_multi_installment_checkout_verifies_authoritative_tranches_and_remaining_balance(): void
    {
        Mail::fake();
        Http::fake([
            'https://api.razorpay.com/v1/orders' => Http::sequence()
                ->push(['id' => 'order_inst_001', 'amount' => 1000000, 'currency' => 'INR', 'receipt' => 'R1'], 200)
                ->push(['id' => 'order_inst_002', 'amount' => 1000000, 'currency' => 'INR', 'receipt' => 'R2'], 200),
        ]);

        Setting::setValue('allow_installment_payments', '1');
        Setting::setValue('installment_unlock_policy', 'on_first_payment');
        Setting::setValue('razorpay_enabled', '1');
        Setting::setValue('razorpay_key_id', 'rzp_test_key_inst');
        Setting::setValue('razorpay_key_secret', 'rzp_secret_key_inst');

        $student = User::factory()->create(['is_admin' => false, 'email_verified_at' => now()]);
        $course = Course::where('status', 'published')->firstOrFail();
        $course->update([
            'is_free' => false,
            'price' => 20000,
            'discount_price' => null,
            'allow_installments' => true,
            'installment_count' => 2,
            'installment_frequency' => 'monthly',
            'installment_plan_json' => null,
        ]);

        // 1. Checkout page exposes installment schedule
        $this->actingAs($student)
            ->get("/student/courses/{$course->route_key}/checkout")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Student/Checkout')
                ->where('installmentPlan.enabled', true)
                ->where('installmentPlan.count', 2)
                ->where('installmentPlan.first_installment_amount', fn ($v) => abs((float) $v - 10000) < 0.01)
            );

        // 2. Initiate Installment #1 Razorpay Order
        $res1 = $this->actingAs($student)
            ->postJson("/student/courses/{$course->route_key}/razorpay/order", ['payment_mode' => 'installment'])
            ->assertOk()
            ->json();

        $payment1 = Payment::findOrFail($res1['payment_id']);
        $this->assertSame('installment', $payment1->payment_plan);
        $this->assertSame(1, $payment1->installment_number);
        $this->assertSame(2, $payment1->total_installments);
        $this->assertEquals(10000.0, (float) $payment1->amount);

        // Verify Installment #1 signature -> unlocks classroom under 'on_first_payment'
        $sig1 = hash_hmac('sha256', 'order_inst_001|pay_inst_001', 'rzp_secret_key_inst');
        $this->actingAs($student)
            ->postJson('/student/razorpay/verify', [
                'payment_id' => $payment1->id,
                'razorpay_order_id' => 'order_inst_001',
                'razorpay_payment_id' => 'pay_inst_001',
                'razorpay_signature' => $sig1,
            ])
            ->assertOk();

        $this->assertTrue(Enrollment::where('user_id', $student->id)->where('course_id', $course->id)->exists());

        // 3. Student still owes 10,000 -> checkout allows paying Installment #2
        $res2 = $this->actingAs($student)
            ->postJson("/student/courses/{$course->route_key}/razorpay/order", ['payment_mode' => 'installment'])
            ->assertOk()
            ->json();

        $payment2 = Payment::findOrFail($res2['payment_id']);
        $this->assertSame(2, $payment2->installment_number);
        $this->assertEquals(10000.0, (float) $payment2->amount);

        $sig2 = hash_hmac('sha256', 'order_inst_002|pay_inst_002', 'rzp_secret_key_inst');
        $this->actingAs($student)
            ->postJson('/student/razorpay/verify', [
                'payment_id' => $payment2->id,
                'razorpay_order_id' => 'order_inst_002',
                'razorpay_payment_id' => 'pay_inst_002',
                'razorpay_signature' => $sig2,
            ])
            ->assertOk();

        // Full balance settled -> next order rejected
        $this->actingAs($student)
            ->postJson("/student/courses/{$course->route_key}/razorpay/order", ['payment_mode' => 'remaining'])
            ->assertStatus(422);

        $this->actingAs($student)
            ->get('/student/payments')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('stats.totalPaidAmount', fn ($v) => abs((float) $v - 20000) < 0.01)
                ->where('stats.totalRemainingBalance', fn ($v) => abs((float) $v) < 0.01)
            );
    }

    public function test_offline_installment_respects_unlock_on_full_payment_policy(): void
    {
        Mail::fake();
        $admin = User::factory()->create(['is_admin' => true, 'email_verified_at' => now()]);
        $student = User::factory()->create(['is_admin' => false, 'email_verified_at' => now()]);

        Setting::setValue('allow_installment_payments', '1');
        Setting::setValue('installment_unlock_policy', 'on_full_payment');
        Setting::setValue('offline_payment_enabled', '1');
        Setting::setValue('offline_require_proof', '0');

        $course = Course::where('status', 'published')->firstOrFail();
        $course->update([
            'is_free' => false,
            'price' => 15000,
            'discount_price' => null,
            'allow_installments' => true,
            'installment_count' => 2,
            'installment_frequency' => 'biweekly',
            'installment_plan_json' => null,
        ]);

        // Submit Installment #1 via Offline Bank Transfer
        $this->actingAs($student)
            ->post("/student/courses/{$course->route_key}/offline-payment", [
                'payment_mode' => 'installment',
                'offline_reference' => 'UTR-INST-101',
            ])
            ->assertRedirect(route('student.payments', absolute: false));

        $p1 = Payment::where('offline_reference', 'UTR-INST-101')->firstOrFail();
        $this->assertEquals(7500.0, (float) $p1->amount);
        $this->assertSame('installment', $p1->payment_plan);

        // Admin approves Installment #1 -> paid recorded, but enrollment remains locked under 'on_full_payment'
        $this->actingAs($admin)
            ->patch("/admin/lms/payments/{$p1->route_key}/approve")
            ->assertRedirect();

        $this->assertSame('paid', $p1->fresh()->status);
        $this->assertFalse(Enrollment::where('user_id', $student->id)->where('course_id', $course->id)->exists());

        // Student submits Installment #2 -> balance complete -> enrollment unlocks upon approval
        $this->actingAs($student)
            ->post("/student/courses/{$course->route_key}/offline-payment", [
                'payment_mode' => 'installment',
                'offline_reference' => 'UTR-INST-102',
            ])
            ->assertRedirect(route('student.payments', absolute: false));

        $p2 = Payment::where('offline_reference', 'UTR-INST-102')->firstOrFail();
        $this->assertEquals(7500.0, (float) $p2->amount);
        $this->assertSame(2, $p2->installment_number);

        $this->actingAs($admin)
            ->patch("/admin/lms/payments/{$p2->route_key}/approve")
            ->assertRedirect();

        $this->assertTrue(Enrollment::where('user_id', $student->id)->where('course_id', $course->id)->exists());
    }
}
