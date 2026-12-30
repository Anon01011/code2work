<?php

use App\Http\Controllers\AdminBlogController;
use App\Http\Controllers\AdminCartCheckoutController;
use App\Http\Controllers\AdminCertificateController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\AdminEventController;
use App\Http\Controllers\AdminInquiryController;
use App\Http\Controllers\AdminInstructorController;
use App\Http\Controllers\AdminLmsController;
use App\Http\Controllers\AdminMediaController;
use App\Http\Controllers\AdminMenuController;
use App\Http\Controllers\AdminPageController;
use App\Http\Controllers\AdminPaymentController;
use App\Http\Controllers\AdminProfileController;
use App\Http\Controllers\AdminReportController;
use App\Http\Controllers\AdminSecurityController;
use App\Http\Controllers\AdminSeoController;
use App\Http\Controllers\AdminSettingController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\PublicController;
use App\Http\Controllers\StudentCartController;
use App\Http\Controllers\StudentController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// ─── Public CODE2WORK Routes ─────────────────────────────────────────────────
Route::get('/', [PublicController::class, 'home'])->name('home');

// Programs
Route::get('/programs', [PublicController::class, 'programs'])->name('programs.index');
Route::get('/programs/{slug}', [PublicController::class, 'programs'])
    ->where('slug', '[a-z0-9\-]+')
    ->name('programs.show');

// Learning Experience
Route::get('/learning-experience', [PublicController::class, 'learningExperience'])->name('learning-experience.index');
Route::get('/learning-experience/{slug}', [PublicController::class, 'learningExperience'])
    ->where('slug', '[a-z0-9\-]+')
    ->name('learning-experience.show');

// Career Support
Route::get('/career-support', [PublicController::class, 'careerSupport'])->name('career-support.index');
Route::get('/career-support/{slug}', [PublicController::class, 'careerSupport'])
    ->where('slug', '[a-z0-9\-]+')
    ->name('career-support.show');

// Learning Resources
Route::get('/learning-resources', [PublicController::class, 'learningResources'])->name('learning-resources.index');
Route::get('/learning-resources/{slug}', [PublicController::class, 'learningResources'])
    ->where('slug', '[a-z0-9\-]+')
    ->name('learning-resources.show');

// Pricing & Scholarships, About, Blog, Contact
Route::get('/pricing-scholarships', [PublicController::class, 'pricingScholarships'])->name('pricing');
Route::get('/about', [PublicController::class, 'about'])->name('about');
Route::get('/blog', [PublicController::class, 'blog'])->name('blog.index');
Route::get('/blog/{slug}', [PublicController::class, 'blogDetail'])->name('blog.show');
Route::get('/contact', [PublicController::class, 'contact'])->name('contact');

// Rate-limit contact & newsletter submissions
Route::post('/contact/submit', [PublicController::class, 'submitInquiry'])
    ->name('contact.submit')
    ->middleware('throttle:5,1');

Route::post('/newsletter/subscribe', [PublicController::class, 'subscribeNewsletter'])
    ->name('newsletter.subscribe')
    ->middleware('throttle:10,1');

// Tech Workshops & Demo Days (Events)
Route::get('/events', [PublicController::class, 'events'])->name('events.index');
Route::get('/events/{slug}', [PublicController::class, 'eventDetail'])->name('events.show');
Route::post('/events/{slug}/register', [PublicController::class, 'registerEvent'])
    ->name('events.register')
    ->middleware('throttle:10,1');

// Public sitemap.xml & robots.txt
Route::get('/sitemap.xml', [AdminSeoController::class, 'serveSitemap'])->name('sitemap');
Route::get('/robots.txt', [AdminSeoController::class, 'getRobots'])->name('robots');

// Razorpay signed webhook receiver (server-to-server)
Route::post('/payments/razorpay/webhook', [PaymentController::class, 'razorpayWebhook'])
    ->middleware('throttle:120,1')
    ->name('payments.razorpay.webhook');

// Public Add-to-Cart & checkout deep-links
Route::post('/cart/add/{courseId}', [StudentCartController::class, 'addPublic'])
    ->middleware('throttle:30,1')
    ->name('cart.add');

Route::middleware(['auth', 'email.verified.optional'])->get('/checkout/course/{slug}', [PaymentController::class, 'checkoutBySlug'])
    ->where('slug', '[a-z0-9\-]+')
    ->name('checkout.course');

