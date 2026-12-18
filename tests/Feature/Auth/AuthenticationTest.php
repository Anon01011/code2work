<?php

namespace Tests\Feature\Auth;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_screen_can_be_rendered(): void
    {
        $response = $this->get('/login');

        $response->assertStatus(200);
    }

    public function test_students_can_authenticate_using_student_login_screen(): void
    {
        $user = User::factory()->create(['is_admin' => false]);

        $response = $this->post('/login', [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('student.dashboard', absolute: false));
    }

    public function test_admins_cannot_authenticate_via_student_login_screen(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        $response = $this->from('/login')->post('/login', [
            'email' => $admin->email,
            'password' => 'password',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors('email');
    }

    public function test_admins_authenticate_via_admin_login_screen(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        $this->get('/admin/login')->assertStatus(200);

        $response = $this->post('/admin/login', [
            'email' => $admin->email,
            'password' => 'password',
            'remember' => true,
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('admin.dashboard', absolute: false));
        $response->assertCookie(\Illuminate\Support\Facades\Auth::guard('web')->getRecallerName());
    }

    public function test_students_cannot_authenticate_via_admin_login_screen(): void
    {
        $student = User::factory()->create(['is_admin' => false]);

        $response = $this->from('/admin/login')->post('/admin/login', [
            'email' => $student->email,
            'password' => 'password',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors('email');
    }

    public function test_custom_admin_slug_and_secret_key_protect_admin_login(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        Setting::updateOrCreate(['key' => 'custom_admin_slug'], ['value' => 'vault-panel']);
        Setting::updateOrCreate(['key' => 'admin_login_key'], ['value' => 'topsecret99']);

        // Default admin paths are hidden with 404 when custom slug/key is enabled
        $this->get('/admin')->assertStatus(404);
        $this->get('/admin/login')->assertStatus(404);

        // Missing or wrong secret key on custom admin portal returns 404
        $this->get('/vault-panel/login')->assertStatus(404);
        $this->get('/vault-panel/login?secret=wrong')->assertStatus(404);

        // Valid custom slug + secret key sets HttpOnly HMAC cookie & strips secret query param on GET
        $secretRes = $this->get('/vault-panel/login?secret=topsecret99');
        $secretRes->assertRedirect('/vault-panel/login');
        $this->followingRedirects()->get('/vault-panel/login?secret=topsecret99')->assertStatus(200);
        $this->post('/vault-panel/login?secret=topsecret99', [
            'email' => $admin->email,
            'password' => 'password',
        ])->assertRedirect(route('admin.dashboard', absolute: false));

        $this->assertAuthenticatedAs($admin);
    }

    public function test_users_can_not_authenticate_with_invalid_password(): void
    {
        $user = User::factory()->create();

        $this->post('/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        $this->assertGuest();
    }

    public function test_users_can_logout(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/logout');

        $this->assertGuest();
        $response->assertRedirect('/');
    }
}
