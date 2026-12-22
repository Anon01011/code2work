<?php

namespace App\Http\Controllers;

use App\Models\BlockedIp;
use App\Models\Setting;
use App\Models\User;
use App\Rules\StrongPasswordNotEmail;
use App\Services\AdminAuditService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AdminProfileController extends Controller
{
    /**
     * Display the admin profile & user management page.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        // Fetch all admin accounts strictly
        $adminUsers = User::where('is_admin', true)
            ->orderBy('created_at', 'desc')
            ->select('id', 'name', 'email', 'is_admin', 'created_at', 'email_verified_at')
            ->get();

        // Security controls summary
        $securitySettings = [
            'max_login_attempts'       => Setting::getValue('max_login_attempts', '5'),
            'lockout_duration_minutes' => Setting::getValue('lockout_duration_minutes', '15'),
            'enable_honeypot_bot_trap' => Setting::getValue('enable_honeypot_bot_trap', '1'),
            'blocked_ips_count'        => BlockedIp::count(),
        ];

        return Inertia::render('Admin/AdminProfile', [
            'user'             => $user,
            'adminUsers'       => $adminUsers,
            'securitySettings' => $securitySettings,
        ]);
    }

    /**
     * Update current admin profile info (Name & Email).
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name'  => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique(User::class)->ignore($user->id)],
        ]);

        if ($user->email !== $validated['email']) {
            $user->email_verified_at = null;
        }

        $user->fill($validated);
        $user->save();

        AdminAuditService::log(
            'admin.profile_updated',
            "Updated own admin profile ({$user->email}).",
            'user',
            $user->route_key,
            $user->email
        );

        return back()->with('success', 'Admin profile information updated successfully.');
    }

    /**
     * Change current admin password.
     */
    public function updatePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password'         => ['required', new StrongPasswordNotEmail($request->user()?->email), 'confirmed'],
        ]);

        $request->user()->update([
            'password' => Hash::make($validated['password']),
        ]);

        AdminAuditService::log(
            'admin.password_changed',
            'Changed own administrator password.',
            'user',
            $request->user()->route_key,
            $request->user()->email
        );

        return back()->with('success', 'Your password has been changed successfully!');
    }

    /**
     * Create a new Admin user account.
     */
    public function storeAdmin(Request $request)
    {
        $normalizedEmail = strtolower(trim((string) $request->input('email', '')));
        $request->merge(['email' => $normalizedEmail]);

        $validated = $request->validate([
            'name'     => ['required', 'string', 'max:255'],
            'email'    => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
            'password' => ['required', new StrongPasswordNotEmail($normalizedEmail), 'confirmed'],
        ]);

        $newAdmin = new User([
            'name'     => $validated['name'],
            'email'    => $validated['email'],
            'password' => Hash::make($validated['password']),
        ]);
        $newAdmin->is_admin = true;
        $newAdmin->save();

        AdminAuditService::log(
            'admin.account_created',
            "Created administrator account '{$newAdmin->email}'.",
            'user',
            $newAdmin->route_key,
            $newAdmin->email
        );

        return back()->with('success', "New admin account '{$validated['name']}' created successfully.");
    }

    /**
     * Reset password for another admin user account (requires actor current password).
     */
    public function updateAdminPassword(Request $request, $id)
    {
        $resolvedId = User::resolveOpaqueId((string) $id);
        $targetUser = User::where('is_admin', true)->findOrFail($resolvedId);

        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password'         => ['required', new StrongPasswordNotEmail($targetUser->email), 'confirmed'],
        ]);

        $targetUser->update([
            'password' => Hash::make($validated['password']),
        ]);

        AdminAuditService::log(
            'admin.peer_password_reset',
            "Reset administrator password for '{$targetUser->email}'.",
            'user',
            $targetUser->route_key,
            $targetUser->email
        );

        return back()->with('success', "Password for admin '{$targetUser->name}' updated successfully.");
    }

    /**
     * Delete an admin account (requires actor current password; protects self & sole admin).
     */
    public function deleteAdmin(Request $request, $id)
    {
        $resolvedId = User::resolveOpaqueId((string) $id);
        $currentUser = $request->user();

        if ($resolvedId === (int)$currentUser->id) {
            return back()->withErrors(['user' => 'You cannot delete your own active admin account while logged in.']);
        }

        $targetUser = User::where('is_admin', true)->findOrFail($resolvedId);

        $request->validate([
            'current_password' => ['required', 'current_password'],
        ]);

        $totalAdmins = User::where('is_admin', true)->count();
        if ($totalAdmins <= 1) {
            return back()->withErrors(['user' => 'System protection: Cannot delete the primary sole admin account.']);
        }

        $targetEmail = $targetUser->email;
        $targetRouteKey = $targetUser->route_key;
        $targetName = $targetUser->name;
        $targetUser->delete();

        AdminAuditService::log(
            'admin.account_deleted',
            "Deleted administrator account '{$targetEmail}'.",
            'user',
            $targetRouteKey,
            $targetEmail
        );

        return back()->with('success', "Admin user '{$targetName}' deleted.");
    }
}