// ─── Student Portal Routes (Protected by Auth) ───────────────────────────────
Route::middleware(['auth', 'email.verified.optional'])->prefix('student')->name('student.')->group(function () {
    Route::get('/', [StudentController::class, 'dashboard'])->name('dashboard');
    Route::get('/cart', [StudentCartController::class, 'index'])->name('cart');
    Route::post('/cart/add/{courseId}', [StudentCartController::class, 'add'])
        ->middleware('throttle:30,1')
        ->name('cart.add');
    Route::delete('/cart/{id}', [StudentCartController::class, 'destroy'])
        ->name('cart.destroy');
    Route::get('/courses', [StudentController::class, 'courses'])->name('courses');
    Route::get('/courses/{courseId}', [StudentController::class, 'showCourse'])->name('courses.show');
    Route::get('/courses/{courseId}/checkout', [PaymentController::class, 'checkoutByCourseId'])->name('courses.checkout');
    Route::post('/courses/{courseId}/enroll', [StudentController::class, 'enroll'])->name('courses.enroll');
    Route::post('/courses/{courseId}/razorpay/order', [PaymentController::class, 'createRazorpayOrder'])
        ->middleware('throttle:12,1')
        ->name('courses.razorpay.order');
    Route::post('/razorpay/verify', [PaymentController::class, 'verifyRazorpay'])
        ->middleware('throttle:12,1')
        ->name('razorpay.verify');
    Route::post('/razorpay/failed', [PaymentController::class, 'markRazorpayFailed'])
        ->middleware('throttle:20,1')
        ->name('razorpay.failed');
    Route::post('/courses/{courseId}/offline-payment', [PaymentController::class, 'submitOfflinePayment'])
        ->middleware('throttle:10,1')
        ->name('courses.offlinePayment');
    Route::get('/payments', [PaymentController::class, 'studentHistory'])->name('payments');
    Route::get('/payments/{paymentId}/proof', [PaymentController::class, 'downloadStudentProof'])
        ->middleware('throttle:30,1')
        ->name('payments.proof');
    Route::get('/invoices/{invoiceId}', [PaymentController::class, 'viewInvoice'])->name('invoices.show');
    Route::get('/invoices/{invoiceId}/download', [PaymentController::class, 'downloadInvoice'])->name('invoices.download');
    Route::post('/courses/{courseId}/lessons/{lessonId}/toggle', [StudentController::class, 'toggleLesson'])->name('courses.lessons.toggle');
    Route::patch('/enrollments/{enrollmentId}/progress', [StudentController::class, 'updateCourseProgress'])->name('courses.progress');

    Route::get('/assignments', [StudentController::class, 'assignments'])->name('assignments');
    Route::get('/assignments/{id}/download', [StudentController::class, 'downloadAssignment'])->name('assignments.download');
    Route::post('/assignments/{assignmentId}/submit', [StudentController::class, 'submitAssignment'])->name('assignments.submit');
    Route::get('/submissions/{submissionId}/download', [StudentController::class, 'downloadSubmission'])->name('submissions.download');

    Route::get('/projects', [StudentController::class, 'projects'])->name('projects');
    Route::post('/projects', [StudentController::class, 'storeProject'])->name('projects.store');
    Route::put('/projects/{id}', [StudentController::class, 'updateProject'])->name('projects.update');

    Route::get('/materials', [StudentController::class, 'materials'])->name('materials');
    Route::get('/materials/{id}/download', [StudentController::class, 'downloadMaterial'])->name('materials.download');
    Route::post('/materials/{id}/toggle', [StudentController::class, 'toggleMaterial'])->name('materials.toggle');

    Route::get('/progress', [StudentController::class, 'progress'])->name('progress');
    Route::get('/certificates', [StudentController::class, 'certificates'])->name('certificates');
    Route::get('/certificates/{id}', [StudentController::class, 'showCertificate'])->name('certificates.show');

    Route::get('/profile', [StudentController::class, 'profile'])->name('profile');
    Route::patch('/profile', [StudentController::class, 'updateProfile'])->name('profile.update');
    Route::put('/profile/password', [StudentController::class, 'updatePassword'])->name('profile.password');
});

