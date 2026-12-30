<?php

namespace App\Http\Controllers;

use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\Certificate;
use App\Models\CertificateTemplate;
use App\Models\Course;
use App\Models\CourseCartItem;
use App\Models\CourseLesson;
use App\Models\Enrollment;
use App\Models\Event;
use App\Models\LearningMaterial;
use App\Models\LessonProgress;
use App\Models\MaterialProgress;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\StudentProject;
use App\Models\User;
use App\Rules\StrongPasswordNotEmail;
use App\Services\CartTrackingService;
use App\Services\InstallmentPlanService;
use App\Services\LmsFileService;
use App\Services\LmsProgressService;
use App\Support\OpaqueId;
use App\Support\PhoneHelper;
use App\Support\SqlHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class StudentController extends Controller
{
    /**
     * Student Portal Dashboard.
     */
    public function dashboard(Request $request)
    {
        $user = $request->user();

        $enrollments = Enrollment::with([
            'course' => function ($q) {
                $q->with('instructor:id,name,title,company')
                    ->withCount(['lessons as published_lessons_count' => fn ($lq) => $lq->where('is_published', true)]);
            },
            'currentLesson:id,title,module_title',
        ])
            ->where('user_id', $user->id)
            ->orderByDesc('last_accessed_at')
            ->orderByDesc('updated_at')
            ->get();

        $enrolledCourseIds = $enrollments->pluck('course_id')->all();

        $submissionsByAssignment = empty($enrolledCourseIds)
            ? collect()
            : AssignmentSubmission::where('user_id', $user->id)
                ->get()
                ->keyBy('assignment_id');

        $allAssignments = empty($enrolledCourseIds)
            ? collect()
            : Assignment::with('course:id,title')
                ->whereIn('course_id', $enrolledCourseIds)
                ->orderBy('due_date')
                ->get()
                ->map(function ($assignment) use ($submissionsByAssignment) {
                    $assignment->submission = $submissionsByAssignment->get($assignment->id);

                    return $assignment;
                });

        $upcomingAssignments = $allAssignments->take(5)->values();
        $pendingAssignmentsCount = $allAssignments->filter(fn ($a) => $a->submission === null)->count();

        $projects = StudentProject::with('course:id,title')
            ->where('user_id', $user->id)
            ->orderByDesc('updated_at')
            ->take(3)
            ->get();

        $certificates = Certificate::with('course:id,title')
            ->where('user_id', $user->id)
            ->orderByDesc('issued_at')
            ->get();

        $completedMaterialsCount = empty($enrolledCourseIds)
            ? 0
            : MaterialProgress::where('user_id', $user->id)
                ->where('is_completed', true)
                ->whereHas('learningMaterial', fn ($q) => $q->whereIn('course_id', $enrolledCourseIds))
                ->count();

        $totalMaterialsCount = empty($enrolledCourseIds)
            ? 0
            : LearningMaterial::whereIn('course_id', $enrolledCourseIds)->count();

        $totalLessonsAcrossEnrolled = (int) $enrollments->sum(fn ($e) => (int) ($e->course?->published_lessons_count ?? $e->course?->total_lessons ?? 0));
        $completedLessonsTotal = (int) $enrollments->sum(fn ($e) => (int) $e->completed_lessons);

        $pendingVerifications = Payment::where('user_id', $user->id)
            ->where('status', 'pending_verification')
            ->with('course:id,title,slug')
            ->get(['id', 'course_id', 'receipt_number', 'amount', 'currency', 'created_at']);

        $pendingCartCourseIds = CourseCartItem::where('user_id', $user->id)
            ->where('status', 'in_cart')
            ->whereNotIn('course_id', $enrolledCourseIds)
            ->pluck('course_id')
            ->unique();

        $pendingCoursesCount = $pendingVerifications->pluck('course_id')
            ->merge($pendingCartCourseIds)
            ->unique()
            ->count();

        $recentLessons = empty($enrolledCourseIds)
            ? collect()
            : LessonProgress::with(['lesson:id,course_id,title,module_title', 'lesson.course:id,title'])
                ->where('user_id', $user->id)
                ->whereHas('lesson', fn ($q) => $q->whereIn('course_id', $enrolledCourseIds))
                ->orderByDesc('completed_at')
                ->orderByDesc('last_viewed_at')
                ->take(6)
                ->get()
                ->map(fn ($lp) => [
                    'id' => $lp->id,
                    'lesson_title' => $lp->lesson?->title ?? 'Lesson',
                    'module_title' => $lp->lesson?->module_title,
                    'course_title' => $lp->lesson?->course?->title ?? 'Course',
                    'course_route_key' => $lp->lesson?->course?->route_key,
                    'is_completed' => (bool) $lp->is_completed,
                    'activity_at' => $lp->completed_at ?? $lp->last_viewed_at,
                ])
                ->values();

        $siteName = Setting::siteName();
        $upcomingEvents = Event::where('status', 'published')
            ->where('event_date', '>=', now()->toDateString())
            ->orderBy('event_date')
            ->take(4)
            ->get(['id', 'title', 'slug', 'event_type', 'mode', 'event_date', 'event_time', 'location'])
            ->map(function ($ev) use ($siteName) {
                $ev->title = str_ireplace('{site_name}', $siteName, (string) $ev->title);

                return $ev;
            });

        $avgProgress = $enrollments->count() > 0
            ? (int) round($enrollments->avg('progress_percent'))
            : 0;

        $activeCoursesCount = $enrollments->where('status', 'active')->count();
        $completedCoursesCount = $enrollments->where('status', 'completed')->count();

        // Installment Reminder Centre data derived strictly from verified Payment & Invoice records
        $currency = strtoupper(trim((string) Setting::getValue('payment_currency', 'INR')) ?: 'INR');
        $installmentService = app(\App\Services\InstallmentPlanService::class);
        $paidCourseIds = Payment::where('user_id', $user->id)
            ->whereIn('status', ['paid', 'pending_verification'])
            ->pluck('course_id')
            ->unique();

        $installmentCourses = $paidCourseIds->isEmpty()
            ? collect()
            : Course::whereIn('id', $paidCourseIds)->get();

        $installmentItems = collect();
        $totalOutstanding = 0.0;
        $nextDueOverall = null;

        foreach ($installmentCourses as $ic) {
            $summary = $installmentService->studentCoursePaymentSummary($user->id, $ic);
            if (! ($summary['is_installment_enrollment'] ?? false) && ($summary['remaining_balance'] ?? 0) <= 0) {
                continue;
            }
            $totalOutstanding += (float) ($summary['remaining_balance'] ?? 0);
            $next = $summary['next_installment'] ?? null;
            if ($next) {
                $isPendingVerify = ($next['status'] ?? '') === 'pending_verification';
                $installmentItems->push([
                    'course_id' => $ic->id,
                    'course_route_key' => $ic->route_key,
                    'course_title' => $ic->title,
                    'installment_number' => $next['number'],
                    'total_installments' => $summary['total_installments_count'] ?? 1,
                    'amount_due' => (float) $next['amount_due'],
                    'due_date' => $next['due_date'] ?? null,
                    'status' => $next['status'] ?? 'upcoming',
                    'is_pending_verification' => $isPendingVerify,
                    'is_overdue' => ! $isPendingVerify && (bool) ($next['is_overdue'] ?? false),
                    'is_due_today' => ! $isPendingVerify && (($next['due_date'] ?? null) === now()->toDateString()),
                    'days_overdue' => ! $isPendingVerify ? (int) ($next['days_overdue'] ?? 0) : 0,
                    'remaining_balance' => (float) $summary['remaining_balance'],
                    'currency' => (string) ($summary['currency'] ?? $currency),
                ]);
                if ($nextDueOverall === null || (($next['due_date'] ?? '9999-12-31') < $nextDueOverall)) {
                    $nextDueOverall = $next['due_date'] ?? null;
                }
            }
        }

        $recentInvoices = \App\Models\Invoice::with('course:id,title')
            ->where('user_id', $user->id)
            ->orderByDesc('issued_at')
            ->orderByDesc('id')
            ->limit(6)
            ->get()
            ->map(fn ($inv) => [
                'route_key' => $inv->route_key,
                'invoice_number' => $inv->invoice_number,
                'course_title' => $inv->course?->title ?? 'Course',
                'status' => $inv->status,
                'type' => $inv->invoice_type,
                'currency' => $inv->currency,
                'amount' => (float) $inv->current_amount,
                'is_receipt' => $inv->status === 'paid' && $inv->invoice_type !== 'credit_note',
                'issued_at' => $inv->issued_at?->toDateString(),
            ])
            ->values();

        $recentReminders = \App\Models\InstallmentReminderLog::with('course:id,title')
            ->where('user_id', $user->id)
            ->where('delivery_status', 'sent')
            ->orderByDesc('sent_at')
            ->limit(6)
            ->get()
            ->map(fn ($rl) => [
                'id' => $rl->id,
                'course_title' => $rl->course?->title ?? 'Course',
                'installment_number' => $rl->installment_number,
                'reminder_type' => $rl->reminder_type,
                'sent_at' => $rl->sent_at?->toDateString(),
            ])
            ->values();

        return Inertia::render('Student/Dashboard', [
            'enrollments' => $enrollments,
            'upcomingAssignments' => $upcomingAssignments,
            'projects' => $projects,
            'certificates' => $certificates->take(4)->values(),
            'recentLessons' => $recentLessons,
            'pendingVerifications' => $pendingVerifications,
            'upcomingEvents' => $upcomingEvents,
            'installmentCenter' => [
                'currency' => $currency,
                'totalOutstanding' => round($totalOutstanding, 2),
                'nextDueDate' => $nextDueOverall,
                'dueItems' => $installmentItems->values(),
                'recentInvoices' => $recentInvoices,
                'recentReminders' => $recentReminders,
            ],
            'stats' => [
                'enrolledCourses' => $enrollments->count(),
                'activeCourses' => $activeCoursesCount,
                'completedCourses' => $completedCoursesCount,
                'pendingCourses' => $pendingCoursesCount,
                'avgProgress' => $avgProgress,
                'completedLessons' => $completedLessonsTotal,
                'totalLessons' => $totalLessonsAcrossEnrolled,
                'completedMaterials' => $completedMaterialsCount,
                'totalMaterials' => $totalMaterialsCount,
                'pendingAssignments' => $pendingAssignmentsCount,
                'certificatesCount' => $certificates->count(),
                'activeProjects' => StudentProject::where('user_id', $user->id)->count(),
            ],
        ]);
    }

    /**
     * Student My Courses view.
     */
    public function courses(Request $request)
    {
        $user = $request->user();

        $enrollments = Enrollment::with([
            'course' => fn ($q) => $q->with('instructor:id,name,title,company,avatar_url')
                ->withCount(['lessons as published_lessons_count' => fn ($lq) => $lq->where('is_published', true)]),
            'currentLesson:id,course_id,title,module_name,lesson_type,duration_minutes',
        ])
            ->where('user_id', $user->id)
            ->orderByDesc('enrolled_at')
            ->get();

        $certificatesByCourse = Certificate::where('user_id', $user->id)
            ->pluck('id', 'course_id')
            ->all();

        $enrollments->each(function ($en) use ($certificatesByCourse, $user) {
            $en->certificate_id = $certificatesByCourse[$en->course_id] ?? null;
            $en->certificate_route_key = isset($certificatesByCourse[$en->course_id])
                ? OpaqueId::encode('certificate', (int) $certificatesByCourse[$en->course_id])
                : null;
            $en->installment_summary = $en->course
                ? app(InstallmentPlanService::class)->studentCoursePaymentSummary($user->id, $en->course)
                : null;
        });

        $enrolledIds = $enrollments->pluck('course_id')->all();

        $canSelfEnroll = Setting::getValue('allow_student_self_enroll', '0') === '1';
        $allowInstallmentsGlobal = Setting::getValue('allow_installment_payments', '1') === '1';
        $razorpayReady = Setting::getValue('razorpay_enabled', '0') === '1'
            && trim((string) Setting::getValue('razorpay_key_id', '')) !== ''
            && trim((string) Setting::getValue('razorpay_key_secret', '')) !== '';
        $offlineEnabled = Setting::getValue('offline_payment_enabled', '1') === '1';
        $gatewayCheckoutEnabled = $razorpayReady || $offlineEnabled;

        $installmentService = app(InstallmentPlanService::class);
        $availableCourses = ($canSelfEnroll || $gatewayCheckoutEnabled)
            ? Course::with('instructor:id,name,title,company,avatar_url')
                ->withCount(['lessons as published_lessons_count' => fn ($lq) => $lq->where('is_published', true)])
                ->where('status', 'published')
                ->whereNotIn('id', $enrolledIds)
                ->orderBy('id')
                ->get()
                ->map(function ($course) use ($installmentService) {
                    $course->installment_preview = $installmentService->buildCourseSchedule($course);
                    return $course;
                })
            : collect();

        $pendingPaymentsByCourse = \App\Models\Payment::where('user_id', $user->id)
            ->where('status', 'pending_verification')
            ->get(['id', 'course_id', 'receipt_number', 'amount', 'currency', 'offline_reference', 'created_at'])
            ->keyBy('course_id');

        return Inertia::render('Student/Courses', [
            'enrollments' => $enrollments,
            'availableCourses' => $availableCourses,
            'canSelfEnroll' => $canSelfEnroll,
            'allowInstallmentsGlobal' => $allowInstallmentsGlobal,
            'gatewayCheckoutEnabled' => $gatewayCheckoutEnabled,
            'pendingPaymentsByCourse' => $pendingPaymentsByCourse,
            'paymentCurrency' => strtoupper(trim((string) Setting::getValue('payment_currency', 'INR')) ?: 'INR'),
        ]);
    }

    /**
     * Student Interactive Course Classroom & Lesson Player (IDOR protected: requires enrollment).
     */
    public function showCourse(Request $request, string $courseId)
    {
        $resolvedCourseId = Course::resolveOpaqueId($courseId);
        $user = $request->user();

        $enrollment = Enrollment::where('user_id', $user->id)
            ->where('course_id', $resolvedCourseId)
            ->firstOrFail();

        $course = Course::with([
            'instructor:id,name,title,company,bio,avatar_url,linkedin_url,github_url',
        ])->findOrFail($resolvedCourseId);

        $installmentSummary = app(InstallmentPlanService::class)->studentCoursePaymentSummary($user->id, $course, null, $enrollment);
        if (! empty($installmentSummary['overdue_access_suspended'])) {
            return redirect()->route('student.courses.checkout', $course->route_key)
                ->with('error', 'Your installment payment is overdue past the grace period. Please pay the due installment to resume course access.');
        }

        $lessons = CourseLesson::with('learningMaterial')
            ->where('course_id', $course->id)
            ->where('is_published', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $completedLessonIds = LessonProgress::where('user_id', $user->id)
            ->where('is_completed', true)
            ->whereIn('course_lesson_id', $lessons->pluck('id'))
            ->pluck('course_lesson_id')
            ->all();

        $lessons->each(function ($lesson) use ($completedLessonIds) {
            $lesson->is_completed = in_array($lesson->id, $completedLessonIds, true);
        });

        $rawLesson = (string) $request->input('lesson', '');
        $requestedLessonId = OpaqueId::decode($rawLesson, 'lesson') ?: ($request->integer('lesson') ?: null);
        $activeLesson = $requestedLessonId
            ? $lessons->firstWhere('id', $requestedLessonId)
            : null;

        if (! $activeLesson && $enrollment->current_lesson_id) {
            $activeLesson = $lessons->firstWhere('id', $enrollment->current_lesson_id);
        }
        if (! $activeLesson) {
            $activeLesson = $lessons->firstWhere('is_completed', false) ?: $lessons->first();
        }

        if ($activeLesson) {
            LessonProgress::updateOrCreate(
                ['user_id' => $user->id, 'course_lesson_id' => $activeLesson->id],
                ['last_viewed_at' => now()]
            );
            $enrollment->update([
                'current_lesson_id' => $activeLesson->id,
                'last_accessed_at' => now(),
            ]);
        }

        $completedMaterialIds = MaterialProgress::where('user_id', $user->id)
            ->where('is_completed', true)
            ->pluck('learning_material_id')
            ->all();

        $materials = LearningMaterial::where('course_id', $course->id)
            ->orderBy('id')
            ->get()
            ->map(function ($m) use ($completedMaterialIds) {
                $m->is_completed = in_array($m->id, $completedMaterialIds, true);
                return $m;
            });

        $assignments = Assignment::where('course_id', $course->id)
            ->orderBy('due_date')
            ->orderBy('id')
            ->get()
            ->map(function ($a) use ($user) {
                $a->submission = AssignmentSubmission::where('assignment_id', $a->id)
                    ->where('user_id', $user->id)
                    ->first();
                return $a;
            });

        $certificate = Certificate::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->first();

        return Inertia::render('Student/CoursePlayer', [
            'course' => $course,
            'enrollment' => $enrollment->fresh(),
            'lessons' => $lessons,
            'activeLesson' => $activeLesson,
            'materials' => $materials,
            'assignments' => $assignments,
            'certificate' => $certificate,
            'installmentSummary' => [
                'is_installment_enrollment' => (bool) ($installmentSummary['is_installment_enrollment'] ?? false),
                'is_fully_paid' => (bool) ($installmentSummary['is_fully_paid'] ?? true),
                'remaining_balance' => (float) ($installmentSummary['remaining_balance'] ?? 0),
                'currency' => (string) ($installmentSummary['currency'] ?? 'INR'),
            ],
        ]);
    }

    /**
     * Mark or unmark a specific course lesson as completed and recalculate real progress.
     */
    public function toggleLesson(Request $request, string $courseId, string $lessonId, LmsProgressService $progressService)
    {
        $resolvedCourseId = Course::resolveOpaqueId($courseId);
        $resolvedLessonId = CourseLesson::resolveOpaqueId($lessonId);
        $user = $request->user();

        $enrollment = Enrollment::where('user_id', $user->id)
            ->where('course_id', $resolvedCourseId)
            ->firstOrFail();

        $course = Course::findOrFail($resolvedCourseId);
        $installmentSummary = app(InstallmentPlanService::class)->studentCoursePaymentSummary($user->id, $course, null, $enrollment);
        if (! empty($installmentSummary['overdue_access_suspended'])) {
            return back()->with('error', 'Your installment payment is overdue past the grace period. Please settle the due installment to continue.');
        }

        $lesson = CourseLesson::where('course_id', $resolvedCourseId)
            ->where('is_published', true)
            ->findOrFail($resolvedLessonId);

        $progress = LessonProgress::firstOrNew([
            'user_id' => $user->id,
            'course_lesson_id' => $lesson->id,
        ]);

        $markComplete = $request->has('completed')
            ? $request->boolean('completed')
            : ! (bool) $progress->is_completed;

        $progress->is_completed = $markComplete;
        $progress->completed_at = $markComplete ? now() : null;
        $progress->last_viewed_at = now();
        $progress->save();

        $updatedEnrollment = $progressService->syncEnrollment($enrollment);

        if ($markComplete && $request->boolean('advance')) {
            $ordered = CourseLesson::where('course_id', $resolvedCourseId)
                ->where('is_published', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->pluck('id')
                ->values();
            $currentIndex = $ordered->search($lesson->id);
            $nextId = ($currentIndex !== false && $currentIndex + 1 < $ordered->count())
                ? $ordered[$currentIndex + 1]
                : $lesson->id;

            return redirect()
                ->route('student.courses.show', ['courseId' => OpaqueId::encode('course', $resolvedCourseId), 'lesson' => OpaqueId::encode('lesson', (int) $nextId)])
                ->with('success', $updatedEnrollment->progress_percent >= 100
                    ? 'Congratulations! Course completed and verified certificate unlocked!'
                    : 'Lesson completed! Moving to the next lesson.');
        }

        return back()->with('success', $markComplete
            ? ($updatedEnrollment->progress_percent >= 100
                ? 'Congratulations! Course completed and verified certificate unlocked!'
                : 'Lesson marked as complete.')
            : 'Lesson completion unchecked.');
    }

    /**
     * Enroll authenticated student in a free published course (when self-enrollment is enabled).
     * Paid courses must go through Razorpay or verified Offline checkout.
     */
    public function enroll(Request $request, string $courseId)
    {
        if ($request->user()->is_admin) {
            abort(403, 'Administrator accounts cannot self-enroll in student courses.');
        }

        if (Setting::getValue('allow_student_self_enroll', '0') !== '1') {
            $siteName = Setting::siteName();
            abort(403, "Course enrollment is managed by your {$siteName} advisor.");
        }

        $resolvedCourseId = Course::resolveOpaqueId($courseId);
        $course = Course::where('status', 'published')->findOrFail($resolvedCourseId);
        if ($course->effective_price > 0) {
            return redirect()->route('student.courses.checkout', $course->route_key);
        }

        $firstLessonId = CourseLesson::where('course_id', $course->id)
            ->where('is_published', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->value('id');

        Enrollment::firstOrCreate(
            ['user_id' => $request->user()->id, 'course_id' => $course->id],
            [
                'progress_percent' => 0,
                'completed_lessons' => 0,
                'current_lesson_id' => $firstLessonId,
                'status' => 'active',
                'enrolled_at' => now(),
            ]
        );

        app(CartTrackingService::class)->markConverted($request->user()->id, $course->id);

        return back()->with('success', "Enrolled in {$course->title}!");
    }

    /**
     * Recompute course progress strictly from verified LessonProgress records
     * (blocks arbitrary client self-inflation of completion & certificates).
     */
    public function updateCourseProgress(Request $request, string $enrollmentId, LmsProgressService $progressService)
    {
        $resolvedEnrollmentId = Enrollment::resolveOpaqueId($enrollmentId);
        $enrollment = Enrollment::with('course')
            ->where('id', $resolvedEnrollmentId)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $publishedLessonsCount = CourseLesson::where('course_id', $enrollment->course_id)
            ->where('is_published', true)
            ->count();

        if ($publishedLessonsCount > 0) {
            $progressService->syncEnrollment($enrollment);

            return response()->json([
                'message' => 'Progress must be completed through actual course lessons in the Student Classroom.',
            ], 422);
        }

        $totalLessons = max(1, (int) ($enrollment->course->total_lessons ?? 24));

        $validated = $request->validate([
            'completed_lessons' => ['required', 'integer', 'min:0', "max:{$totalLessons}"],
        ]);

        $completed = (int) $validated['completed_lessons'];
        $percent = (int) min(99, round(($completed / $totalLessons) * 100));

        $enrollment->update([
            'completed_lessons' => min($completed, max(0, $totalLessons - 1)),
            'progress_percent' => $percent,
            'status' => 'active',
        ]);

        return back()->with('success', 'Course progress updated! Complete lessons or request advisor verification for certification.');
    }

    /**
     * Assignments listing & submission portal.
     */
    public function assignments(Request $request)
    {
        $user = $request->user();
        $enrolledCourseIds = Enrollment::where('user_id', $user->id)->pluck('course_id')->all();

        $assignments = Assignment::with('course')
            ->whereIn('course_id', $enrolledCourseIds)
            ->orderBy('due_date')
            ->get()
            ->map(function ($assignment) use ($user) {
                $submission = AssignmentSubmission::where('assignment_id', $assignment->id)
                    ->where('user_id', $user->id)
                    ->first();
                $assignment->submission = $submission;

                return $assignment;
            });

        return Inertia::render('Student/Assignments', [
            'assignments' => $assignments,
        ]);
    }

    /**
     * Submit or update an assignment solution (strictly scoped to enrolled courses & authenticated user).
     */
    public function submitAssignment(Request $request, string $assignmentId, LmsFileService $fileService)
    {
        $user = $request->user();
        $assignment = Assignment::findByRouteKeyOrFail($assignmentId);

        $isEnrolled = Enrollment::where('user_id', $user->id)
            ->where('course_id', $assignment->course_id)
            ->exists();

        if (! $isEnrolled) {
            abort(403, 'You must be enrolled in this course to submit its assignment.');
        }

        $existing = AssignmentSubmission::where('assignment_id', $assignment->id)
            ->where('user_id', $user->id)
            ->first();

        $allowedMimes = implode(',', LmsFileService::ALLOWED_EXTENSIONS);

        $validated = $request->validate([
            'submission_url' => ['nullable', 'url', 'max:500', 'regex:/^https?:\/\//i'],
            'submission_file' => ['nullable', 'file', "mimes:{$allowedMimes}", 'max:10240'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $hasUrl = ! empty($validated['submission_url']);
        $hasUpload = $request->hasFile('submission_file') || ! empty($existing?->submission_file_path);

        if (! $hasUrl && ! $hasUpload) {
            return back()->withErrors([
                'submission_url' => 'Provide a valid GitHub / Demo URL or upload a solution file.',
            ]);
        }

        $payload = [
            'submission_url' => $validated['submission_url'] ?? ($existing?->submission_url),
            'notes' => $validated['notes'] ?? '',
            'status' => 'submitted',
            'submitted_at' => now(),
        ];

        if ($request->hasFile('submission_file')) {
            if ($existing?->submission_file_path) {
                $fileService->deletePrivateFile($existing->submission_file_path);
            }
            $stored = $fileService->storePrivateFile($request->file('submission_file'), 'submissions');
            $payload['submission_file_path'] = $stored['file_path'];
            $payload['submission_file_name'] = $stored['file_name'];
            $payload['submission_file_size'] = $stored['file_size'];
        }

        AssignmentSubmission::updateOrCreate(
            ['assignment_id' => $assignment->id, 'user_id' => $user->id],
            $payload
        );

        return back()->with('success', "Assignment \"{$assignment->title}\" submitted for mentor review!");
    }

    /**
     * Download assignment brief/starter pack securely (only for enrolled students or admins).
     */
    public function downloadAssignment(Request $request, string $id, LmsFileService $fileService)
    {
        $assignment = Assignment::findByRouteKeyOrFail($id);
        $user = $request->user();

        $isEnrolled = Enrollment::where('user_id', $user->id)
            ->where('course_id', $assignment->course_id)
            ->exists();

        if (! $isEnrolled && ! $user->is_admin) {
            abort(403, 'You must be enrolled in this course to download its assignment files.');
        }

        return $fileService->downloadPrivateFile($assignment->file_path, $assignment->file_name);
    }

    /**
     * Download student's own assignment submission file (IDOR protected).
     */
    public function downloadSubmission(Request $request, string $submissionId, LmsFileService $fileService)
    {
        $submission = AssignmentSubmission::findByRouteKeyOrFail($submissionId);
        $user = $request->user();

        if ((int) $submission->user_id !== (int) $user->id && ! $user->is_admin) {
            abort(403, 'Unauthorized submission file download.');
        }

        return $fileService->downloadPrivateFile($submission->submission_file_path, $submission->submission_file_name);
    }

    /**
     * Student Projects tracker.
     */
    public function projects(Request $request)
    {
        $user = $request->user();

        $projects = StudentProject::with('course')
            ->where('user_id', $user->id)
            ->orderByDesc('updated_at')
            ->get();

        $enrolledCourseIds = Enrollment::where('user_id', $user->id)
            ->pluck('course_id')
            ->all();

        $courses = Course::where('status', 'published')
            ->whereIn('id', $enrolledCourseIds)
            ->orderBy('title')
            ->get(['id', 'title']);

        return Inertia::render('Student/Projects', [
            'projects' => $projects,
            'courses' => $courses,
        ]);
    }

    /**
     * Create a new student project.
     */
    public function storeProject(Request $request)
    {
        $user = $request->user();
        if ($user->is_admin) {
            abort(403, 'Administrator accounts cannot submit student portfolio projects.');
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'course_id' => ['nullable', 'exists:courses,id'],
            'summary' => ['required', 'string', 'max:3000'],
            'tech_stack' => ['nullable', 'string', 'max:500'],
            'repo_url' => ['nullable', 'url', 'max:500', 'regex:/^https?:\/\//i'],
            'live_url' => ['nullable', 'url', 'max:500', 'regex:/^https?:\/\//i'],
        ]);

        if (! empty($validated['course_id'])) {
            $isEnrolled = Enrollment::where('user_id', $user->id)
                ->where('course_id', $validated['course_id'])
                ->exists();
            if (! $isEnrolled) {
                abort(403, 'You can only link projects to courses you are enrolled in.');
            }
        }

        $stack = collect(explode(',', (string) ($validated['tech_stack'] ?? '')))
            ->map(fn ($s) => trim($s))
            ->filter()
            ->values()
            ->all();

        StudentProject::create([
            'user_id' => $request->user()->id,
            'course_id' => $validated['course_id'] ?: null,
            'title' => $validated['title'],
            'summary' => $validated['summary'],
            'tech_stack' => $stack,
            'repo_url' => $validated['repo_url'] ?? null,
            'live_url' => $validated['live_url'] ?? null,
            'status' => 'in_progress',
            'progress_percent' => 25,
        ]);

        $siteName = Setting::siteName();

        return back()->with('success', "Project added to your {$siteName} portfolio!");
    }

    /**
     * Update an existing student project (IDOR protected).
     */
    public function updateProject(Request $request, string $id)
    {
        $resolvedProjectId = StudentProject::resolveOpaqueId($id);
        $project = StudentProject::where('id', $resolvedProjectId)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'summary' => ['required', 'string', 'max:3000'],
            'repo_url' => ['nullable', 'url', 'max:500', 'regex:/^https?:\/\//i'],
            'live_url' => ['nullable', 'url', 'max:500', 'regex:/^https?:\/\//i'],
            'status' => ['required', 'in:in_progress,submitted'],
            'progress_percent' => ['required', 'integer', 'min:0', 'max:100'],
        ]);

        $project->update($validated);

        return back()->with('success', 'Project updated successfully!');
    }

    /**
     * Learning Materials library (strictly scoped to courses the student is enrolled in).
     */
    public function materials(Request $request)
    {
        $user = $request->user();
        $topic = trim((string) $request->input('topic', ''));
        $search = trim((string) $request->input('search', ''));

        $enrolledCourseIds = Enrollment::where('user_id', $user->id)
            ->pluck('course_id')
            ->all();

        $completedIds = MaterialProgress::where('user_id', $user->id)
            ->where('is_completed', true)
            ->pluck('learning_material_id')
            ->all();

        $materials = empty($enrolledCourseIds)
            ? collect()
            : LearningMaterial::with('course')
                ->whereIn('course_id', $enrolledCourseIds)
                ->when($topic !== '', fn ($q) => $q->where('topic', $topic))
                ->when($search !== '', function ($q) use ($search) {
                    $like = SqlHelper::escapeLike($search);
                    $q->where(function ($sub) use ($like) {
                        $sub->where('title', 'like', "%{$like}%")
                            ->orWhere('description', 'like', "%{$like}%");
                    });
                })
                ->orderBy('id')
                ->get()
                ->map(function ($m) use ($completedIds) {
                    $m->is_completed = in_array($m->id, $completedIds, true);

                    return $m;
                });

        $topics = empty($enrolledCourseIds)
            ? collect()
            : LearningMaterial::whereIn('course_id', $enrolledCourseIds)
                ->distinct()
                ->pluck('topic')
                ->values();

        return Inertia::render('Student/Materials', [
            'materials' => $materials,
            'topics' => $topics,
            'hasEnrollments' => count($enrolledCourseIds) > 0,
            'filters' => ['topic' => $topic, 'search' => $search],
        ]);
    }

    /**
     * Download a course learning material file securely (only for enrolled students or admins).
     */
    public function downloadMaterial(Request $request, string $id, LmsFileService $fileService)
    {
        $material = LearningMaterial::findByRouteKeyOrFail($id);
        $user = $request->user();

        $isEnrolled = $material->course_id
            && Enrollment::where('user_id', $user->id)
                ->where('course_id', $material->course_id)
                ->exists();

        if (! $isEnrolled && ! $user->is_admin) {
            abort(403, 'You must be enrolled in this course to download its learning materials.');
        }

        if ($material->delivery_mode !== 'downloadable') {
            abort(404, 'This learning material does not have a downloadable file.');
        }

        return $fileService->downloadPrivateFile($material->file_path, $material->file_name);
    }

    /**
     * Toggle learning material completion state (only for enrolled courses).
     */
    public function toggleMaterial(Request $request, string $id)
    {
        $material = LearningMaterial::findByRouteKeyOrFail($id);
        $user = $request->user();

        $isEnrolled = $material->course_id
            && Enrollment::where('user_id', $user->id)
                ->where('course_id', $material->course_id)
                ->exists();

        if (! $isEnrolled) {
            abort(403, 'You must be enrolled in this course to access its learning materials.');
        }

        $progress = MaterialProgress::firstOrNew([
            'user_id' => $user->id,
            'learning_material_id' => $material->id,
        ]);

        $next = ! (bool) $progress->is_completed;
        $progress->is_completed = $next;
        $progress->completed_at = $next ? now() : null;
        $progress->save();

        return back()->with('success', $next ? 'Marked material as completed!' : 'Marked material as incomplete.');
    }

    /**
     * Progress analytics page (scoped to enrolled courses).
     */
    public function progress(Request $request)
    {
        $user = $request->user();

        $enrollments = Enrollment::with('course')
            ->where('user_id', $user->id)
            ->get();

        $enrolledCourseIds = $enrollments->pluck('course_id')->all();

        $submissions = AssignmentSubmission::with('assignment.course')
            ->where('user_id', $user->id)
            ->orderByDesc('submitted_at')
            ->get();

        $projects = StudentProject::where('user_id', $user->id)->get();
        $totalMaterials = empty($enrolledCourseIds)
            ? 0
            : LearningMaterial::whereIn('course_id', $enrolledCourseIds)->count();
        $completedMaterials = empty($enrolledCourseIds)
            ? 0
            : MaterialProgress::where('user_id', $user->id)
                ->where('is_completed', true)
                ->whereHas('learningMaterial', fn ($q) => $q->whereIn('course_id', $enrolledCourseIds))
                ->count();

        $gradedPercents = $submissions
            ->whereNotNull('score')
            ->map(function ($sub) {
                $max = max(1, (int) ($sub->assignment?->max_score ?? 100));
                return min(100, ($sub->score / $max) * 100);
            });
        $avgScore = $gradedPercents->count() > 0 ? (int) round($gradedPercents->avg()) : 0;

        $totalStructuredLessons = empty($enrolledCourseIds)
            ? 0
            : CourseLesson::whereIn('course_id', $enrolledCourseIds)->where('is_published', true)->count();
        $completedStructuredLessons = empty($enrolledCourseIds)
            ? 0
            : LessonProgress::where('user_id', $user->id)
                ->where('is_completed', true)
                ->whereHas('lesson', fn ($q) => $q->whereIn('course_id', $enrolledCourseIds)->where('is_published', true))
                ->count();

        return Inertia::render('Student/Progress', [
            'enrollments' => $enrollments,
            'submissions' => $submissions,
            'projects' => $projects,
            'metrics' => [
                'overallProgress' => $enrollments->count() > 0 ? (int) round($enrollments->avg('progress_percent')) : 0,
                'avgScore' => $avgScore,
                'completedLessons' => $completedStructuredLessons,
                'totalLessons' => $totalStructuredLessons > 0 ? $totalStructuredLessons : (int) $enrollments->sum(fn ($e) => $e->course?->total_lessons ?? 0),
                'completedMaterials' => $completedMaterials,
                'totalMaterials' => $totalMaterials,
                'submittedAssignments' => $submissions->count(),
                'approvedProjects' => $projects->whereIn('status', ['submitted', 'approved'])->count(),
            ],
        ]);
    }

    /**
     * Earned Certificates page.
     */
    public function certificates(Request $request)
    {
        $certificates = Certificate::with([
            'course:id,title,category,duration,instructor_name,certificate_template_id',
            'course.certificateTemplate',
            'template',
        ])
            ->where('user_id', $request->user()->id)
            ->orderByDesc('issued_at')
            ->get()
            ->map(function (Certificate $cert) {
                $cert->setAttribute(
                    'resolved_template',
                    $cert->template ?? CertificateTemplate::resolveForCourse($cert->course)
                );

                return $cert;
            });

        return Inertia::render('Student/Certificates', [
            'certificates' => $certificates,
        ]);
    }

    /**
     * Full printable certificate detail view (strictly ownership-checked).
     */
    public function showCertificate(Request $request, string $id)
    {
        $resolvedCertId = Certificate::resolveOpaqueId($id);
        $certificate = Certificate::with([
            'user:id,name,email,cohort',
            'course:id,title,category,duration,instructor_name,certificate_template_id',
            'course.certificateTemplate',
            'template',
        ])->findOrFail($resolvedCertId);

        if ((int) $certificate->user_id !== (int) $request->user()->id && ! $request->user()->is_admin) {
            abort(403, 'You are not authorized to view this certificate.');
        }

        $resolvedTemplate = $certificate->template ?? CertificateTemplate::resolveForCourse($certificate->course);

        return Inertia::render('Student/CertificateView', [
            'certificate' => $certificate,
            'resolvedTemplate' => $resolvedTemplate,
        ]);
    }

    /**
     * Student Profile page.
     */
    public function profile(Request $request)
    {
        return Inertia::render('Student/Profile', [
            'student' => $request->user(),
        ]);
    }

    /**
     * Update Student Profile info safely.
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();
        if ($user->is_admin) {
            abort(403, 'Use the Admin Profile settings to manage administrator accounts.');
        }
        $request->merge(['email' => strtolower(trim((string) $request->input('email', '')))]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique(User::class)->ignore($user->id),
                function (string $attribute, mixed $value, \Closure $fail) use ($user) {
                    if (User::where('id', '!=', $user->id)->whereRaw('LOWER(TRIM(email)) = ?', [strtolower(trim((string) $value))])->exists()) {
                        $fail('An account with this email address already exists.');
                    }
                },
            ],
            'phone' => [
                'nullable',
                'string',
                'max:40',
                function (string $attribute, mixed $value, \Closure $fail) use ($user) {
                    $raw = trim((string) ($value ?? ''));
                    if ($raw === '') {
                        return;
                    }
                    if (PhoneHelper::normalize($raw) === null) {
                        $fail('Enter a valid mobile number (7 to 15 digits).');

                        return;
                    }
                    if (PhoneHelper::existsForOtherUser($raw, $user->id)) {
                        $fail('This mobile number is already associated with another account.');
                    }
                },
            ],
            'cohort' => ['nullable', 'string', 'max:100'],
            'target_role' => ['nullable', 'string', 'max:150'],
            'bio' => ['nullable', 'string', 'max:1500'],
            'github_url' => ['nullable', 'url', 'max:255', 'regex:/^https?:\/\/[^\s]+$/i'],
            'linkedin_url' => ['nullable', 'url', 'max:255', 'regex:/^https?:\/\/[^\s]+$/i'],
        ]);

        if ($user->email !== $validated['email']) {
            $user->email_verified_at = null;
        }

        $validated['phone_normalized'] = PhoneHelper::normalize($validated['phone'] ?? null);

        $user->fill($validated);
        $user->save();

        return back()->with('success', 'Student profile updated successfully.');
    }

    /**
     * Update Student Password.
     */
    public function updatePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', new StrongPasswordNotEmail($request->user()?->email), 'confirmed'],
        ]);

        $request->user()->update([
            'password' => Hash::make($validated['password']),
        ]);

        return back()->with('success', 'Password updated successfully.');
    }
}
