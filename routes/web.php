<?php

use App\Http\Controllers\PublicController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\AdminPageController;
use App\Http\Controllers\AdminEventController;
use App\Http\Controllers\AdminInquiryController;
use App\Http\Controllers\AdminSettingController;
use App\Http\Controllers\AdminMenuController;
use App\Http\Controllers\AdminMediaController;
use App\Http\Controllers\AdminSecurityController;
use App\Http\Controllers\AdminSeoController;
use App\Http\Controllers\AdminProfileController;
use App\Http\Controllers\ProfileController;


use Illuminate\Support\Facades\Route;

// Public Frontend Routes
Route::get('/', [PublicController::class, 'home'])->name('home');
Route::get('/about', [PublicController::class, 'about'])->name('about');
Route::get('/contact', [PublicController::class, 'contact'])->name('contact');

// Rate-limit contact form to 5 submissions per minute per IP
Route::post('/contact/submit', [PublicController::class, 'submitInquiry'])
    ->name('contact.submit')
    ->middleware('throttle:5,1');

Route::get('/events', [PublicController::class, 'events'])->name('events.index');
Route::get('/events/{slug}', [PublicController::class, 'eventDetail'])->name('events.show');

// Public sitemap.xml (dynamic fallback if static file missing)
Route::get('/sitemap.xml', [AdminSeoController::class, 'serveSitemap'])->name('sitemap');

// Public robots.txt served dynamically from storage/app/ (bypasses public/ permission issues)
Route::get('/robots.txt', [AdminSeoController::class, 'getRobots'])->name('robots');

// Admin Panel Routes (Protected by Auth + Admin Role Check)
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    // Dashboard
    Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');

    // Pages Content Manager
    Route::get('/pages', [AdminPageController::class, 'index'])->name('pages.index');
    Route::get('/pages/create', [AdminPageController::class, 'create'])->name('pages.create');
    Route::post('/pages', [AdminPageController::class, 'store'])->name('pages.store');
    Route::get('/pages/{id}/edit', [AdminPageController::class, 'edit'])->name('pages.edit');
    Route::put('/pages/{id}', [AdminPageController::class, 'update'])->name('pages.update');
    Route::delete('/pages/{id}', [AdminPageController::class, 'destroy'])->name('pages.destroy');
    Route::post('/pages/{id}/restore', [AdminPageController::class, 'restore'])->name('pages.restore');
    Route::delete('/pages/{id}/force-delete', [AdminPageController::class, 'forceDelete'])->name('pages.forceDelete');
    Route::patch('/pages/{id}/seo', [AdminPageController::class, 'updateSeo'])->name('pages.updateSeo');

    // Events CRUD Manager
    Route::get('/events', [AdminEventController::class, 'index'])->name('events.index');
    Route::get('/events/create', [AdminEventController::class, 'create'])->name('events.create');
    Route::post('/events', [AdminEventController::class, 'store'])->name('events.store');
    Route::get('/events/{id}/edit', [AdminEventController::class, 'edit'])->name('events.edit');
    Route::put('/events/{id}', [AdminEventController::class, 'update'])->name('events.update');
    Route::delete('/events/{id}', [AdminEventController::class, 'destroy'])->name('events.destroy');

    // Contact Inquiries Manager
    Route::get('/inquiries', [AdminInquiryController::class, 'index'])->name('inquiries.index');
    Route::patch('/inquiries/{id}/read', [AdminInquiryController::class, 'markAsRead'])->name('inquiries.read');
    Route::delete('/inquiries/{id}', [AdminInquiryController::class, 'destroy'])->name('inquiries.destroy');

    // Global Settings Manager
    Route::get('/settings', [AdminSettingController::class, 'index'])->name('settings.index');
    Route::put('/settings', [AdminSettingController::class, 'update'])->name('settings.update');
    Route::post('/settings/test-smtp', [AdminSettingController::class, 'testSmtp'])->name('settings.testSmtp');

    // Menu Arrangements Manager
    Route::get('/menus', [AdminMenuController::class, 'index'])->name('menus.index');
    Route::put('/menus/{id}', [AdminMenuController::class, 'update'])->name('menus.update');

    // Media Library & Image Upload Manager
    Route::get('/media', [AdminMediaController::class, 'index'])->name('media.index');
    Route::post('/media/upload', [AdminMediaController::class, 'upload'])->name('media.upload');
    // Media delete endpoint with safe filename validation
    Route::delete('/media/{filename}', [AdminMediaController::class, 'destroy'])->name('media.destroy');

    // Security & Login Audit Manager
    Route::get('/security', [AdminSecurityController::class, 'index'])->name('security.index');
    Route::post('/security/block-ip', [AdminSecurityController::class, 'blockIp'])->name('security.blockIp');
    Route::post('/security/unblock-ip', [AdminSecurityController::class, 'unblockIp'])->name('security.unblockIp');

    // SEO & Sitemap Manager
    Route::get('/seo', [AdminSeoController::class, 'index'])->name('seo.index');
    Route::post('/seo/sitemap/generate', [AdminSeoController::class, 'generateSitemap'])->name('seo.sitemap.generate');
    Route::put('/seo/robots', [AdminSeoController::class, 'updateRobots'])->name('seo.robots');
    Route::put('/seo/global', [AdminSeoController::class, 'updateGlobalSeo'])->name('seo.global');
    Route::post('/seo/ping', [AdminSeoController::class, 'pingSitemap'])->name('seo.ping');

    // Admin Profile, Password & User Management
    Route::get('/profile', [AdminProfileController::class, 'index'])->name('profile.index');
    Route::patch('/profile', [AdminProfileController::class, 'updateProfile'])->name('profile.update');
    Route::put('/profile/password', [AdminProfileController::class, 'updatePassword'])->name('profile.password');
    Route::post('/profile/users', [AdminProfileController::class, 'storeAdmin'])->name('profile.users.store');
    Route::put('/profile/users/{id}/password', [AdminProfileController::class, 'updateAdminPassword'])->name('profile.users.password');
    Route::delete('/profile/users/{id}', [AdminProfileController::class, 'deleteAdmin'])->name('profile.users.destroy');
});

// Redirect legacy dashboard to new admin panel
Route::redirect('/dashboard', '/admin')->name('dashboard');

// Load authentication routes (disabled register but keeps login)
require __DIR__.'/auth.php';

// Dynamic Catch-all route for custom user-created pages (must be at the very bottom!)
Route::get('/{slug}', [PublicController::class, 'dynamicPage'])->name('page.dynamic');