// ─── Admin Panel Routes (Protected by Auth + Admin Role Check) ───────────────
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::patch('/dashboard/preferences', [AdminController::class, 'updatePreferences'])->name('dashboard.preferences');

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

    // Blog Manager & Categories
    Route::get('/blog', [AdminBlogController::class, 'index'])->name('blog.index');
    Route::get('/blog/categories', [AdminBlogController::class, 'categories'])->name('blog.categories');
    Route::post('/blog/categories', [AdminBlogController::class, 'storeCategory'])->name('blog.categories.store');
    Route::put('/blog/categories/{id}', [AdminBlogController::class, 'updateCategory'])->name('blog.categories.update');
    Route::delete('/blog/categories/{id}', [AdminBlogController::class, 'destroyCategory'])->name('blog.categories.destroy');
    Route::get('/blog/create', [AdminBlogController::class, 'create'])->name('blog.create');
    Route::post('/blog', [AdminBlogController::class, 'store'])->name('blog.store');
    Route::get('/blog/{id}/edit', [AdminBlogController::class, 'edit'])->name('blog.edit');
    Route::put('/blog/{id}', [AdminBlogController::class, 'update'])->name('blog.update');
    Route::delete('/blog/{id}', [AdminBlogController::class, 'destroy'])->name('blog.destroy');

    // Events / Workshops CRUD Manager
    Route::get('/events', [AdminEventController::class, 'index'])->name('events.index');
    Route::get('/events/create', [AdminEventController::class, 'create'])->name('events.create');
    Route::post('/events', [AdminEventController::class, 'store'])->name('events.store');
    Route::get('/events/{id}/edit', [AdminEventController::class, 'edit'])->name('events.edit');
    Route::put('/events/{id}', [AdminEventController::class, 'update'])->name('events.update');
    Route::patch('/events/{id}/toggle-status', [AdminEventController::class, 'toggleStatus'])->name('events.toggleStatus');
    Route::post('/events/{id}/duplicate', [AdminEventController::class, 'duplicate'])->name('events.duplicate');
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
    Route::delete('/media/{filename}', [AdminMediaController::class, 'destroy'])->name('media.destroy');

    // Security & Login Audit Manager
    Route::get('/security', [AdminSecurityController::class, 'index'])->name('security.index');
    Route::post('/security/block-ip', [AdminSecurityController::class, 'blockIp'])->name('security.blockIp');
    Route::post('/security/unblock-ip', [AdminSecurityController::class, 'unblockIp'])->name('security.unblockIp');

    // ─── Admin LMS Suite (Students, Courses, Materials, Assignments & Grading) ──
    Route::prefix('lms')->name('lms.')->group(function () {
        Route::get('/students', [AdminLmsController::class, 'students'])->name('students');
        Route::get('/students/create', [AdminLmsController::class, 'createStudent'])->name('students.create');
        Route::post('/students', [AdminLmsController::class, 'storeStudent'])->name('students.store');
        Route::get('/students/{id}', [AdminLmsController::class, 'showStudent'])->name('students.show');
        Route::get('/students/{id}/edit', [AdminLmsController::class, 'editStudent'])->name('students.edit');
        Route::put('/students/{id}', [AdminLmsController::class, 'updateStudent'])->name('students.update');
        Route::delete('/students/{id}', [AdminLmsController::class, 'destroyStudent'])->name('students.destroy');
        Route::post('/students/{studentId}/enroll', [AdminLmsController::class, 'enrollStudent'])->name('students.enroll');
        Route::patch('/enrollments/{enrollmentId}', [AdminLmsController::class, 'updateEnrollmentProgress'])->name('enrollments.update');
        Route::delete('/enrollments/{enrollmentId}', [AdminLmsController::class, 'unenrollStudent'])->name('enrollments.destroy');
        Route::post('/students/{studentId}/certificate', [AdminLmsController::class, 'issueCertificate'])->name('students.certificate');
        Route::delete('/certificates/{certificateId}', [AdminLmsController::class, 'revokeCertificate'])->name('certificates.destroy');

        Route::get('/certificates', [AdminCertificateController::class, 'index'])->name('certificates.index');

        Route::get('/payments', [AdminPaymentController::class, 'index'])->name('payments.index');
        Route::post('/payments/manual', [AdminPaymentController::class, 'storeManual'])->name('payments.manual');
        Route::patch('/payments/{id}/approve', [AdminPaymentController::class, 'approve'])->name('payments.approve');
        Route::patch('/payments/{id}/reject', [AdminPaymentController::class, 'reject'])->name('payments.reject');
        Route::get('/payments/{id}/proof', [AdminPaymentController::class, 'downloadProof'])->name('payments.proof');
        Route::post('/payments/{id}/send-invoice', [AdminPaymentController::class, 'sendInvoice'])->name('payments.sendInvoice');
        Route::post('/payments/{id}/refund', [AdminPaymentController::class, 'refund'])->name('payments.refund');
        Route::get('/invoices/{invoiceId}', [AdminPaymentController::class, 'viewInvoice'])->name('invoices.show');
        Route::get('/invoices/{invoiceId}/download', [AdminPaymentController::class, 'downloadInvoice'])->name('invoices.download');
        Route::get('/installments', [AdminReportController::class, 'installments'])->name('installments.index');
        Route::post('/installments/remind', [AdminReportController::class, 'sendInstallmentReminder'])->name('installments.remind');
        Route::post('/installments/reminders/{id}/retry', [AdminReportController::class, 'retryInstallmentReminder'])->name('installments.reminders.retry');
        Route::get('/cart-checkouts', [AdminCartCheckoutController::class, 'index'])->name('cartCheckouts');
        Route::patch('/cart-checkouts/{id}', [AdminCartCheckoutController::class, 'update'])->name('cartCheckouts.update');
        Route::post('/cart-checkouts/{id}/send-reminder', [AdminCartCheckoutController::class, 'sendReminder'])->name('cartCheckouts.sendReminder');
        Route::post('/cart-checkouts/{id}/enroll', [AdminCartCheckoutController::class, 'convertEnroll'])->name('cartCheckouts.enroll');
        Route::delete('/cart-checkouts/{id}', [AdminCartCheckoutController::class, 'destroy'])->name('cartCheckouts.destroy');
        Route::get('/certificates/create', [AdminCertificateController::class, 'create'])->name('certificates.create');
        Route::post('/certificates/templates', [AdminCertificateController::class, 'storeTemplate'])->name('certificates.templates.store');
        Route::get('/certificates/templates/{id}/edit', [AdminCertificateController::class, 'editTemplate'])->name('certificates.templates.edit');
        Route::put('/certificates/templates/{id}', [AdminCertificateController::class, 'updateTemplate'])->name('certificates.templates.update');
        Route::patch('/certificates/templates/{id}/default', [AdminCertificateController::class, 'setDefaultTemplate'])->name('certificates.templates.default');
        Route::delete('/certificates/templates/{id}', [AdminCertificateController::class, 'destroyTemplate'])->name('certificates.templates.destroy');
        Route::get('/certificates/{id}/view', [AdminCertificateController::class, 'showCertificate'])->name('certificates.show');
        Route::post('/certificates/{id}/send-email', [AdminCertificateController::class, 'sendCertificateEmail'])->name('certificates.sendEmail');

        Route::get('/instructors', [AdminInstructorController::class, 'index'])->name('instructors');
        Route::get('/instructors/create', [AdminInstructorController::class, 'create'])->name('instructors.create');
        Route::post('/instructors', [AdminInstructorController::class, 'store'])->name('instructors.store');
        Route::get('/instructors/{id}/edit', [AdminInstructorController::class, 'edit'])->name('instructors.edit');
        Route::put('/instructors/{id}', [AdminInstructorController::class, 'update'])->name('instructors.update');
        Route::delete('/instructors/{id}', [AdminInstructorController::class, 'destroy'])->name('instructors.destroy');

        Route::get('/courses', [AdminLmsController::class, 'courses'])->name('courses');
        Route::get('/courses/create', [AdminLmsController::class, 'createCourse'])->name('courses.create');
        Route::post('/courses', [AdminLmsController::class, 'storeCourse'])->name('courses.store');
        Route::get('/courses/{id}', [AdminLmsController::class, 'showCourse'])->name('courses.show');
        Route::get('/courses/{id}/edit', [AdminLmsController::class, 'editCourse'])->name('courses.edit');
        Route::put('/courses/{id}', [AdminLmsController::class, 'updateCourse'])->name('courses.update');
        Route::patch('/courses/{id}/assign-instructor', [AdminLmsController::class, 'assignCourseInstructor'])->name('courses.assignInstructor');
        Route::delete('/courses/{id}', [AdminLmsController::class, 'destroyCourse'])->name('courses.destroy');

        Route::post('/courses/{courseId}/lessons', [AdminLmsController::class, 'storeLesson'])->name('courses.lessons.store');
        Route::put('/courses/{courseId}/lessons/{lessonId}', [AdminLmsController::class, 'updateLesson'])->name('courses.lessons.update');
        Route::patch('/courses/{courseId}/lessons/{lessonId}/reorder', [AdminLmsController::class, 'reorderLesson'])->name('courses.lessons.reorder');
        Route::delete('/courses/{courseId}/lessons/{lessonId}', [AdminLmsController::class, 'destroyLesson'])->name('courses.lessons.destroy');

        Route::get('/categories', [AdminLmsController::class, 'categories'])->name('categories');
        Route::post('/categories', [AdminLmsController::class, 'storeCategory'])->name('categories.store');
        Route::put('/categories/{id}', [AdminLmsController::class, 'updateCategory'])->name('categories.update');
        Route::delete('/categories/{id}', [AdminLmsController::class, 'destroyCategory'])->name('categories.destroy');
        Route::post('/course-meta-options', [AdminLmsController::class, 'storeCourseMetaOption'])->name('courseMetaOptions.store');

        Route::get('/materials', [AdminLmsController::class, 'materials'])->name('materials');
        Route::post('/materials/topics', [AdminLmsController::class, 'storeMaterialTopic'])->name('materials.topics.store');
        Route::delete('/materials/topics', [AdminLmsController::class, 'destroyMaterialTopic'])->name('materials.topics.destroy');
        Route::post('/materials', [AdminLmsController::class, 'storeMaterial'])->name('materials.store');
        Route::put('/materials/{id}', [AdminLmsController::class, 'updateMaterial'])->name('materials.update');
        Route::get('/materials/{id}/download', [AdminLmsController::class, 'downloadMaterial'])->name('materials.download');
        Route::delete('/materials/{id}', [AdminLmsController::class, 'destroyMaterial'])->name('materials.destroy');

        Route::get('/assignments', [AdminLmsController::class, 'assignments'])->name('assignments');
        Route::post('/assignments', [AdminLmsController::class, 'storeAssignment'])->name('assignments.store');
        Route::put('/assignments/{id}', [AdminLmsController::class, 'updateAssignment'])->name('assignments.update');
        Route::get('/assignments/{id}/download', [AdminLmsController::class, 'downloadAssignment'])->name('assignments.download');
        Route::delete('/assignments/{id}', [AdminLmsController::class, 'destroyAssignment'])->name('assignments.destroy');
        Route::get('/submissions/{submissionId}/download', [AdminLmsController::class, 'downloadSubmission'])->name('submissions.download');
        Route::patch('/submissions/{submissionId}/grade', [AdminLmsController::class, 'gradeSubmission'])->name('submissions.grade');
        Route::patch('/projects/{projectId}/review', [AdminLmsController::class, 'reviewProject'])->name('projects.review');
    });

    // SEO & Sitemap Manager
    Route::get('/reports', [AdminReportController::class, 'reports'])->name('reports.index');
    Route::get('/reports/export', [AdminReportController::class, 'exportCsv'])->name('reports.export');
    Route::post('/notifications/{id}/read', [AdminReportController::class, 'markNotificationRead'])->name('notifications.read');
    Route::post('/notifications/read-all', [AdminReportController::class, 'markAllNotificationsRead'])->name('notifications.readAll');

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

