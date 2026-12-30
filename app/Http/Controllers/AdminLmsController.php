<?php

namespace App\Http\Controllers;

use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\Certificate;
use App\Models\CertificateTemplate;
use App\Models\ContactInquiry;
use App\Models\Course;
use App\Models\CourseCategory;
use App\Models\CourseLesson;
use App\Models\Enrollment;
use App\Models\Instructor;
use App\Models\LearningMaterial;
use App\Models\LessonProgress;
use App\Models\MaterialProgress;
use App\Models\Setting;
use App\Models\StudentProject;
use App\Models\User;
use App\Rules\StrongPasswordNotEmail;
use App\Services\AdminAuditService;
use App\Services\CartTrackingService;
use App\Services\InstallmentPlanService;
use App\Services\LmsFileService;
use App\Services\LmsProgressService;
use App\Services\StudentMailService;
use App\Support\OpaqueId;
use App\Support\PhoneHelper;
use App\Support\SqlHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class AdminLmsController extends Controller
{
    // ─── Students & Course Assignments ─────────────────────────────────────────

    public function students(Request $request)
    {
        $search = trim((string) $request->input('search', ''));
        $enrollmentFilter = (string) $request->input('status', 'all');

        $students = User::where('is_admin', false)
            ->with([
                'enrollments.course:id,title,slug,total_lessons',
                'certificates.course:id,title',
                'studentProjects.course:id,title',
            ])
            ->withCount(['enrollments', 'certificates', 'assignmentSubmissions', 'studentProjects'])
            ->when($search !== '', function ($q) use ($search) {
                $like = SqlHelper::escapeLike($search);
                $q->where(function ($sub) use ($like) {
                    $sub->where('name', 'like', "%{$like}%")
                        ->orWhere('email', 'like', "%{$like}%")
                        ->orWhere('cohort', 'like', "%{$like}%")
                        ->orWhere('phone', 'like', "%{$like}%")
                        ->orWhere('target_role', 'like', "%{$like}%");
                });
            })
            ->when($enrollmentFilter === 'enrolled', fn ($q) => $q->has('enrollments'))
            ->when($enrollmentFilter === 'unassigned', fn ($q) => $q->doesntHave('enrollments'))
            ->orderByDesc('created_at')
            ->get()
            ->map(function (User $student) {
                $avgProgress = $student->enrollments->count() > 0
                    ? (int) round($student->enrollments->avg('progress_percent'))
                    : 0;
                $student->setAttribute('avg_progress', $avgProgress);

                return $student;
            });

        $courses = Course::orderBy('title')->get(['id', 'title', 'status', 'total_lessons']);

        $pendingInquiries = ContactInquiry::with('course:id,title')
            ->whereNull('converted_user_id')
            ->orderByDesc('created_at')
            ->take(12)
            ->get(['id', 'name', 'email', 'phone', 'course_id', 'subject', 'status', 'created_at']);

        $inquiryEmails = $pendingInquiries->pluck('email')
            ->filter()
            ->map(fn ($e) => strtolower(trim($e)))
            ->unique()
            ->values()
            ->all();

        $existingStudentsByEmail = empty($inquiryEmails)
            ? []
            : User::where('is_admin', false)
                ->whereIn('email', $inquiryEmails)
                ->get(['id', 'name', 'email'])
                ->keyBy(fn ($u) => strtolower($u->email))
                ->all();

        $allStudentsBase = User::where('is_admin', false);
        $stats = [
            'totalStudents' => (clone $allStudentsBase)->count(),
            'enrolledStudents' => (clone $allStudentsBase)->has('enrollments')->count(),
            'unassignedStudents' => (clone $allStudentsBase)->doesntHave('enrollments')->count(),
            'pendingInquiries' => ContactInquiry::whereNull('converted_user_id')->count(),
        ];

        return Inertia::render('Admin/Lms/Students', [
            'students' => $students,
            'courses' => $courses,
            'pendingInquiries' => $pendingInquiries,
            'existingStudentsByEmail' => $existingStudentsByEmail,
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'status' => $enrollmentFilter,
            ],
        ]);
    }

    public function createStudent(Request $request)
    {
        $rawInquiry = (string) $request->input('inquiry_id', '');
        $inquiryId = OpaqueId::decode($rawInquiry, 'inquiry') ?: ($request->integer('inquiry_id') ?: null);
        $inquiry = $inquiryId
            ? ContactInquiry::with('course:id,title')->find($inquiryId)
            : null;

        $existingStudent = $inquiry
            ? User::where('is_admin', false)->where('email', strtolower(trim($inquiry->email)))->first(['id', 'name', 'email'])
            : null;

        $pendingInquiries = ContactInquiry::with('course:id,title')
            ->whereNull('converted_user_id')
            ->orderByDesc('created_at')
            ->take(25)
            ->get(['id', 'name', 'email', 'phone', 'course_id', 'subject', 'message', 'status', 'created_at']);

        $courses = Course::orderBy('title')->get(['id', 'title', 'status', 'level', 'duration']);

        return Inertia::render('Admin/Lms/StudentForm', [
            'student' => null,
            'isEdit' => false,
            'courses' => $courses,
            'inquiry' => $inquiry,
            'existingStudent' => $existingStudent,
            'pendingInquiries' => $pendingInquiries,
        ]);
    }

    public function storeStudent(Request $request)
    {
        $request->merge(['email' => strtolower(trim((string) $request->input('email', '')))]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                'unique:users,email',
                function (string $attribute, mixed $value, \Closure $fail) {
                    if (User::whereRaw('LOWER(TRIM(email)) = ?', [strtolower(trim((string) $value))])->exists()) {
                        $fail('An account with this email address already exists.');
                    }
                },
            ],
            'password' => ['required', new StrongPasswordNotEmail((string) $request->input('email', ''))],
            'cohort' => ['nullable', 'string', 'max:100'],
            'target_role' => ['nullable', 'string', 'max:150'],
            'phone' => [
                'nullable',
                'string',
                'max:40',
                function (string $attribute, mixed $value, \Closure $fail) {
                    $raw = trim((string) ($value ?? ''));
                    if ($raw === '') {
                        return;
                    }
                    if (PhoneHelper::normalize($raw) === null) {
                        $fail('Enter a valid mobile number (7 to 15 digits).');

                        return;
                    }
                    if (PhoneHelper::existsForOtherUser($raw)) {
                        $fail('This mobile number is already linked to another account.');
                    }
                },
            ],
            'bio' => ['nullable', 'string', 'max:2000'],
            'github_url' => ['nullable', 'url', 'max:255', 'regex:/^https?:\/\//i'],
            'linkedin_url' => ['nullable', 'url', 'max:255', 'regex:/^https?:\/\//i'],
            'course_ids' => ['nullable', 'array'],
            'course_ids.*' => ['integer', 'exists:courses,id'],
            'inquiry_id' => ['nullable', 'integer', 'exists:contact_inquiries,id'],
        ]);

        $student = DB::transaction(function () use ($validated) {
            $student = new User([
                'name' => $validated['name'],
                'email' => strtolower(trim($validated['email'])),
                'password' => Hash::make($validated['password']),
                'email_verified_at' => now(),
                'cohort' => ($validated['cohort'] ?? null) ?: ('Cohort ' . now()->format('M Y')),
                'target_role' => ($validated['target_role'] ?? null) ?: 'Full Stack Developer',
                'phone' => $validated['phone'] ?? null,
                'phone_normalized' => PhoneHelper::normalize($validated['phone'] ?? null),
                'bio' => $validated['bio'] ?? null,
                'github_url' => $validated['github_url'] ?? null,
                'linkedin_url' => $validated['linkedin_url'] ?? null,
            ]);
            $student->is_admin = false;
            $student->save();

            foreach ($validated['course_ids'] ?? [] as $courseId) {
                $firstLessonId = CourseLesson::where('course_id', $courseId)
                    ->where('is_published', true)
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->value('id');
                Enrollment::firstOrCreate(
                    ['user_id' => $student->id, 'course_id' => $courseId],
                    [
                        'progress_percent' => 0,
                        'completed_lessons' => 0,
                        'current_lesson_id' => $firstLessonId,
                        'status' => 'active',
                        'enrolled_at' => now(),
                    ]
                );
                app(CartTrackingService::class)->markConverted($student->id, (int) $courseId);
            }

            if (! empty($validated['inquiry_id'])) {
                ContactInquiry::where('id', $validated['inquiry_id'])->update([
                    'status' => 'enrolled',
                    'converted_user_id' => $student->id,
                    'converted_at' => now(),
                ]);
            }

            return $student;
        });

        return redirect()->route('admin.lms.students.show', $student->route_key)
            ->with('success', "Student account for {$student->name} created successfully.");
    }

    public function showStudent(Request $request, string $id)
    {
        $resolvedStudentId = User::resolveOpaqueId($id);
        $student = User::where('is_admin', false)
            ->with([
                'enrollments.course:id,title,slug,category,level,duration,total_lessons,certificate_template_id',
                'certificates.course:id,title,category,duration,certificate_template_id',
                'certificates.template',
                'studentProjects.course:id,title',
                'assignmentSubmissions.assignment.course:id,title',
            ])
            ->findOrFail($resolvedStudentId);

        $enrolledCourseIds = $student->enrollments->pluck('course_id')->all();

        $completedProgress = MaterialProgress::where('user_id', $student->id)
            ->where('is_completed', true)
            ->get()
            ->keyBy('learning_material_id');

        $materials = empty($enrolledCourseIds)
            ? collect()
            : LearningMaterial::with('course:id,title')
                ->whereIn('course_id', $enrolledCourseIds)
                ->orderBy('course_id')
                ->orderBy('id')
                ->get()
                ->map(function (LearningMaterial $mat) use ($completedProgress) {
                    $prog = $completedProgress->get($mat->id);
                    $mat->setAttribute('is_completed', (bool) $prog);
                    $mat->setAttribute('completed_at', $prog?->completed_at);

                    return $mat;
                });

        $enrollmentsWithMaterials = $student->enrollments->map(function (Enrollment $en) use ($materials) {
            $courseMaterials = $materials->where('course_id', $en->course_id);
            $en->setAttribute('total_materials', $courseMaterials->count());
            $en->setAttribute('completed_materials', $courseMaterials->where('is_completed', true)->count());

            return $en;
        });
        $student->setRelation('enrollments', $enrollmentsWithMaterials);

        $gradedSubmissions = $student->assignmentSubmissions->where('status', 'graded')->whereNotNull('score');
        $avgScore = $gradedSubmissions->count() > 0
            ? (int) round($gradedSubmissions->avg('score'))
            : null;

        $stats = [
            'enrolledCourses' => $student->enrollments->count(),
            'avgProgress' => $student->enrollments->count() > 0 ? (int) round($student->enrollments->avg('progress_percent')) : 0,
            'completedMaterials' => $materials->where('is_completed', true)->count(),
            'totalMaterials' => $materials->count(),
            'submittedAssignments' => $student->assignmentSubmissions->count(),
            'gradedAssignments' => $gradedSubmissions->count(),
            'avgScore' => $avgScore,
            'projectsCount' => $student->studentProjects->count(),
            'certificatesCount' => $student->certificates->count(),
        ];

        $linkedInquiries = ContactInquiry::with('course:id,title')
            ->where('converted_user_id', $student->id)
            ->orderByDesc('converted_at')
            ->get();

        $rawPendingInquiry = (string) $request->input('inquiry_id', '');
        $pendingInquiryId = OpaqueId::decode($rawPendingInquiry, 'inquiry') ?: ($request->integer('inquiry_id') ?: null);
        $pendingInquiry = $pendingInquiryId
            ? ContactInquiry::with('course:id,title')->whereNull('converted_user_id')->find($pendingInquiryId)
            : ContactInquiry::with('course:id,title')
                ->where('email', strtolower($student->email))
                ->whereNull('converted_user_id')
                ->latest()
                ->first();

        $courses = Course::orderBy('title')->get(['id', 'title', 'category', 'duration', 'price', 'discount_price', 'is_free', 'status', 'total_lessons', 'certificate_template_id']);
        $certificateTemplates = CertificateTemplate::where('is_active', true)
            ->orderByDesc('is_default')
            ->orderBy('name')
            ->get(['id', 'name', 'course_type', 'layout_style', 'settings', 'is_default']);

        $payments = \App\Models\Payment::with('verifier:id,name')
            ->where('user_id', $student->id)
            ->whereHas('course')
            ->with('course:id,title')
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('Admin/Lms/StudentShow', [
            'student' => $student,
            'materials' => $materials->values(),
            'courses' => $courses,
            'certificateTemplates' => $certificateTemplates,
            'payments' => $payments,
            'stats' => $stats,
            'linkedInquiries' => $linkedInquiries,
            'pendingInquiry' => $pendingInquiry,
        ]);
    }

    public function editStudent(string $id)
    {
        $resolvedStudentId = User::resolveOpaqueId($id);
        $student = User::where('is_admin', false)
            ->with('enrollments:id,user_id,course_id')
            ->findOrFail($resolvedStudentId);

        $courses = Course::orderBy('title')->get(['id', 'title', 'status', 'level', 'duration']);

        return Inertia::render('Admin/Lms/StudentForm', [
            'student' => $student,
            'isEdit' => true,
            'courses' => $courses,
            'inquiry' => null,
            'existingStudent' => null,
            'pendingInquiries' => [],
        ]);
    }

    public function updateStudent(Request $request, string $id)
    {
        $resolvedStudentId = User::resolveOpaqueId($id);
        $student = User::where('is_admin', false)->findOrFail($resolvedStudentId);
        $request->merge(['email' => strtolower(trim((string) $request->input('email', '')))]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($student->id),
                function (string $attribute, mixed $value, \Closure $fail) use ($student) {
                    if (User::where('id', '!=', $student->id)->whereRaw('LOWER(TRIM(email)) = ?', [strtolower(trim((string) $value))])->exists()) {
                        $fail('An account with this email address already exists.');
                    }
                },
            ],
            'password' => ['nullable', new StrongPasswordNotEmail((string) $request->input('email', $student->email))],
            'cohort' => ['nullable', 'string', 'max:100'],
            'target_role' => ['nullable', 'string', 'max:150'],
            'phone' => [
                'nullable',
                'string',
                'max:40',
                function (string $attribute, mixed $value, \Closure $fail) use ($student) {
                    $raw = trim((string) ($value ?? ''));
                    if ($raw === '') {
                        return;
                    }
                    if (PhoneHelper::normalize($raw) === null) {
                        $fail('Enter a valid mobile number (7 to 15 digits).');

                        return;
                    }
                    if (PhoneHelper::existsForOtherUser($raw, $student->id)) {
                        $fail('This mobile number is already linked to another account.');
                    }
                },
            ],
            'bio' => ['nullable', 'string', 'max:2000'],
            'github_url' => ['nullable', 'url', 'max:255', 'regex:/^https?:\/\//i'],
            'linkedin_url' => ['nullable', 'url', 'max:255', 'regex:/^https?:\/\//i'],
            'sync_enrollments' => ['nullable', 'boolean'],
            'course_ids' => ['nullable', 'array'],
            'course_ids.*' => ['integer', 'exists:courses,id'],
        ]);

        DB::transaction(function () use ($request, $student, $validated) {
            $updateData = [
                'name' => $validated['name'],
                'email' => strtolower(trim($validated['email'])),
                'cohort' => $validated['cohort'] ?? null,
                'target_role' => $validated['target_role'] ?? null,
                'phone' => $validated['phone'] ?? null,
                'phone_normalized' => PhoneHelper::normalize($validated['phone'] ?? null),
                'bio' => $validated['bio'] ?? null,
                'github_url' => $validated['github_url'] ?? null,
                'linkedin_url' => $validated['linkedin_url'] ?? null,
            ];

            if (! empty($validated['password'])) {
                $updateData['password'] = Hash::make($validated['password']);
            }

            $student->update($updateData);

            if ($request->boolean('sync_enrollments')) {
                $selectedCourseIds = collect($validated['course_ids'] ?? [])
                    ->map(fn ($cid) => (int) $cid)
                    ->unique()
                    ->values()
                    ->all();

                Enrollment::where('user_id', $student->id)
                    ->when(! empty($selectedCourseIds), fn ($q) => $q->whereNotIn('course_id', $selectedCourseIds))
                    ->delete();

                foreach ($selectedCourseIds as $courseId) {
                    $firstLessonId = CourseLesson::where('course_id', $courseId)
                        ->where('is_published', true)
                        ->orderBy('sort_order')
                        ->orderBy('id')
                        ->value('id');
                    Enrollment::firstOrCreate(
                        ['user_id' => $student->id, 'course_id' => $courseId],
                        [
                            'progress_percent' => 0,
                            'completed_lessons' => 0,
                            'current_lesson_id' => $firstLessonId,
                            'status' => 'active',
                            'enrolled_at' => now(),
                        ]
                    );
                    app(CartTrackingService::class)->markConverted($student->id, (int) $courseId);
                }
            }
        });

        return redirect()->route('admin.lms.students.show', $student->route_key)
            ->with('success', "Student details for {$student->name} updated.");
    }

    public function destroyStudent(string $id, LmsFileService $fileService)
    {
        $resolvedStudentId = User::resolveOpaqueId($id);
        $student = User::where('is_admin', false)
            ->with('assignmentSubmissions')
            ->findOrFail($resolvedStudentId);

        $name = $student->name;

        DB::transaction(function () use ($student, $fileService) {
            foreach ($student->assignmentSubmissions as $sub) {
                $fileService->deletePrivateFile($sub->submission_file_path);
            }
            $student->delete();
        });

        AdminAuditService::log(
            'student.deleted',
            "Deleted student account '{$name}' ({$student->email}).",
            'user',
            $id,
            $student->email
        );

        return redirect()->route('admin.lms.students')
            ->with('success', "Student account '{$name}' deleted.");
    }

    public function enrollStudent(Request $request, string $studentId)
    {
        $resolvedStudentId = User::resolveOpaqueId($studentId);
        $student = User::where('is_admin', false)->findOrFail($resolvedStudentId);

        $validated = $request->validate([
            'course_id' => ['required', 'integer', 'exists:courses,id'],
            'inquiry_id' => ['nullable', 'integer', 'exists:contact_inquiries,id'],
        ]);

        DB::transaction(function () use ($student, $validated) {
            $firstLessonId = CourseLesson::where('course_id', $validated['course_id'])
                ->where('is_published', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->value('id');
            Enrollment::firstOrCreate(
                ['user_id' => $student->id, 'course_id' => $validated['course_id']],
                [
                    'progress_percent' => 0,
                    'completed_lessons' => 0,
                    'current_lesson_id' => $firstLessonId,
                    'status' => 'active',
                    'enrolled_at' => now(),
                ]
            );
            app(CartTrackingService::class)->markConverted($student->id, (int) $validated['course_id']);

            if (! empty($validated['inquiry_id'])) {
                ContactInquiry::where('id', $validated['inquiry_id'])->update([
                    'status' => 'enrolled',
                    'converted_user_id' => $student->id,
                    'converted_at' => now(),
                ]);
            }
        });

        return back()->with('success', "Course assigned to {$student->name}.");
    }

    public function updateEnrollmentProgress(Request $request, string $enrollmentId, LmsProgressService $progressService)
    {
        $resolvedEnrollmentId = Enrollment::resolveOpaqueId($enrollmentId);
        $enrollment = Enrollment::with('course:id,title,total_lessons')->findOrFail($resolvedEnrollmentId);

        $publishedLessons = CourseLesson::where('course_id', $enrollment->course_id)
            ->where('is_published', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get(['id']);

        $totalLessons = $publishedLessons->isNotEmpty()
            ? $publishedLessons->count()
            : max(1, (int) ($enrollment->course->total_lessons ?? 24));

        $validated = $request->validate([
            'completed_lessons' => ['required', 'integer', 'min:0', "max:{$totalLessons}"],
            'status' => ['required', 'in:active,completed,paused'],
        ]);

        $completed = (int) $validated['completed_lessons'];
        $status = $validated['status'];

        if ($publishedLessons->isNotEmpty()) {
            $targetCount = $status === 'completed' && $completed === 0 ? $totalLessons : $completed;
            foreach ($publishedLessons as $idx => $lesson) {
                $markDone = $idx < $targetCount;
                LessonProgress::updateOrCreate(
                    [
                        'user_id' => $enrollment->user_id,
                        'course_lesson_id' => $lesson->id,
                    ],
                    [
                        'is_completed' => $markDone,
                        'completed_at' => $markDone ? now() : null,
                        'last_viewed_at' => now(),
                    ]
                );
            }

            $synced = $progressService->syncEnrollment($enrollment);
            if ($status === 'paused' && $synced->status !== 'completed') {
                $synced->update(['status' => 'paused']);
            }
        } else {
            $percent = (int) min(100, round(($completed / $totalLessons) * 100));
            if ($status === 'completed' && $completed === $totalLessons) {
                $percent = 100;
            } elseif ($percent >= 100 && $status === 'active') {
                $status = 'completed';
            }

            $enrollment->update([
                'completed_lessons' => $completed,
                'progress_percent' => $percent,
                'status' => $status,
                'completed_at' => $status === 'completed' ? ($enrollment->completed_at ?? now()) : null,
            ]);
        }

        AdminAuditService::log(
            'enrollment.progress_updated',
            "Updated enrollment progress for course '{$enrollment->course?->title}'.",
            'enrollment',
            $enrollment->route_key,
            $enrollment->course?->title
        );

        return back()->with('success', 'Student enrollment progress updated.');
    }

    public function unenrollStudent(string $enrollmentId)
    {
        $enrollment = Enrollment::findByRouteKeyOrFail($enrollmentId);
        $enrollment->delete();

        return back()->with('success', 'Student removed from course.');
    }

    public function issueCertificate(Request $request, string $studentId)
    {
        $resolvedStudentId = User::resolveOpaqueId($studentId);
        $student = User::where('is_admin', false)->findOrFail($resolvedStudentId);

        $validated = $request->validate([
            'course_id' => ['required', 'integer', 'exists:courses,id'],
            'certificate_template_id' => ['nullable', 'integer', 'exists:certificate_templates,id'],
            'title' => ['nullable', 'string', 'max:255'],
            'custom_data' => ['nullable', 'array'],
            'custom_data.badge_label' => ['nullable', 'string', 'max:120'],
            'custom_data.heading_text' => ['nullable', 'string', 'max:160'],
            'custom_data.subheading_text' => ['nullable', 'string', 'max:200'],
            'custom_data.footer_note' => ['nullable', 'string', 'max:240'],
            'custom_data.signatory_1_name' => ['nullable', 'string', 'max:100'],
            'custom_data.signatory_1_title' => ['nullable', 'string', 'max:100'],
            'custom_data.signatory_2_name' => ['nullable', 'string', 'max:100'],
            'custom_data.signatory_2_title' => ['nullable', 'string', 'max:100'],
        ]);

        $course = Course::findOrFail($validated['course_id']);
        $template = CertificateTemplate::resolveForCourse(
            $course,
            isset($validated['certificate_template_id']) ? (int) $validated['certificate_template_id'] : null
        );

        $existing = Certificate::where('user_id', $student->id)
            ->where('course_id', $course->id)
            ->first();

        $customData = collect($validated['custom_data'] ?? [])
            ->filter(fn ($v) => is_string($v) && trim($v) !== '')
            ->all();

        $payload = [
            'certificate_template_id' => $template?->id,
            'title' => $validated['title'] ?: ($course->title . ' — Verified Completion'),
            'custom_data' => ! empty($customData) ? $customData : ($existing?->custom_data ?? null),
            'issued_at' => $existing?->issued_at ?? now(),
        ];

        if ($existing) {
            $existing->update($payload);
            $issuedCert = $existing->fresh();
        } else {
            $issuedCert = Certificate::create(array_merge($payload, [
                'user_id' => $student->id,
                'course_id' => $course->id,
                'certificate_code' => 'C2W-' . strtoupper(Str::random(8)),
            ]));
        }

        if ($issuedCert->wasRecentlyCreated || $request->boolean('send_email', true)) {
            app(StudentMailService::class)->sendCourseCompletionCertificate($issuedCert);
        }

        AdminAuditService::log(
            'certificate.issued',
            "Issued certificate {$issuedCert->certificate_code} to {$student->email} ({$course->title}).",
            'certificate',
            $issuedCert->route_key,
            $issuedCert->certificate_code
        );

        return back()->with('success', "Certificate generated and emailed to {$student->name}.");
    }

    public function revokeCertificate(string $certificateId)
    {
        $cert = Certificate::findByRouteKeyOrFail($certificateId);
        $code = $cert->certificate_code;
        $cert->delete();

        AdminAuditService::log(
            'certificate.revoked',
            "Revoked certificate {$code}.",
            'certificate',
            $certificateId,
            $code
        );

        return back()->with('success', 'Certificate revoked.');
    }

    // ─── Courses CRUD & Show ───────────────────────────────────────────────────

    public function courses()
    {
        $courses = Course::with([
            'courseCategory:id,name,slug',
            'instructor:id,name,title,company,avatar_url,is_active',
            'certificateTemplate:id,name,course_type,layout_style',
        ])
            ->withCount(['enrollments', 'learningMaterials', 'assignments'])
            ->orderByDesc('created_at')
            ->get();

        $instructors = Instructor::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'title', 'company']);

        $certificateTemplates = CertificateTemplate::where('is_active', true)
            ->orderByDesc('is_default')
            ->orderBy('name')
            ->get(['id', 'name', 'course_type', 'layout_style', 'is_default']);

        $meta = $this->courseMetaOptions();

        return Inertia::render('Admin/Lms/Courses', [
            'courses' => $courses,
            'instructors' => $instructors,
            'certificateTemplates' => $certificateTemplates,
            'categories' => $meta['categories'],
        ]);
    }

    public function createCourse()
    {
        $instructors = Instructor::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'title', 'company', 'avatar_url']);

        $certificateTemplates = CertificateTemplate::where('is_active', true)
            ->orderByDesc('is_default')
            ->orderBy('name')
            ->get(['id', 'name', 'course_type', 'layout_style', 'is_default']);

        $meta = $this->courseMetaOptions();

        return Inertia::render('Admin/Lms/CourseForm', [
            'course' => null,
            'instructors' => $instructors,
            'certificateTemplates' => $certificateTemplates,
            'categories' => $meta['categories'],
            'levels' => $meta['levels'],
            'durations' => $meta['durations'],
            'installmentPolicy' => app(InstallmentPlanService::class)->globalPolicy(),
        ]);
    }

    public function showCourse(string $id)
    {
        $resolvedCourseId = Course::resolveOpaqueId($id);
        $course = Course::with([
            'courseCategory:id,name,slug',
            'instructor:id,name,email,title,company,specialties,bio,avatar_url,linkedin_url,github_url,is_active',
            'certificateTemplate:id,name,course_type,layout_style',
            'lessons' => fn ($q) => $q->with('learningMaterial:id,title,type,delivery_mode,resource_url,file_name')->orderBy('sort_order')->orderBy('id'),
            'learningMaterials' => fn ($q) => $q->orderByDesc('id'),
            'assignments' => fn ($q) => $q->withCount('submissions')->orderBy('due_date')->orderByDesc('id'),
            'enrollments' => fn ($q) => $q->with('user:id,name,email,cohort,target_role')->orderByDesc('enrolled_at'),
        ])->findOrFail($resolvedCourseId);

        $instructors = Instructor::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'title', 'company']);

        $certificateTemplates = CertificateTemplate::where('is_active', true)
            ->orderByDesc('is_default')
            ->orderBy('name')
            ->get(['id', 'name', 'course_type', 'layout_style', 'is_default']);

        return Inertia::render('Admin/Lms/CourseShow', [
            'course' => $course,
            'instructors' => $instructors,
            'certificateTemplates' => $certificateTemplates,
        ]);
    }

    public function editCourse(string $id)
    {
        $resolvedCourseId = Course::resolveOpaqueId($id);
        $course = Course::with([
            'courseCategory:id,name,slug',
            'instructor:id,name,title,company,avatar_url',
            'certificateTemplate:id,name,course_type,layout_style',
        ])->findOrFail($resolvedCourseId);

        $instructors = Instructor::orderByDesc('is_active')
            ->orderBy('name')
            ->get(['id', 'name', 'title', 'company', 'avatar_url', 'is_active']);

        $certificateTemplates = CertificateTemplate::where('is_active', true)
            ->orderByDesc('is_default')
            ->orderBy('name')
            ->get(['id', 'name', 'course_type', 'layout_style', 'is_default']);

        $meta = $this->courseMetaOptions();

        return Inertia::render('Admin/Lms/CourseForm', [
            'course' => $course,
            'instructors' => $instructors,
            'certificateTemplates' => $certificateTemplates,
            'categories' => $meta['categories'],
            'levels' => $meta['levels'],
            'durations' => $meta['durations'],
            'installmentPolicy' => app(InstallmentPlanService::class)->globalPolicy(),
        ]);
    }

    public function storeCourse(Request $request)
    {
        $validated = $this->validateCourse($request);
        $validated['slug'] = $this->uniqueCourseSlug(($validated['slug'] ?? '') ?: $validated['title']);

        $course = Course::create($validated);

        return redirect()
            ->route('admin.lms.courses.show', $course->route_key)
            ->with('success', 'Course created successfully.');
    }

    public function updateCourse(Request $request, string $id)
    {
        $course = Course::findByRouteKeyOrFail($id);
        $validated = $this->validateCourse($request, $course->id);
        $validated['slug'] = $this->uniqueCourseSlug(($validated['slug'] ?? '') ?: $validated['title'], $course->id);

        $course->update($validated);

        return redirect()
            ->route('admin.lms.courses.show', $course->route_key)
            ->with('success', 'Course updated successfully.');
    }

    public function assignCourseInstructor(Request $request, string $id)
    {
        $course = Course::findByRouteKeyOrFail($id);
        $validated = $request->validate([
            'instructor_id' => ['nullable', 'integer', 'exists:instructors,id'],
        ]);

        if (! empty($validated['instructor_id'])) {
            $instructor = Instructor::findOrFail((int) $validated['instructor_id']);
            $course->update([
                'instructor_id' => $instructor->id,
                'instructor_name' => $instructor->name,
            ]);
        } else {
            $course->update([
                'instructor_id' => null,
            ]);
        }

        return back()->with('success', 'Course instructor updated.');
    }

    public function destroyCourse(string $id)
    {
        $course = Course::findByRouteKeyOrFail($id);
        $title = $course->title;
        $course->delete();

        AdminAuditService::log(
            'course.deleted',
            "Deleted course '{$title}'.",
            'course',
            $id,
            $title
        );

        return redirect()
            ->route('admin.lms.courses')
            ->with('success', 'Course deleted successfully.');
    }

    // ─── Course Lessons Curriculum Builder ─────────────────────────────────────

    public function storeLesson(Request $request, string $courseId, LmsProgressService $progressService)
    {
        $course = Course::findByRouteKeyOrFail($courseId);
        $validated = $this->validateLesson($request, $course);

        $nextOrder = ((int) CourseLesson::where('course_id', $course->id)->max('sort_order')) + 1;

        CourseLesson::create(array_merge($validated, [
            'course_id' => $course->id,
            'sort_order' => $nextOrder,
        ]));

        // Keep course modules list aligned if admin typed a new module name
        $existingModules = is_array($course->modules) ? $course->modules : [];
        if (! in_array($validated['module_name'], $existingModules, true)) {
            $course->update(['modules' => array_values(array_merge($existingModules, [$validated['module_name']]))]);
        }

        $progressService->syncCourseTotalLessons($course);

        return back()->with('success', 'Lesson added to course curriculum.');
    }

    public function updateLesson(Request $request, string $courseId, string $lessonId, LmsProgressService $progressService)
    {
        $course = Course::findByRouteKeyOrFail($courseId);
        $resolvedLessonId = CourseLesson::resolveOpaqueId($lessonId);
        $lesson = CourseLesson::where('course_id', $course->id)->findOrFail($resolvedLessonId);
        $validated = $this->validateLesson($request, $course);

        $lesson->update($validated);

        $existingModules = is_array($course->modules) ? $course->modules : [];
        if (! in_array($validated['module_name'], $existingModules, true)) {
            $course->update(['modules' => array_values(array_merge($existingModules, [$validated['module_name']]))]);
        }

        $progressService->syncCourseTotalLessons($course);

        return back()->with('success', 'Lesson updated successfully.');
    }

    public function reorderLesson(Request $request, string $courseId, string $lessonId)
    {
        $course = Course::findByRouteKeyOrFail($courseId);
        $resolvedLessonId = CourseLesson::resolveOpaqueId($lessonId);
        $direction = $request->validate(['direction' => ['required', 'in:up,down']])['direction'];

        $lessons = CourseLesson::where('course_id', $course->id)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->values();

        $index = $lessons->search(fn ($l) => $l->id === $resolvedLessonId);
        if ($index === false) {
            abort(404);
        }

        $targetIndex = $direction === 'up' ? $index - 1 : $index + 1;
        if ($targetIndex >= 0 && $targetIndex < $lessons->count()) {
            $items = $lessons->all();
            [$items[$index], $items[$targetIndex]] = [$items[$targetIndex], $items[$index]];
            foreach ($items as $order => $item) {
                $item->update(['sort_order' => $order + 1]);
            }
        }

        return back()->with('success', 'Lesson order updated.');
    }

    public function destroyLesson(string $courseId, string $lessonId, LmsProgressService $progressService)
    {
        $course = Course::findByRouteKeyOrFail($courseId);
        $resolvedLessonId = CourseLesson::resolveOpaqueId($lessonId);
        $lesson = CourseLesson::where('course_id', $course->id)->findOrFail($resolvedLessonId);
        $lesson->delete();

        $progressService->syncCourseTotalLessons($course);

        return back()->with('success', 'Lesson removed from curriculum.');
    }

    private function validateLesson(Request $request, Course $course): array
    {
        $validated = $request->validate([
            'module_name' => ['required', 'string', 'max:150'],
            'title' => ['required', 'string', 'max:200'],
            'lesson_type' => ['required', 'in:reading,video,lab,link'],
            'duration_minutes' => ['nullable', 'integer', 'min:1', 'max:600'],
            'summary' => ['nullable', 'string', 'max:2000'],
            'content' => ['nullable', 'string', 'max:50000'],
            'video_url' => ['nullable', 'string', 'max:500', 'regex:/^https?:\/\/[^\s]+$/i'],
            'learning_material_id' => ['nullable', 'integer', 'exists:learning_materials,id'],
            'is_published' => ['nullable', 'boolean'],
        ]);

        if (! empty($validated['learning_material_id'])) {
            $belongsToCourse = LearningMaterial::where('id', (int) $validated['learning_material_id'])
                ->where('course_id', $course->id)
                ->exists();
            if (! $belongsToCourse) {
                $validated['learning_material_id'] = null;
            }
        }

        $validated['duration_minutes'] = (int) ($validated['duration_minutes'] ?? 20);
        $validated['is_published'] = $request->has('is_published') ? $request->boolean('is_published') : true;

        return $validated;
    }

    private function validateCourse(Request $request, ?int $ignoreId = null): array
    {
        $modulesRule = is_array($request->input('modules'))
            ? ['nullable', 'array', 'max:50']
            : ['nullable', 'string', 'max:5000'];

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('courses', 'slug')->ignore($ignoreId)],
            'course_category_id' => ['nullable', 'integer', 'exists:course_categories,id'],
            'category' => ['required_without:course_category_id', 'nullable', 'string', 'max:100'],
            'level' => ['required', 'string', 'max:60'],
            'duration' => ['required', 'string', 'max:60'],
            'description' => ['required', 'string', 'max:5000'],
            'instructor_id' => ['nullable', 'integer', 'exists:instructors,id'],
            'instructor_name' => ['required_without:instructor_id', 'nullable', 'string', 'max:150'],
            'total_lessons' => ['required', 'integer', 'min:1', 'max:500'],
            'price' => ['nullable', 'numeric', 'min:0', 'max:9999999'],
            'discount_price' => ['nullable', 'numeric', 'min:0', 'max:9999999'],
            'is_free' => ['nullable', 'boolean'],
            'allow_installments' => ['nullable', 'boolean'],
            'installment_count' => ['nullable', 'integer', 'min:2', 'max:12'],
            'installment_frequency' => ['nullable', 'in:auto_duration,weekly,biweekly,monthly,custom_days'],
            'installment_interval_days' => ['nullable', 'integer', 'min:1', 'max:365'],
            'installment_plan_json' => ['nullable', 'array', 'max:12'],
            'installment_plan_json.*.label' => ['nullable', 'string', 'max:80'],
            'installment_plan_json.*.amount' => ['nullable', 'numeric', 'min:1', 'max:9999999'],
            'installment_plan_json.*.due_days' => ['nullable', 'integer', 'min:0', 'max:730'],
            'thumbnail' => ['nullable', 'string', 'max:500', 'regex:/^(\/(storage|uploads)\/.*|https?:\/\/.*)$/i'],
            'modules' => $modulesRule,
            'modules.*' => ['string', 'max:200'],
            'status' => ['required', 'in:published,draft'],
            'certificate_template_id' => ['nullable', 'integer', 'exists:certificate_templates,id'],
        ]);

        if (! empty($validated['course_category_id'])) {
            $categoryModel = CourseCategory::find((int) $validated['course_category_id']);
            if ($categoryModel) {
                $validated['category'] = $categoryModel->name;
            }
        } elseif (! empty($validated['category'])) {
            $matchedCat = CourseCategory::whereRaw('LOWER(name) = ?', [strtolower(trim($validated['category']))])->first();
            if ($matchedCat) {
                $validated['course_category_id'] = $matchedCat->id;
                $validated['category'] = $matchedCat->name;
            }
        }

        if (! empty($validated['instructor_id'])) {
            $instructor = Instructor::find((int) $validated['instructor_id']);
            if ($instructor) {
                $validated['instructor_name'] = $instructor->name;
            }
        }
        $validated['instructor_name'] = trim((string) ($validated['instructor_name'] ?? '')) ?: (Setting::siteName() . ' Faculty');

        $rawModules = $request->input('modules');
        $modulesList = is_array($rawModules)
            ? collect($rawModules)->map(fn ($line) => trim((string) $line))->filter()->values()->all()
            : collect(preg_split('/\r\n|\r|\n/', (string) ($validated['modules'] ?? '')))
                ->map(fn ($line) => trim($line))
                ->filter()
                ->values()
                ->all();

        $validated['modules'] = $modulesList;
        $validated['is_free'] = $request->boolean('is_free');
        $validated['price'] = $validated['is_free']
            ? 0.0
            : round((float) ($validated['price'] ?? 0), 2);
        $rawDiscount = $validated['discount_price'] ?? null;
        $validated['discount_price'] = (! $validated['is_free'] && $rawDiscount !== null && $rawDiscount !== '' && (float) $rawDiscount > 0 && (float) $rawDiscount < $validated['price'])
            ? round((float) $rawDiscount, 2)
            : null;

        $effectivePrice = $validated['is_free']
            ? 0.0
            : ($validated['discount_price'] ?? $validated['price']);

        $installmentService = app(InstallmentPlanService::class);
        $recommended = $installmentService->recommendPlanForDuration($validated['duration'] ?? null);

        $allowInstallments = ! $validated['is_free'] && $effectivePrice > 0 && $request->boolean('allow_installments');
        $validated['allow_installments'] = $allowInstallments;

        if ($allowInstallments) {
            $count = max(2, min(12, (int) ($validated['installment_count'] ?: $recommended['count'])));
            $frequency = $validated['installment_frequency'] ?: $recommended['frequency'];
            $intervalDays = match ($frequency) {
                'weekly' => 7,
                'biweekly' => 14,
                'monthly' => 30,
                'auto_duration' => max(7, (int) floor($recommended['duration_days'] / $count)),
                'custom_days' => max(1, min(365, (int) ($validated['installment_interval_days'] ?: $recommended['interval_days']))),
                default => 30,
            };

            $validated['installment_count'] = $count;
            $validated['installment_frequency'] = $frequency;
            $validated['installment_interval_days'] = $intervalDays;

            $rawCustom = $request->input('installment_plan_json');
            if (is_array($rawCustom) && count($rawCustom) > 0) {
                $normalizedPlan = $installmentService->normalizeCustomPlanRows($rawCustom, $effectivePrice, $count, $intervalDays);
                if ($normalizedPlan === null) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'installment_plan_json' => "Custom installment amounts must include {$count} tranches and sum exactly to the effective course fee (" . number_format($effectivePrice, 2) . ').',
                    ]);
                }
                $validated['installment_plan_json'] = $normalizedPlan;
            } else {
                $validated['installment_plan_json'] = null;
            }
        } else {
            $validated['installment_count'] = null;
            $validated['installment_frequency'] = null;
            $validated['installment_interval_days'] = null;
            $validated['installment_plan_json'] = null;
        }

        return $validated;
    }

    private function uniqueCourseSlug(string $source, ?int $ignoreId = null): string
    {
        $base = Str::slug($source) ?: 'course';
        $slug = $base;
        $i = 1;
        while (Course::where('slug', $slug)->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }

    // ─── Course Categories & Meta Options CRUD ────────────────────────────────

    private function courseMetaOptions(): array
    {
        $categories = CourseCategory::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'slug', 'description']);

        $defaultLevels = [
            'Beginner',
            'Beginner to Job-Ready',
            'Foundational',
            'Intermediate',
            'Intermediate / Career Track',
            'Intermediate / Job-Ready',
            'Advanced',
        ];
        $savedLevels = json_decode((string) Setting::getValue('lms_course_levels', '[]'), true);
        $dbLevels = Course::whereNotNull('level')->distinct()->pluck('level')->all();
        $levels = collect(array_merge(
            $defaultLevels,
            is_array($savedLevels) ? $savedLevels : [],
            $dbLevels
        ))->map(fn ($v) => trim((string) $v))->filter()->unique()->values()->all();

        $defaultDurations = [
            '4 Weeks',
            '6 Weeks',
            '8 Weeks',
            '12 Weeks',
            '16 Weeks',
            '20 Weeks',
            '24 Weeks',
            'Self-Paced',
        ];
        $savedDurations = json_decode((string) Setting::getValue('lms_course_durations', '[]'), true);
        $dbDurations = Course::whereNotNull('duration')->distinct()->pluck('duration')->all();
        $durations = collect(array_merge(
            $defaultDurations,
            is_array($savedDurations) ? $savedDurations : [],
            $dbDurations
        ))->map(fn ($v) => trim((string) $v))->filter()->unique()->values()->all();

        return [
            'categories' => $categories,
            'levels' => $levels,
            'durations' => $durations,
        ];
    }

    public function categories()
    {
        $categories = CourseCategory::withCount('courses')
            ->orderByDesc('is_active')
            ->orderBy('name')
            ->get();

        return Inertia::render('Admin/Lms/Categories', [
            'categories' => $categories,
        ]);
    }

    public function storeCategory(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:500'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $name = trim($validated['name']);
        $exists = CourseCategory::whereRaw('LOWER(name) = ?', [strtolower($name)])->exists();
        if ($exists) {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'A course category with this name already exists.',
                    'errors' => ['name' => ['A course category with this name already exists.']],
                ], 422);
            }
            return back()->withErrors(['name' => 'A course category with this name already exists.']);
        }

        $baseSlug = Str::slug($name) ?: 'category';
        $slug = $baseSlug;
        $i = 1;
        while (CourseCategory::where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$i}";
            $i++;
        }

        $category = CourseCategory::create([
            'name' => $name,
            'slug' => $slug,
            'description' => trim((string) ($validated['description'] ?? '')) ?: null,
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : true,
        ]);

        if ($request->expectsJson()) {
            return response()->json([
                'category' => array_merge(
                    $category->only(['id', 'name', 'slug', 'description', 'is_active']),
                    ['route_key' => $category->route_key]
                ),
                'message' => "Course category '{$category->name}' created.",
            ], 201);
        }

        return back()->with('success', "Course category '{$category->name}' created.");
    }

    public function updateCategory(Request $request, string $id)
    {
        $category = CourseCategory::findByRouteKeyOrFail($id);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:500'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $name = trim($validated['name']);
        $duplicate = CourseCategory::whereRaw('LOWER(name) = ?', [strtolower($name)])
            ->where('id', '!=', $category->id)
            ->exists();
        if ($duplicate) {
            return back()->withErrors(['name' => 'Another category with this name already exists.']);
        }

        $category->update([
            'name' => $name,
            'description' => trim((string) ($validated['description'] ?? '')) ?: null,
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : $category->is_active,
        ]);

        Course::where('course_category_id', $category->id)
            ->update(['category' => $category->name]);

        return back()->with('success', "Course category '{$category->name}' updated.");
    }

    public function destroyCategory(string $id)
    {
        $category = CourseCategory::findByRouteKeyOrFail($id);
        $name = $category->name;
        Course::where('course_category_id', $category->id)
            ->update(['course_category_id' => null]);
        $category->delete();

        return back()->with('success', "Course category '{$name}' deleted.");
    }

    public function storeCourseMetaOption(Request $request)
    {
        $validated = $request->validate([
            'type' => ['required', 'in:level,duration'],
            'value' => ['required', 'string', 'max:60'],
        ]);

        $value = trim($validated['value']);
        $settingKey = $validated['type'] === 'level' ? 'lms_course_levels' : 'lms_course_durations';
        $meta = $this->courseMetaOptions();
        $existingList = $validated['type'] === 'level' ? $meta['levels'] : $meta['durations'];

        $matched = collect($existingList)->first(fn ($item) => strtolower($item) === strtolower($value));
        $finalValue = $matched ?: $value;

        if (! $matched) {
            $updatedList = array_values(array_unique(array_merge($existingList, [$value])));
            Setting::setValue($settingKey, json_encode($updatedList));
        } else {
            $updatedList = $existingList;
        }

        if ($request->expectsJson()) {
            return response()->json([
                'type' => $validated['type'],
                'value' => $finalValue,
                'options' => $updatedList,
                'message' => ucfirst($validated['type']) . " '{$finalValue}' is ready.",
            ], 201);
        }

        return back()->with('success', ucfirst($validated['type']) . " option saved.");
    }

    // ─── Learning Materials CRUD ───────────────────────────────────────────────

    public function materials(Request $request)
    {
        $rawCourse = (string) $request->input('course_id', '');
        $courseId = OpaqueId::decode($rawCourse, 'course') ?: ($request->integer('course_id') ?: null);

        $materials = LearningMaterial::with('course:id,title')
            ->when($courseId, fn ($q) => $q->where('course_id', $courseId))
            ->orderByDesc('id')
            ->get();

        $courses = Course::orderBy('title')->get(['id', 'title', 'status']);

        return Inertia::render('Admin/Lms/Materials', [
            'materials' => $materials,
            'courses' => $courses,
            'topics' => Setting::materialTopics(),
            'selectedCourseId' => $courseId,
            'selectedCourseKey' => $courseId ? OpaqueId::encode('course', $courseId) : null,
        ]);
    }

    public function storeMaterialTopic(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', 'regex:/^[^<>]+$/u'],
        ], [
            'name.regex' => 'Topic name cannot contain HTML angle brackets (< or >).',
        ]);

        $name = preg_replace('/\s+/', ' ', trim((string) $validated['name'])) ?? '';
        if ($name === '') {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'Topic name cannot be empty.',
                    'errors' => ['name' => ['Topic name cannot be empty.']],
                ], 422);
            }
            return back()->withErrors(['name' => 'Topic name cannot be empty.']);
        }

        $existing = Setting::materialTopics();
        $matched = collect($existing)->first(fn ($t) => mb_strtolower($t) === mb_strtolower($name));
        if ($matched) {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => "Topic '{$matched}' already exists.",
                    'errors' => ['name' => ["Topic '{$matched}' already exists."]],
                ], 422);
            }
            return back()->withErrors(['name' => "Topic '{$matched}' already exists."]);
        }

        $saved = json_decode((string) Setting::getValue('lms_material_topics', '[]'), true);
        $updated = array_values(array_unique(array_merge(is_array($saved) ? $saved : [], [$name])));
        Setting::setValue('lms_material_topics', json_encode($updated));

        AdminAuditService::log(
            'material_topic.created',
            "Created course learning material topic '{$name}'.",
            'setting',
            'lms_material_topics',
            $name
        );

        $allTopics = Setting::materialTopics();
        if ($request->expectsJson()) {
            return response()->json([
                'topic' => $name,
                'topics' => $allTopics,
                'message' => "Material topic '{$name}' created.",
            ], 201);
        }

        return back()->with('success', "Material topic '{$name}' added.");
    }

    public function destroyMaterialTopic(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
        ]);

        $name = trim((string) $validated['name']);
        $defaults = ['python', 'javascript', 'react', 'java', 'sql', 'data science'];
        if (in_array(mb_strtolower($name), $defaults, true)) {
            $msg = "Core topic '{$name}' cannot be deleted.";
            return $request->expectsJson()
                ? response()->json(['message' => $msg, 'errors' => ['name' => [$msg]]], 422)
                : back()->withErrors(['name' => $msg]);
        }

        $inUseCount = LearningMaterial::whereRaw('LOWER(topic) = ?', [mb_strtolower($name)])->count();
        if ($inUseCount > 0) {
            $msg = "Cannot delete '{$name}' because {$inUseCount} learning material(s) use this topic.";
            return $request->expectsJson()
                ? response()->json(['message' => $msg, 'errors' => ['name' => [$msg]]], 422)
                : back()->withErrors(['name' => $msg]);
        }

        $saved = json_decode((string) Setting::getValue('lms_material_topics', '[]'), true);
        $remaining = collect(is_array($saved) ? $saved : [])
            ->filter(fn ($t) => mb_strtolower(trim((string) $t)) !== mb_strtolower($name))
            ->values()
            ->all();
        Setting::setValue('lms_material_topics', json_encode($remaining));

        AdminAuditService::log(
            'material_topic.deleted',
            "Deleted unused course learning material topic '{$name}'.",
            'setting',
            'lms_material_topics',
            $name
        );

        $allTopics = Setting::materialTopics();
        if ($request->expectsJson()) {
            return response()->json([
                'topics' => $allTopics,
                'message' => "Topic '{$name}' removed.",
            ]);
        }

        return back()->with('success', "Topic '{$name}' removed.");
    }

    public function storeMaterial(Request $request, LmsFileService $fileService)
    {
        $validated = $this->validateMaterial($request);
        $data = $this->prepareMaterialPayload($request, $validated, null, $fileService);

        LearningMaterial::create($data);

        return back()->with('success', 'Course learning material created.');
    }

    public function updateMaterial(Request $request, string $id, LmsFileService $fileService)
    {
        $material = LearningMaterial::findByRouteKeyOrFail($id);
        $validated = $this->validateMaterial($request, $material);
        $data = $this->prepareMaterialPayload($request, $validated, $material, $fileService);

        $material->update($data);

        return back()->with('success', 'Course learning material updated.');
    }

    public function downloadMaterial(string $id, LmsFileService $fileService)
    {
        $material = LearningMaterial::findByRouteKeyOrFail($id);

        return $fileService->downloadPrivateFile($material->file_path, $material->file_name);
    }

    public function destroyMaterial(string $id, LmsFileService $fileService)
    {
        $material = LearningMaterial::findByRouteKeyOrFail($id);
        $fileService->deletePrivateFile($material->file_path);
        $material->delete();

        return back()->with('success', 'Learning material deleted.');
    }

    private function validateMaterial(Request $request, ?LearningMaterial $existing = null): array
    {
        if (! $request->filled('delivery_mode')) {
            $inferredMode = $request->hasFile('file')
                ? 'downloadable'
                : ($request->filled('reading_content') ? 'reading' : 'url');
            $request->merge(['delivery_mode' => $inferredMode]);
        }

        if ($request->has('topic')) {
            $request->merge(['topic' => preg_replace('/\s+/', ' ', trim((string) $request->input('topic', '')))]);
        }

        $allowedMimes = implode(',', LmsFileService::ALLOWED_EXTENSIONS);
        $hasExistingFile = (bool) ($existing && $existing->file_path);

        return $request->validate([
            'course_id' => ['required', 'integer', 'exists:courses,id'],
            'title' => ['required', 'string', 'max:255'],
            'topic' => ['required', 'string', 'max:100', 'regex:/^[^<>]+$/u'],
            'type' => ['required', 'in:guide,video,cheatsheet,lab,slides'],
            'delivery_mode' => ['required', 'in:url,downloadable,reading'],
            'resource_url' => [
                'nullable',
                'required_if:delivery_mode,url',
                'string',
                'max:500',
                'regex:/^(\/[a-zA-Z0-9\-\/_]*|https?:\/\/[^\s]+)$/i',
            ],
            'reading_content' => ['nullable', 'required_if:delivery_mode,reading', 'string', 'max:30000'],
            'file' => [
                Rule::requiredIf(fn () => $request->input('delivery_mode') === 'downloadable' && ! $hasExistingFile),
                'nullable',
                'file',
                "mimes:{$allowedMimes}",
                'max:15360',
            ],
            'duration_minutes' => ['required', 'integer', 'min:1', 'max:600'],
            'description' => ['required', 'string', 'max:3000'],
        ], [
            'topic.regex' => 'Topic cannot contain HTML angle brackets (< or >).',
        ]);
    }

    private function prepareMaterialPayload(Request $request, array $validated, ?LearningMaterial $existing, LmsFileService $fileService): array
    {
        $mode = $validated['delivery_mode'];
        $cleanTopic = trim((string) $validated['topic']);
        $payload = [
            'course_id' => $validated['course_id'],
            'title' => $validated['title'],
            'topic' => $cleanTopic,
            'type' => $validated['type'],
            'delivery_mode' => $mode,
            'duration_minutes' => $validated['duration_minutes'],
            'description' => $validated['description'],
        ];

        if ($mode === 'url') {
            if ($existing?->file_path) {
                $fileService->deletePrivateFile($existing->file_path);
            }
            $payload['resource_url'] = $validated['resource_url'];
            $payload['reading_content'] = null;
            $payload['file_path'] = null;
            $payload['file_name'] = null;
            $payload['file_size'] = null;
            $payload['mime_type'] = null;
        } elseif ($mode === 'reading') {
            if ($existing?->file_path) {
                $fileService->deletePrivateFile($existing->file_path);
            }
            $payload['resource_url'] = null;
            $payload['reading_content'] = $validated['reading_content'];
            $payload['file_path'] = null;
            $payload['file_name'] = null;
            $payload['file_size'] = null;
            $payload['mime_type'] = null;
        } else {
            // downloadable
            $payload['resource_url'] = null;
            $payload['reading_content'] = null;
            if ($request->hasFile('file')) {
                if ($existing?->file_path) {
                    $fileService->deletePrivateFile($existing->file_path);
                }
                $stored = $fileService->storePrivateFile($request->file('file'), 'materials');
                $payload = array_merge($payload, $stored);
            }
        }

        return $payload;
    }

    // ─── Assignments, Submissions Grading & Projects Review ────────────────────

    public function assignments(Request $request)
    {
        $rawCourse = (string) $request->input('course_id', '');
        $courseId = OpaqueId::decode($rawCourse, 'course') ?: ($request->integer('course_id') ?: null);

        $assignments = Assignment::with('course:id,title')
            ->when($courseId, fn ($q) => $q->where('course_id', $courseId))
            ->withCount('submissions')
            ->orderByDesc('id')
            ->get();

        $submissions = AssignmentSubmission::with(['assignment.course:id,title', 'user:id,name,email,cohort'])
            ->when($courseId, fn ($q) => $q->whereHas('assignment', fn ($sub) => $sub->where('course_id', $courseId)))
            ->orderByDesc('submitted_at')
            ->get();

        $projects = StudentProject::with(['user:id,name,email,cohort', 'course:id,title'])
            ->when($courseId, fn ($q) => $q->where('course_id', $courseId))
            ->orderByDesc('updated_at')
            ->get();

        $courses = Course::orderBy('title')->get(['id', 'title']);

        return Inertia::render('Admin/Lms/Assignments', [
            'assignments' => $assignments,
            'submissions' => $submissions,
            'projects' => $projects,
            'courses' => $courses,
            'selectedCourseId' => $courseId,
            'selectedCourseKey' => $courseId ? OpaqueId::encode('course', $courseId) : null,
        ]);
    }

    public function storeAssignment(Request $request, LmsFileService $fileService)
    {
        $validated = $this->validateAssignment($request);
        $data = $this->prepareAssignmentPayload($request, $validated, null, $fileService);

        Assignment::create($data);

        return back()->with('success', 'Course assignment created.');
    }

    public function updateAssignment(Request $request, string $id, LmsFileService $fileService)
    {
        $assignment = Assignment::findByRouteKeyOrFail($id);
        $validated = $this->validateAssignment($request, $assignment);
        $data = $this->prepareAssignmentPayload($request, $validated, $assignment, $fileService);

        $assignment->update($data);

        return back()->with('success', 'Course assignment updated.');
    }

    public function downloadAssignment(string $id, LmsFileService $fileService)
    {
        $assignment = Assignment::findByRouteKeyOrFail($id);

        return $fileService->downloadPrivateFile($assignment->file_path, $assignment->file_name);
    }

    public function destroyAssignment(string $id, LmsFileService $fileService)
    {
        $resolvedId = Assignment::resolveOpaqueId($id);
        $assignment = Assignment::with('submissions')->findOrFail($resolvedId);
        $fileService->deletePrivateFile($assignment->file_path);
        foreach ($assignment->submissions as $sub) {
            $fileService->deletePrivateFile($sub->submission_file_path);
        }
        $assignment->delete();

        return back()->with('success', 'Assignment deleted.');
    }

    public function downloadSubmission(string $submissionId, LmsFileService $fileService)
    {
        $submission = AssignmentSubmission::findByRouteKeyOrFail($submissionId);

        return $fileService->downloadPrivateFile($submission->submission_file_path, $submission->submission_file_name);
    }

    private function validateAssignment(Request $request, ?Assignment $existing = null): array
    {
        if (! $request->filled('delivery_mode')) {
            $inferredMode = $request->hasFile('file')
                ? 'downloadable'
                : ($request->filled('resource_url') ? 'url' : 'reading');
            $request->merge(['delivery_mode' => $inferredMode]);
        }

        $allowedMimes = implode(',', LmsFileService::ALLOWED_EXTENSIONS);
        $hasExistingFile = (bool) ($existing && $existing->file_path);

        return $request->validate([
            'course_id' => ['required', 'integer', 'exists:courses,id'],
            'title' => ['required', 'string', 'max:255'],
            'module_name' => ['nullable', 'string', 'max:150'],
            'delivery_mode' => ['required', 'in:reading,url,downloadable'],
            'description' => ['required', 'string', 'max:4000'],
            'resource_url' => [
                'nullable',
                'required_if:delivery_mode,url',
                'string',
                'max:500',
                'regex:/^(\/[a-zA-Z0-9\-\/_]*|https?:\/\/[^\s]+)$/i',
            ],
            'reading_content' => ['nullable', 'string', 'max:30000'],
            'file' => [
                Rule::requiredIf(fn () => $request->input('delivery_mode') === 'downloadable' && ! $hasExistingFile),
                'nullable',
                'file',
                "mimes:{$allowedMimes}",
                'max:15360',
            ],
            'due_date' => ['nullable', 'date'],
            'max_score' => ['required', 'integer', 'min:1', 'max:1000'],
        ]);
    }

    private function prepareAssignmentPayload(Request $request, array $validated, ?Assignment $existing, LmsFileService $fileService): array
    {
        $mode = $validated['delivery_mode'];
        $payload = [
            'course_id' => $validated['course_id'],
            'title' => $validated['title'],
            'module_name' => $validated['module_name'] ?? null,
            'delivery_mode' => $mode,
            'description' => $validated['description'],
            'due_date' => $validated['due_date'] ?? null,
            'max_score' => $validated['max_score'],
        ];

        if ($mode === 'url') {
            if ($existing?->file_path) {
                $fileService->deletePrivateFile($existing->file_path);
            }
            $payload['resource_url'] = $validated['resource_url'];
            $payload['reading_content'] = null;
            $payload['file_path'] = null;
            $payload['file_name'] = null;
            $payload['file_size'] = null;
            $payload['mime_type'] = null;
        } elseif ($mode === 'reading') {
            if ($existing?->file_path) {
                $fileService->deletePrivateFile($existing->file_path);
            }
            $payload['resource_url'] = null;
            $payload['reading_content'] = $validated['reading_content'] ?? null;
            $payload['file_path'] = null;
            $payload['file_name'] = null;
            $payload['file_size'] = null;
            $payload['mime_type'] = null;
        } else {
            // downloadable
            $payload['resource_url'] = null;
            $payload['reading_content'] = null;
            if ($request->hasFile('file')) {
                if ($existing?->file_path) {
                    $fileService->deletePrivateFile($existing->file_path);
                }
                $stored = $fileService->storePrivateFile($request->file('file'), 'assignments');
                $payload = array_merge($payload, $stored);
            }
        }

        return $payload;
    }

    public function gradeSubmission(Request $request, string $submissionId)
    {
        $resolvedId = AssignmentSubmission::resolveOpaqueId($submissionId);
        $submission = AssignmentSubmission::with('assignment')->findOrFail($resolvedId);
        $maxScore = max(1, (int) ($submission->assignment->max_score ?? 100));

        $validated = $request->validate([
            'score' => ['required', 'integer', 'min:0', "max:{$maxScore}"],
            'feedback' => ['nullable', 'string', 'max:3000'],
        ]);

        $submission->update([
            'score' => $validated['score'],
            'feedback' => $validated['feedback'] ?? '',
            'status' => 'graded',
        ]);

        return back()->with('success', 'Assignment submission graded.');
    }

    public function reviewProject(Request $request, string $projectId)
    {
        $project = StudentProject::findByRouteKeyOrFail($projectId);

        $validated = $request->validate([
            'status' => ['required', 'in:in_progress,submitted,approved'],
            'progress_percent' => ['required', 'integer', 'min:0', 'max:100'],
            'mentor_feedback' => ['nullable', 'string', 'max:3000'],
        ]);

        $project->update($validated);

        return back()->with('success', 'Student project review updated.');
    }
}
