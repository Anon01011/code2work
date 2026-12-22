<?php

namespace Tests\Feature\Auth;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Auth\Events\Verified;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;
use Symfony\Component\Mailer\Exception\TransportException;
use Tests\TestCase;

class EmailVerificationTest extends TestCase
{
    use RefreshDatabase;

    public function test_email_verification_screen_can_be_rendered(): void
    {
        $user = User::factory()->unverified()->create();

        $response = $this->actingAs($user)->get('/verify-email');

        $response->assertStatus(200);
    }

    public function test_email_can_be_verified(): void
    {
        $user = User::factory()->unverified()->create();

        Event::fake();

        $verificationUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => $user->id, 'hash' => sha1($user->email)]
        );

        $response = $this->actingAs($user)->get($verificationUrl);

        Event::assertDispatched(Verified::class);
        $this->assertTrue($user->fresh()->hasVerifiedEmail());
        $response->assertRedirect(route('dashboard', absolute: false).'?verified=1');
    }

    public function test_email_is_not_verified_with_invalid_hash(): void
    {
        $user = User::factory()->unverified()->create();

        $verificationUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => $user->id, 'hash' => sha1('wrong-email')]
        );

        $this->actingAs($user)->get($verificationUrl);

        $this->assertFalse($user->fresh()->hasVerifiedEmail());
    }

    public function test_verification_resend_and_registration_handle_smtp_transport_errors_gracefully(): void
    {
        $user = User::factory()->unverified()->create();

        Notification::shouldReceive('send')
            ->andThrow(new TransportException('535 5.7.0 Invalid credentials'));

        $this->actingAs($user)
            ->post('/email/verification-notification')
            ->assertRedirect()
            ->assertSessionHas('error');

        auth()->logout();
        Setting::updateOrCreate(['key' => 'require_email_verification'], ['value' => '1']);

        $this->post('/register', [
            'name' => 'Test Learner',
            'email' => 'learner-smtp-fallback@example.com',
            'password' => 'Str0ng!Pass#99',
            'password_confirmation' => 'Str0ng!Pass#99',
            'accept_legal' => '1',
        ])->assertRedirect(route('verification.notice', absolute: false))
          ->assertSessionHas('error');

        $this->assertDatabaseHas('users', ['email' => 'learner-smtp-fallback@example.com']);
    }
}