// Role-aware dashboard redirect
Route::middleware('auth')->get('/dashboard', function (Request $request) {
    return $request->user()->is_admin
        ? redirect()->route('admin.dashboard')
        : redirect()->route('student.dashboard');
})->name('dashboard');

// Load authentication routes
require __DIR__ . '/auth.php';

// Custom Admin Portal Routes (when custom_admin_slug is configured)
Route::get('/{adminSlug}', [\App\Http\Controllers\Auth\AdminAuthenticatedSessionController::class, 'redirectCustomRoot'])
    ->where('adminSlug', '[A-Za-z0-9\-_]+')
    ->name('admin.custom.root');

Route::middleware('guest')->group(function () {
    Route::get('/{adminSlug}/login', [\App\Http\Controllers\Auth\AdminAuthenticatedSessionController::class, 'createCustom'])
        ->where('adminSlug', '[A-Za-z0-9\-_]+')
        ->name('admin.custom.login');
    Route::post('/{adminSlug}/login', [\App\Http\Controllers\Auth\AdminAuthenticatedSessionController::class, 'storeCustom'])
        ->where('adminSlug', '[A-Za-z0-9\-_]+')
        ->middleware('throttle:10,1')
        ->name('admin.custom.login.store');
});


// Dynamic Catch-all route for custom user-created CMS pages (supports nested slugs)
Route::get('/{slug}', [PublicController::class, 'dynamicPage'])
    ->where('slug', '^(?!admin|student|api|login|logout|register|password|verify-email|confirm-password|up).*$')
    ->name('page.dynamic');
