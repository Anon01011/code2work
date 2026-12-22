<?php

namespace Tests\Feature;

use App\Models\Assignment;
use App\Models\BlogPost;
use App\Models\ContactInquiry;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\LearningMaterial;
use App\Models\NewsletterSubscriber;
use App\Models\Page;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\StudentProject;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Code2WorkPlatformTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Cache::flush();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_all_public_sitemap_routes_return_ok_without_lumira_branding(): void
    {
        $routes = [
            '/',
            '/programs',
            '/programs/full-stack-development',
            '/programs/data-science',
            '/learning-experience',
            '/learning-experience/how-it-works',
            '/learning-experience/live-projects',
            '/learning-experience/hybrid-learning',
            '/learning-experience/mentors',
            '/career-support',
            '/career-support/career-preparation',
            '/career-support/resume-building',
            '/career-support/student-success-stories',
            '/learning-resources',
            '/learning-resources/python',
            '/learning-resources/javascript',
            '/learning-resources/react',
            '/learning-resources/java',
            '/learning-resources/sql',
            '/learning-resources/data-science',
            '/pricing-scholarships',
            '/about',
            '/blog',
            '/contact',
            '/events',
            '/sitemap.xml',
        ];

        foreach ($routes as $uri) {
            $response = $this->get($uri);
            $response->assertStatus(200);
            $this->assertStringNotContainsStringIgnoringCase('lumira', $response->getContent());
        }
    }

    public function test_blog_listing_filter_and_detail_route_work(): void
    {
        $post = BlogPost::where('status', 'published')->firstOrFail();

        $this->get('/blog?category=' . urlencode($post->category))
            ->assertStatus(200)
            ->assertSee($post->title);

        $this->get('/blog/' . $post->slug)
            ->assertStatus(200)
            ->assertSee($post->title);
    }

    public function test_contact_and_newsletter_forms_persist_data(): void
    {
        $contactResponse = $this->post('/contact/submit', [
            'name' => 'Aarav Patel',
            'email' => 'aarav@example.com',
            'subject' => 'Full Stack Development',
            'message' => 'Interested in the upcoming cohort.',
        ]);

        $contactResponse->assertRedirect();
        $this->assertTrue(
            ContactInquiry::where('email', 'aarav@example.com')
                ->where('name', 'Aarav Patel')
                ->exists()
        );

        $newsletterResponse = $this->post('/newsletter/subscribe', [
            'email' => 'reader@example.com',
        ]);

        $newsletterResponse->assertRedirect();
        $this->assertTrue(
            NewsletterSubscriber::where('email', 'reader@example.com')->exists()
        );
    }

    public function test_sensitive_settings_are_never_exposed_in_public_inertia_props(): void
    {
        Setting::updateOrCreate(['key' => 'smtp_password'], ['value' => 'super-secret-smtp-token']);
        Setting::updateOrCreate(['key' => 'mail_password'], ['value' => 'legacy-secret-mail-token']);
        Setting::updateOrCreate(['key' => 'admin_login_key'], ['value' => 'secret-admin-key-value']);
        Setting::updateOrCreate(['key' => 'custom_admin_slug'], ['value' => 'secret-admin-portal-slug']);

        Cache::flush();

        // Hit twice so CheckMaintenanceMode + HandleInertiaRequests cache paths are both exercised
        $first = $this->get('/');
        $first->assertStatus(200);

        $second = $this->get('/about');
        $second->assertStatus(200);

        $content = $second->getContent();
        $this->assertStringNotContainsString('super-secret-smtp-token', $content);
        $this->assertStringNotContainsString('legacy-secret-mail-token', $content);
        $this->assertStringNotContainsString('secret-admin-key-value', $content);
        $this->assertStringNotContainsString('secret-admin-portal-slug', $content);
    }

    public function test_dashboard_and_login_redirect_by_user_role(): void
    {
        $admin = User::where('email', 'admin@code2work.io')->firstOrFail();
        $student = User::where('email', 'student@code2work.io')->firstOrFail();

        $this->actingAs($admin)->get('/dashboard')->assertRedirect(route('admin.dashboard'));
        $this->actingAs($student)->get('/dashboard')->assertRedirect(route('student.dashboard'));
    }

    public function test_all_student_portal_pages_and_workflows_enforce_ownership(): void
    {
        $student = User::where('email', 'student@code2work.io')->firstOrFail();
        $otherStudent = User::factory()->create(['is_admin' => false]);

        // Student cannot access Admin CMS
        $this->actingAs($student)->get('/admin')->assertStatus(403);

        // All 8 Student Portal views load cleanly
        $studentPages = [
            '/student',
            '/student/courses',
            '/student/assignments',
            '/student/projects',
            '/student/materials',
            '/student/progress',
            '/student/certificates',
            '/student/profile',
        ];
        foreach ($studentPages as $uri) {
            $this->actingAs($student)->get($uri)->assertStatus(200);
        }

        // Enroll in an un-enrolled published course if available, or test progress update on existing enrollment
        $enrollment = Enrollment::where('user_id', $student->id)->firstOrFail();
        $totalLessons = max(1, (int) $enrollment->course->total_lessons);

        // Legacy client-side enrollment progress manipulation cannot forge 100% completion or certificates
        $this->actingAs($student)
            ->patch("/student/enrollments/{$enrollment->route_key}/progress", [
                'completed_lessons' => $totalLessons,
            ])
            ->assertStatus(422);

        $this->assertDatabaseMissing('certificates', [
            'user_id' => $student->id,
            'course_id' => $enrollment->course_id,
        ]);

        // IDOR check: another student cannot mutate this student's enrollment or project
        $this->actingAs($otherStudent)
            ->patch("/student/enrollments/{$enrollment->route_key}/progress", [
                'completed_lessons' => 1,
            ])
            ->assertStatus(404);

        $project = StudentProject::where('user_id', $student->id)->firstOrFail();
        $this->actingAs($otherStudent)
            ->put("/student/projects/{$project->route_key}", [
                'title' => 'Hijacked',
                'summary' => 'Attempted hijack',
                'status' => 'submitted',
                'progress_percent' => 100,
            ])
            ->assertStatus(404);

        // Submit an assignment & toggle a material
        $assignment = Assignment::where('course_id', $enrollment->course_id)->firstOrFail();
        $this->actingAs($student)
            ->post("/student/assignments/{$assignment->route_key}/submit", [
                'submission_url' => 'https://github.com/code2work-demo/solution',
                'notes' => 'Tests passing.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('assignment_submissions', [
            'assignment_id' => $assignment->id,
            'user_id' => $student->id,
            'status' => 'submitted',
        ]);

        $enrolledCourseIds = Enrollment::where('user_id', $student->id)->pluck('course_id')->all();
        $material = LearningMaterial::whereIn('course_id', $enrolledCourseIds)->firstOrFail();
        $this->actingAs($student)->post("/student/materials/{$material->route_key}/toggle")->assertRedirect();

        $unenrolledMaterial = LearningMaterial::whereNotIn('course_id', $enrolledCourseIds)->firstOrFail();
        $this->actingAs($student)->post("/student/materials/{$unenrolledMaterial->route_key}/toggle")->assertStatus(403);

        // Update profile
        $this->actingAs($student)
            ->patch('/student/profile', [
                'name' => 'Maya Lin Updated',
                'email' => $student->email,
                'target_role' => 'Staff Full Stack Engineer',
            ])
            ->assertRedirect();

        $this->assertSame('Maya Lin Updated', $student->fresh()->name);
    }

    public function test_saving_draft_on_published_cms_page_preserves_live_blocks(): void
    {
        $admin = User::where('email', 'admin@code2work.io')->firstOrFail();
        $page = Page::where('slug', 'about')->where('status', 'published')->firstOrFail();
        $originalBlocks = $page->blocks;

        $draftBlocks = [
            ['type' => 'rich_text', 'data' => ['title' => 'Unpublished Draft Title', 'text' => 'Draft body']],
        ];

        $this->actingAs($admin)
            ->put("/admin/pages/{$page->route_key}", [
                'title' => $page->title,
                'slug' => $page->slug,
                'blocks' => $draftBlocks,
                'is_draft' => true,
            ])
            ->assertRedirect();

        $fresh = $page->fresh();
        $this->assertSame('published', $fresh->status);
        $this->assertSame($originalBlocks, $fresh->blocks);
        $this->assertSame($draftBlocks, $fresh->draft_blocks);
    }

    public function test_new_student_sees_no_materials_until_assigned_and_admin_lms_crud_works(): void
    {
        // Self-registered student starts with 0 enrollments and 0 visible materials
        $this->post('/register', [
            'name' => 'Priya Student',
            'email' => 'priya.new@example.com',
            'password' => 'StrongPass!2026',
            'password_confirmation' => 'StrongPass!2026',
            'accept_legal' => true,
        ])->assertRedirect(route('student.dashboard', absolute: false));

        $newStudent = User::where('email', 'priya.new@example.com')->firstOrFail();
        $this->assertSame(0, Enrollment::where('user_id', $newStudent->id)->count());

        $anyMaterial = LearningMaterial::firstOrFail();
        $this->actingAs($newStudent)->post("/student/materials/{$anyMaterial->route_key}/toggle")->assertStatus(403);
        $this->actingAs($newStudent)->post('/student/courses/' . $anyMaterial->course->route_key . '/enroll')->assertStatus(403);

        // Admin creates a new course, material, assignment, and assigns course to the new student
        $admin = User::where('email', 'admin@code2work.io')->firstOrFail();

        $this->actingAs($admin)->post('/admin/lms/courses', [
            'title' => 'AI Systems Engineering',
            'slug' => 'ai-systems-engineering',
            'category' => 'Applied AI',
            'level' => 'Advanced',
            'duration' => '12 Weeks',
            'description' => 'Build retrieval systems and monitored ML pipelines.',
            'instructor_name' => 'Dr. Maya Lin',
            'total_lessons' => 12,
            'status' => 'published',
        ])->assertRedirect();

        $course = \App\Models\Course::where('slug', 'ai-systems-engineering')->firstOrFail();

        $this->actingAs($admin)->post('/admin/lms/materials', [
            'course_id' => $course->id,
            'title' => 'Vector Indexing Deep Dive',
            'topic' => 'Python',
            'type' => 'guide',
            'resource_url' => '/learning-resources/python',
            'duration_minutes' => 30,
            'description' => 'Embedding chunking and recall benchmarks.',
        ])->assertRedirect();

        $newMaterial = LearningMaterial::where('course_id', $course->id)->firstOrFail();

        $this->actingAs($admin)->post('/admin/lms/assignments', [
            'course_id' => $course->id,
            'title' => 'Implement RAG Evaluator',
            'description' => 'Build an evaluation harness for citation accuracy.',
            'max_score' => 100,
        ])->assertRedirect();

        $newAssignment = Assignment::where('course_id', $course->id)->firstOrFail();

        // Still blocked before assignment
        $this->actingAs($newStudent)->post("/student/materials/{$newMaterial->route_key}/toggle")->assertStatus(403);

        // Admin assigns course to student
        $this->actingAs($admin)->post("/admin/lms/students/{$newStudent->route_key}/enroll", [
            'course_id' => $course->id,
        ])->assertRedirect();

        // Student now sees material & assignment and can toggle/submit
        $this->actingAs($newStudent)->get('/student/materials')->assertStatus(200)->assertSee('Vector Indexing Deep Dive');
        $this->actingAs($newStudent)->post("/student/materials/{$newMaterial->route_key}/toggle")->assertRedirect();
        $this->actingAs($newStudent)->post("/student/assignments/{$newAssignment->route_key}/submit", [
            'submission_url' => 'https://github.com/example/rag-eval',
            'notes' => 'Ready for review.',
        ])->assertRedirect();

        $submission = \App\Models\AssignmentSubmission::where('assignment_id', $newAssignment->id)
            ->where('user_id', $newStudent->id)
            ->firstOrFail();

        // Admin grades submission
        $this->actingAs($admin)->patch("/admin/lms/submissions/{$submission->route_key}/grade", [
            'score' => 96,
            'feedback' => 'Strong recall metrics and clean tests.',
        ])->assertRedirect();

        $this->assertSame(96, $submission->fresh()->score);
        $this->assertSame('graded', $submission->fresh()->status);
    }

    public function test_admin_theme_settings_render_dynamically_without_hardcoded_blue_override(): void
    {
        $admin = User::where('email', 'admin@code2work.io')->firstOrFail();

        $this->actingAs($admin)->put('/admin/settings', [
            'site_name' => 'CODE2WORK',
            'site_tagline' => 'From Code to Career',
            'contact_email' => 'admissions@code2work.io',
            'contact_phone' => '+1 (800) 555-0248',
            'default_meta_title' => 'CODE2WORK',
            'default_meta_description' => 'Tech career accelerator',
            'default_meta_keywords' => 'code2work, engineering',
            'site_theme' => 'dark',
            'primary_color' => '#be123c',
            'global_button_bg' => '#be123c',
            'global_button_text' => '#ffffff',
            'allow_student_self_enroll' => '0',
        ])->assertRedirect();

        $response = $this->get('/');
        $response->assertStatus(200);
        $html = $response->getContent();
        $this->assertStringContainsString('data-theme="dark"', $html);
        $this->assertStringContainsString('--accent-gold: #be123c', $html);
    }

    public function test_admin_menu_manager_updates_nested_drag_and_drop_order(): void
    {
        $admin = User::where('email', 'admin@code2work.io')->firstOrFail();
        $headerMenu = \App\Models\Menu::where('location', 'header')->firstOrFail();

        $reorderedItems = [
            [
                'label' => 'Programs',
                'url' => '/programs',
                'children' => [
                    ['label' => 'Data Science', 'url' => '/programs/data-science', 'description' => 'ML track'],
                    ['label' => 'Full Stack Development', 'url' => '/programs/full-stack-development', 'description' => 'Full stack track'],
                ],
            ],
            ['label' => 'Home', 'url' => '/', 'children' => []],
        ];

        $this->actingAs($admin)
            ->put("/admin/menus/{$headerMenu->route_key}", ['items' => $reorderedItems])
            ->assertRedirect();

        $updated = $headerMenu->fresh()->items;
        $this->assertSame('Programs', $updated[0]['label']);
        $this->assertSame('Data Science', $updated[0]['children'][0]['label']);
    }

    public function test_every_seeded_public_cms_page_contains_at_least_five_blocks(): void
    {
        $contentPages = Page::whereNotIn('slug', ['header', 'footer'])->get();
        $this->assertGreaterThanOrEqual(25, $contentPages->count());

        foreach ($contentPages as $page) {
            $count = is_array($page->blocks) ? count($page->blocks) : 0;
            $this->assertGreaterThanOrEqual(
                5,
                $count,
                "Expected page '{$page->slug}' to have at least 5 Page Builder blocks, found {$count}."
            );
        }
    }

    public function test_private_lms_downloads_delivery_modes_and_security_controls(): void
    {
        \Illuminate\Support\Facades\Storage::fake('local');

        $admin = User::where('email', 'admin@code2work.io')->firstOrFail();
        $student = User::where('email', 'student@code2work.io')->firstOrFail();
        $otherStudent = User::factory()->create(['is_admin' => false]);
        $fsCourse = \App\Models\Course::where('slug', 'full-stack-development')->firstOrFail();

        // 1. Reject dangerous file upload (.php) cleanly
        $maliciousUpload = \Illuminate\Http\UploadedFile::fake()->create('exploit.php', 10, 'application/x-php');
        $this->actingAs($admin)
            ->post('/admin/lms/materials', [
                'course_id' => $fsCourse->id,
                'title' => 'Blocked Script',
                'topic' => 'React',
                'type' => 'guide',
                'delivery_mode' => 'downloadable',
                'file' => $maliciousUpload,
                'duration_minutes' => 15,
                'description' => 'Should be rejected.',
            ])
            ->assertSessionHasErrors('file');

        // 2. Upload valid private PDF course material & verify enrollment-scoped download
        $pdfUpload = \Illuminate\Http\UploadedFile::fake()->create('architecture-handbook.pdf', 120, 'application/pdf');
        $this->actingAs($admin)
            ->post('/admin/lms/materials', [
                'course_id' => $fsCourse->id,
                'title' => 'Architecture Handbook PDF',
                'topic' => 'React',
                'type' => 'guide',
                'delivery_mode' => 'downloadable',
                'file' => $pdfUpload,
                'duration_minutes' => 30,
                'description' => 'Private enrolled guide.',
            ])
            ->assertRedirect();

        $material = LearningMaterial::where('title', 'Architecture Handbook PDF')->firstOrFail();
        $this->assertSame('downloadable', $material->delivery_mode);

        // Un-enrolled student gets 403; enrolled student gets 200 attachment + nosniff
        $this->actingAs($otherStudent)->get("/student/materials/{$material->route_key}/download")->assertStatus(403);
        $dlResp = $this->actingAs($student)->get("/student/materials/{$material->route_key}/download");
        $dlResp->assertStatus(200);
        $dlResp->assertHeader('X-Content-Type-Options', 'nosniff');

        // 3. Student file submission & IDOR protection between students
        $assignment = Assignment::where('course_id', $fsCourse->id)->firstOrFail();
        $solutionZip = \Illuminate\Http\UploadedFile::fake()->create('solution.zip', 200, 'application/zip');
        $this->actingAs($student)
            ->post("/student/assignments/{$assignment->route_key}/submit", [
                'submission_file' => $solutionZip,
                'notes' => 'Uploaded zip solution.',
            ])
            ->assertRedirect();

        $submission = \App\Models\AssignmentSubmission::where('assignment_id', $assignment->id)
            ->where('user_id', $student->id)
            ->firstOrFail();

        $this->actingAs($otherStudent)->get("/student/submissions/{$submission->route_key}/download")->assertStatus(403);
        $this->actingAs($student)->get("/student/submissions/{$submission->route_key}/download")->assertStatus(200);
        $this->actingAs($admin)->get("/admin/lms/submissions/{$submission->route_key}/download")->assertStatus(200);

        // 4. Verify Menu URL XSS/javascript: guard & AdminProfile student boundary
        $headerMenu = \App\Models\Menu::where('location', 'header')->firstOrFail();
        $this->actingAs($admin)
            ->put("/admin/menus/{$headerMenu->route_key}", [
                'items' => [['label' => 'XSS', 'url' => 'javascript:alert(1)']],
            ])
            ->assertSessionHasErrors('items.0.url');

        $this->actingAs($admin)
            ->delete("/admin/profile/users/{$student->route_key}")
            ->assertStatus(404);
    }

    public function test_inquiry_to_student_enrollment_crud_progress_and_security(): void
    {
        $admin = User::where('email', 'admin@code2work.io')->firstOrFail();
        $fsCourse = \App\Models\Course::where('slug', 'full-stack-development')->firstOrFail();
        $dsCourse = \App\Models\Course::where('slug', 'data-science')->firstOrFail();

        // 1. Prospective student submits public inquiry with phone & interested course
        $this->post('/contact/submit', [
            'name' => 'Rohan Mehta',
            'email' => 'rohan.mehta@example.com',
            'phone' => '+1 555 234 9988',
            'course_id' => $fsCourse->id,
            'subject' => 'Full Stack Cohort Enrollment Inquiry',
            'message' => 'Looking to join the evening cohort starting next month.',
        ])->assertRedirect();

        $inquiry = ContactInquiry::where('email', 'rohan.mehta@example.com')->firstOrFail();
        $this->assertSame($fsCourse->id, $inquiry->course_id);
        $this->assertSame('unread', $inquiry->status);
        $this->assertNull(User::where('email', 'rohan.mehta@example.com')->first());

        // 2. Non-admin student cannot access admin student management routes
        $existingStudent = User::where('email', 'student@code2work.io')->firstOrFail();
        $this->actingAs($existingStudent)->get('/admin/lms/students/create')->assertStatus(403);
        $this->actingAs($existingStudent)->get("/admin/lms/students/{$existingStudent->route_key}")->assertStatus(403);

        // 3. Admin creates & enrolls student from inquiry; admin URL validation rejects javascript: URL
        $this->actingAs($admin)
            ->get("/admin/lms/students/create?inquiry_id={$inquiry->route_key}")
            ->assertStatus(200)
            ->assertSee('rohan.mehta@example.com');

        $this->actingAs($admin)
            ->post('/admin/lms/students', [
                'name' => 'Rohan Mehta',
                'email' => 'rohan.mehta@example.com',
                'password' => 'StrongPass!2026',
                'github_url' => 'javascript:alert(1)',
            ])
            ->assertSessionHasErrors('github_url');

        $this->actingAs($admin)
            ->post('/admin/lms/students', [
                'name' => 'Rohan Mehta',
                'email' => 'rohan.mehta@example.com',
                'phone' => '+1 555 234 9988',
                'password' => 'StrongPass!2026',
                'cohort' => 'Cohort Dec 2026',
                'target_role' => 'Full Stack Engineer',
                'github_url' => 'https://github.com/rohan-mehta',
                'course_ids' => [$fsCourse->id],
                'inquiry_id' => $inquiry->id,
            ])
            ->assertRedirect();

        $createdStudent = User::where('email', 'rohan.mehta@example.com')->firstOrFail();
        $this->assertFalse((bool) $createdStudent->is_admin);
        $this->assertTrue(Enrollment::where('user_id', $createdStudent->id)->where('course_id', $fsCourse->id)->exists());

        $freshInquiry = $inquiry->fresh();
        $this->assertSame('enrolled', $freshInquiry->status);
        $this->assertSame($createdStudent->id, $freshInquiry->converted_user_id);

        // Selecting an enrolled inquiry in Inquiries Inbox does not overwrite 'enrolled' status back to 'read'
        $this->actingAs($admin)->patch("/admin/inquiries/{$freshInquiry->route_key}/read")->assertRedirect();
        $this->assertSame('enrolled', $freshInquiry->fresh()->status);

        // 4. Admin Show & Progress Update + Edit (sync enrollments)
        $this->actingAs($admin)->get("/admin/lms/students/{$createdStudent->route_key}")
            ->assertStatus(200)
            ->assertSee('Rohan Mehta')
            ->assertSee($fsCourse->title);

        $enrollment = Enrollment::where('user_id', $createdStudent->id)->where('course_id', $fsCourse->id)->firstOrFail();
        $targetLessons = min(4, max(1, (int) $fsCourse->total_lessons));
        $this->actingAs($admin)->patch("/admin/lms/enrollments/{$enrollment->route_key}", [
            'completed_lessons' => $targetLessons,
            'status' => 'active',
        ])->assertRedirect();
        $this->assertSame($targetLessons, $enrollment->fresh()->completed_lessons);

        $this->actingAs($admin)->get("/admin/lms/students/{$createdStudent->route_key}/edit")->assertStatus(200);

        $this->actingAs($admin)->put("/admin/lms/students/{$createdStudent->route_key}", [
            'name' => 'Rohan Mehta Updated',
            'email' => 'rohan.mehta@example.com',
            'cohort' => 'Cohort Jan 2027',
            'target_role' => 'Data Scientist',
            'sync_enrollments' => true,
            'course_ids' => [$fsCourse->id, $dsCourse->id],
        ])->assertRedirect();

        $this->assertSame('Rohan Mehta Updated', $createdStudent->fresh()->name);
        $this->assertTrue(Enrollment::where('user_id', $createdStudent->id)->where('course_id', $dsCourse->id)->exists());
        // Preserved progress on retained course enrollment
        $this->assertSame($targetLessons, $enrollment->fresh()->completed_lessons);

        // 5. Security: Admin user cannot be viewed/edited/deleted via LMS student routes (must 404)
        $this->actingAs($admin)->get("/admin/lms/students/{$admin->route_key}")->assertStatus(404);
        $this->actingAs($admin)->get("/admin/lms/students/{$admin->route_key}/edit")->assertStatus(404);
        $this->actingAs($admin)->delete("/admin/lms/students/{$admin->route_key}")->assertStatus(404);

        // 6. Clean student delete
        $this->actingAs($admin)->delete("/admin/lms/students/{$createdStudent->route_key}")->assertRedirect('/admin/lms/students');
        $this->assertNull(User::find($createdStudent->id));
    }

    public function test_certificate_templates_library_customization_course_mapping_and_student_viewing(): void
    {
        $admin = User::where('email', 'admin@code2work.io')->firstOrFail();
        $student = User::where('email', 'student@code2work.io')->firstOrFail();
        $otherStudent = User::factory()->create(['is_admin' => false]);
        $dsCourse = \App\Models\Course::where('slug', 'data-science')->firstOrFail();

        // 1. 100 templates seeded across course types
        $this->assertSame(100, \App\Models\CertificateTemplate::count());

        // Non-admin cannot access certificate templates studio
        $this->actingAs($student)->get('/admin/lms/certificates')->assertStatus(403);
        $this->actingAs($admin)->get('/admin/lms/certificates')->assertStatus(200);
        $this->actingAs($admin)->get('/admin/lms/certificates/create')->assertStatus(200);

        // 2. Reject invalid CSS / non-hex color injection
        $baseSettings = \App\Models\CertificateTemplate::firstOrFail()->settings;
        $badSettings = array_merge($baseSettings, ['bg_color' => 'red; background-image: url(evil)']);
        $this->actingAs($admin)
            ->post('/admin/lms/certificates/templates', [
                'name' => 'Malicious Theme',
                'course_type' => 'Data Science',
                'layout_style' => 'neural_mesh',
                'settings' => $badSettings,
            ])
            ->assertSessionHasErrors('settings.bg_color');

        // 3. Create custom template & customize it
        $customSettings = array_merge($baseSettings, [
            'bg_color' => '#0f172a',
            'primary_color' => '#38bdf8',
            'heading_text' => 'Custom AI Honors Credential',
        ]);

        $this->actingAs($admin)
            ->post('/admin/lms/certificates/templates', [
                'name' => 'Custom Data Science Honors',
                'course_type' => 'Data Science',
                'layout_style' => 'neural_mesh',
                'description' => 'Customized for Data Science graduates.',
                'is_default' => false,
                'is_active' => true,
                'settings' => $customSettings,
            ])
            ->assertRedirect();

        $customTpl = \App\Models\CertificateTemplate::where('name', 'Custom Data Science Honors')->firstOrFail();
        $this->assertSame(101, \App\Models\CertificateTemplate::count());

        // Update template customization
        $updatedSettings = array_merge($customSettings, ['heading_text' => 'Updated AI Honors Citation']);
        $this->actingAs($admin)
            ->put("/admin/lms/certificates/templates/{$customTpl->route_key}", [
                'name' => 'Custom Data Science Honors',
                'course_type' => 'Data Science',
                'layout_style' => 'neural_mesh',
                'is_default' => false,
                'is_active' => true,
                'settings' => $updatedSettings,
            ])
            ->assertRedirect();

        $this->assertSame('Updated AI Honors Citation', $customTpl->fresh()->settings['heading_text']);

        // 4. Issue certificate with explicit custom template & custom overrides
        $this->actingAs($admin)
            ->post("/admin/lms/students/{$student->route_key}/certificate", [
                'course_id' => $dsCourse->id,
                'certificate_template_id' => $customTpl->id,
                'title' => 'Data Science Fellowship Honors',
                'custom_data' => [
                    'badge_label' => 'COHORT TOP 5%',
                ],
            ])
            ->assertRedirect();

        $issuedCert = \App\Models\Certificate::where('user_id', $student->id)
            ->where('course_id', $dsCourse->id)
            ->firstOrFail();

        $this->assertSame($customTpl->id, $issuedCert->certificate_template_id);
        $this->assertSame('COHORT TOP 5%', $issuedCert->custom_data['badge_label']);

        // 5. Admin & Owner Student can view full certificate; another student gets 403 (IDOR check)
        $this->actingAs($admin)->get("/admin/lms/certificates/{$issuedCert->route_key}/view")->assertStatus(200);
        $this->actingAs($student)->get('/student/certificates')->assertStatus(200)->assertSee($issuedCert->certificate_code);
        $this->actingAs($student)->get("/student/certificates/{$issuedCert->route_key}")
            ->assertStatus(200)
            ->assertSee($issuedCert->certificate_code)
            ->assertSee('Updated AI Honors Citation');

        $this->actingAs($otherStudent)->get("/student/certificates/{$issuedCert->route_key}")->assertStatus(403);
    }

    public function test_header_footer_editor_course_enroll_inquiry_email_and_dynamic_pages(): void
    {
        \Illuminate\Support\Facades\Mail::fake();

        $admin = User::where('email', 'admin@code2work.io')->firstOrFail();
        $fsCourse = \App\Models\Course::where('slug', 'full-stack-development')->firstOrFail();

        // 1. Course Enroll modal / inquiry sends email notification to Admin contact_email & saves to inbox
        $this->post('/contact/submit', [
            'name' => 'Kiran Verma',
            'email' => 'kiran.verma@example.com',
            'phone' => '+1 555 889 4411',
            'course_id' => $fsCourse->id,
            'subject' => 'Course Enrollment & Details Inquiry — Full Stack Software Development',
            'message' => 'Please share full syllabus and fee schedule.',
        ])->assertRedirect();

        \Illuminate\Support\Facades\Mail::assertSent(\App\Mail\CourseInquiryAdminMail::class, function ($mail) {
            return $mail->hasTo('admissions@code2work.io')
                && $mail->inquiry->email === 'kiran.verma@example.com';
        });

        $this->actingAs($admin)->get('/admin/inquiries')
            ->assertStatus(200)
            ->assertSee('kiran.verma@example.com')
            ->assertSee($fsCourse->title);

        // 2. Dynamic page creation + Enroll Button block renders cleanly publicly
        $this->actingAs($admin)->post('/admin/pages', [
            'title' => 'Cloud Bootcamp Info',
            'slug' => 'cloud-bootcamp-info',
        ])->assertRedirect();

        $dynamicPage = Page::where('slug', 'cloud-bootcamp-info')->firstOrFail();
        $this->actingAs($admin)->put("/admin/pages/{$dynamicPage->route_key}", [
            'title' => 'Cloud Bootcamp Info',
            'slug' => 'cloud-bootcamp-info',
            'blocks' => [
                [
                    'id' => 'enroll-cta-1',
                    'type' => 'button',
                    'data' => [
                        'label' => 'Enroll / Call Advisor Now',
                        'action_type' => 'enroll_modal',
                        'course_id' => $fsCourse->id,
                    ],
                ],
            ],
        ])->assertRedirect();

        $this->get('/cloud-bootcamp-info')
            ->assertStatus(200)
            ->assertSee('Advisor Now')
            ->assertSee('enroll_modal');

        // 3. Global Header & Footer Page Editor templates render cleanly & compact footer menu is seeded
        $footerMenu = \App\Models\Menu::where('location', 'footer')->firstOrFail();
        $this->assertLessThanOrEqual(6, count($footerMenu->items));
        $this->get('/')->assertStatus(200);
        $headerPage = Page::where('slug', 'header')->firstOrFail();
        $footerPage = Page::where('slug', 'footer')->firstOrFail();

        $this->actingAs($admin)->put("/admin/pages/{$footerPage->route_key}", [
            'title' => 'Global Footer Template',
            'blocks' => [
                [
                    'id' => 'footer-copy-1',
                    'type' => 'footer_copyright',
                    'data' => [
                        'copyright' => '© {year} CODE2WORK Academy. All Rights Reserved.',
                    ],
                ],
            ],
        ])->assertRedirect();

        $this->get('/')
            ->assertStatus(200)
            ->assertSee('All Rights Reserved');

        $this->assertNotEmpty(Cache::get('footer_blocks'));
        $this->assertSame($headerPage->route_key, Cache::get('header_page_route_key'));
    }

    public function test_admin_instructor_crud_course_editor_and_dynamic_lms_flow(): void
    {
        $admin = User::factory()->create(['is_admin' => true, 'email_verified_at' => now()]);
        $student = User::factory()->create(['is_admin' => false, 'email_verified_at' => now()]);

        // 1. Authorization & XSS URL validation on Instructor routes
        $this->actingAs($student)->get('/admin/lms/instructors')->assertStatus(403);
        $this->actingAs($student)->get('/admin/lms/courses/create')->assertStatus(403);
        $this->actingAs($student)->post('/admin/lms/instructors', [
            'name' => 'Unauthorized',
            'title' => 'Mentor',
        ])->assertStatus(403);

        $this->actingAs($admin)->post('/admin/lms/instructors', [
            'name' => 'Bad Url Instructor',
            'title' => 'Architect',
            'linkedin_url' => 'javascript:alert(1)',
            'avatar_url' => 'javascript:alert(2)',
        ])->assertSessionHasErrors(['linkedin_url', 'avatar_url']);

        // 2. Admin creates an Instructor and views Instructors directory
        $this->actingAs($admin)->get('/admin/lms/instructors/create')->assertStatus(200);
        $this->actingAs($admin)->post('/admin/lms/instructors', [
            'name' => 'Elena Rostova',
            'email' => 'elena.private@code2work.io',
            'phone' => '+1-555-999-8888',
            'title' => 'Staff Distributed Systems Instructor',
            'company' => 'CloudCore Inc',
            'specialties' => 'Go, Kubernetes, Distributed Storage',
            'bio' => 'Mentors backend scaling and fault tolerance cohorts.',
            'linkedin_url' => 'https://linkedin.com/in/elena-rostova',
            'github_url' => 'https://github.com/elena-rostova',
            'is_active' => true,
        ])->assertRedirect('/admin/lms/instructors');

        $instructor = \App\Models\Instructor::where('email', 'elena.private@code2work.io')->firstOrFail();

        // 3. Admin creates a Course via new Course Editor, assigns Instructor + structured modules
        $this->actingAs($admin)->get('/admin/lms/courses/create')->assertStatus(200);
        $this->actingAs($admin)->post('/admin/lms/courses', [
            'title' => 'Distributed Systems & Go',
            'category' => 'Backend Engineering',
            'level' => 'Advanced',
            'duration' => '12 Weeks',
            'description' => 'Build Raft consensus nodes, gRPC microservices, and observable production backends.',
            'instructor_id' => $instructor->id,
            'total_lessons' => 24,
            'modules' => ['Go Concurrency', 'gRPC Services', 'Raft & Replication'],
            'status' => 'published',
        ])->assertRedirect();

        $course = \App\Models\Course::where('slug', 'distributed-systems-go')->firstOrFail();
        $this->assertSame($instructor->id, $course->instructor_id);
        $this->assertSame('Elena Rostova', $course->instructor_name);

        // 4. Admin opens Course Hub (Show), Course Edit, and filtered Materials/Assignments prefill
        $this->actingAs($admin)->get("/admin/lms/courses/{$course->route_key}")
            ->assertStatus(200)
            ->assertSee('distributed-systems-go')
            ->assertSee('Elena Rostova');

        $this->actingAs($admin)->get("/admin/lms/courses/{$course->route_key}/edit")->assertStatus(200);
        $this->actingAs($admin)->get("/admin/lms/materials?course_id={$course->route_key}")->assertStatus(200);
        $this->actingAs($admin)->get("/admin/lms/assignments?course_id={$course->route_key}")->assertStatus(200);

        // 5. Updating Instructor syncs course instructor_name automatically
        $this->actingAs($admin)->put("/admin/lms/instructors/{$instructor->route_key}", [
            'name' => 'Dr. Elena Rostova',
            'email' => 'elena.private@code2work.io',
            'phone' => '+1-555-999-8888',
            'title' => 'Staff Distributed Systems Instructor',
            'company' => 'CloudCore Inc',
            'is_active' => true,
        ])->assertRedirect('/admin/lms/instructors');

        $this->assertSame('Dr. Elena Rostova', $course->fresh()->instructor_name);

        // 6. Admin Dashboard exposes live LMS KPI metrics
        $this->actingAs($admin)->get('/admin')
            ->assertStatus(200)
            ->assertSee('totalCourses')
            ->assertSee('totalInstructors')
            ->assertSee('totalStudents')
            ->assertSee('pendingSubmissions');

        // 7. Public pages receive active instructors cleanly without private email/phone leakage
        $publicHome = $this->get('/')->assertStatus(200);
        $publicHome->assertSee('Dr. Elena Rostova');
        $publicHome->assertDontSee('elena.private@code2work.io');
        $publicHome->assertDontSee('+1-555-999-8888');

        // 8. Deleting Instructor nulls course.instructor_id without deleting the Course
        $this->actingAs($admin)->delete("/admin/lms/instructors/{$instructor->route_key}")
            ->assertRedirect('/admin/lms/instructors');

        $this->assertDatabaseHas('courses', ['id' => $course->id, 'instructor_id' => null]);
    }

    public function test_course_categories_and_meta_options_crud_and_dropdowns(): void
    {
        $admin = User::factory()->create(['is_admin' => true, 'email_verified_at' => now()]);
        $student = User::factory()->create(['is_admin' => false, 'email_verified_at' => now()]);

        // 1. Authorization guard
        $this->actingAs($student)->get('/admin/lms/categories')->assertStatus(403);
        $this->actingAs($student)->postJson('/admin/lms/categories', ['name' => 'Unauthorized'])->assertStatus(403);
        $this->actingAs($student)->postJson('/admin/lms/course-meta-options', ['type' => 'level', 'value' => 'VIP'])->assertStatus(403);

        // 2. Quick-create category via JSON modal endpoint & duplicate rejection
        $res = $this->actingAs($admin)->postJson('/admin/lms/categories', [
            'name' => 'Cloud & DevOps',
            'description' => 'Terraform, Kubernetes & CI/CD automation',
        ])->assertStatus(201)
          ->assertJsonPath('category.name', 'Cloud & DevOps');

        $catId = $res->json('category.id');
        $catKey = $res->json('category.route_key');

        $this->actingAs($admin)->postJson('/admin/lms/categories', [
            'name' => 'cloud & devops',
        ])->assertStatus(422);

        // 3. Quick-create Difficulty Level & Duration meta options via JSON modal endpoint
        $this->actingAs($admin)->postJson('/admin/lms/course-meta-options', [
            'type' => 'level',
            'value' => 'Executive Bootcamp',
        ])->assertStatus(201)
          ->assertJsonPath('value', 'Executive Bootcamp');

        $this->actingAs($admin)->postJson('/admin/lms/course-meta-options', [
            'type' => 'duration',
            'value' => '10 Weeks',
        ])->assertStatus(201)
          ->assertJsonPath('value', '10 Weeks');

        // 4. Course create endpoint receives categories, levels & durations dropdown options
        $this->actingAs($admin)->get('/admin/lms/courses/create')
            ->assertStatus(200)
            ->assertSee('cloud-devops')
            ->assertSee('Executive Bootcamp')
            ->assertSee('10 Weeks');

        // 5. Creating a course via course_category_id syncs string category cleanly
        $this->actingAs($admin)->post('/admin/lms/courses', [
            'title' => 'Terraform & Kubernetes Track',
            'course_category_id' => $catId,
            'level' => 'Executive Bootcamp',
            'duration' => '10 Weeks',
            'description' => 'Provision cloud clusters safely.',
            'instructor_name' => 'CODE2WORK Faculty',
            'total_lessons' => 18,
            'status' => 'published',
        ])->assertRedirect();

        $course = \App\Models\Course::where('slug', 'terraform-kubernetes-track')->firstOrFail();
        $this->assertSame($catId, $course->course_category_id);
        $this->assertSame('Cloud & DevOps', $course->category);

        // 6. Updating category updates linked course category & deleting category preserves course
        $this->actingAs($admin)->put("/admin/lms/categories/{$catKey}", [
            'name' => 'Cloud Infrastructure & DevOps',
            'is_active' => true,
        ])->assertRedirect();

        $this->assertSame('Cloud Infrastructure & DevOps', $course->fresh()->category);

        $this->actingAs($admin)->delete("/admin/lms/categories/{$catKey}")->assertRedirect();
        $this->assertDatabaseHas('courses', [
            'id' => $course->id,
            'course_category_id' => null,
            'category' => 'Cloud Infrastructure & DevOps',
        ]);
    }

    public function test_course_lessons_player_and_real_progress_tracking_workflow(): void
    {
        $admin = User::factory()->create(['is_admin' => true, 'email_verified_at' => now()]);
        $student = User::factory()->create(['is_admin' => false, 'email_verified_at' => now()]);

        // 1. Admin creates course & structured lessons (rejecting XSS URLs)
        $course = \App\Models\Course::create([
            'slug' => 'security-engineering-track',
            'title' => 'Security Engineering Bootcamp',
            'category' => 'Backend Architecture',
            'level' => 'Intermediate',
            'duration' => '12 Weeks',
            'description' => 'OWASP defense & authentication design.',
            'instructor_name' => 'Priya Nair',
            'total_lessons' => 1,
            'modules' => ['OWASP Fundamentals'],
            'status' => 'published',
        ]);

        $this->actingAs($admin)->post("/admin/lms/courses/{$course->route_key}/lessons", [
            'module_name' => 'OWASP Fundamentals',
            'title' => 'Bad URL Lesson',
            'lesson_type' => 'video',
            'video_url' => 'javascript:alert(1)',
        ])->assertSessionHasErrors('video_url');

        $this->actingAs($admin)->post("/admin/lms/courses/{$course->route_key}/lessons", [
            'module_name' => 'OWASP Fundamentals',
            'title' => 'Input Validation & Parameterized Queries',
            'lesson_type' => 'reading',
            'duration_minutes' => 25,
            'summary' => 'Protect boundaries cleanly.',
            'content' => 'Always use prepared statements and server-side validation rules.',
            'is_published' => true,
        ])->assertRedirect();

        $this->actingAs($admin)->post("/admin/lms/courses/{$course->route_key}/lessons", [
            'module_name' => 'Access Control Labs',
            'title' => 'Preventing IDOR & Broken Authorization',
            'lesson_type' => 'video',
            'duration_minutes' => 30,
            'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            'content' => 'Enforce ownership checks scoped to auth()->id().',
            'is_published' => true,
        ])->assertRedirect();

        $this->assertSame(2, $course->fresh()->total_lessons);
        $lessons = \App\Models\CourseLesson::where('course_id', $course->id)->orderBy('sort_order')->get();
        $lesson1 = $lessons[0];
        $lesson2 = $lessons[1];

        // 2. Unenrolled student cannot open Classroom or toggle lessons (IDOR blocked)
        $this->actingAs($student)->get("/student/courses/{$course->route_key}")->assertStatus(404);
        $this->actingAs($student)->post("/student/courses/{$course->route_key}/lessons/{$lesson1->route_key}/toggle")->assertStatus(404);

        // 3. Enroll student & verify Classroom opens at Lesson 1
        $enrollment = \App\Models\Enrollment::create([
            'user_id' => $student->id,
            'course_id' => $course->id,
            'progress_percent' => 0,
            'completed_lessons' => 0,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);

        $this->actingAs($student)->get("/student/courses/{$course->route_key}")
            ->assertStatus(200)
            ->assertSee('Input Validation')
            ->assertSee('Preventing IDOR');

        $this->assertSame($lesson1->id, $enrollment->fresh()->current_lesson_id);

        // 4. Completing Lesson 1 with advance=true updates real progress (50%) and advances to Lesson 2
        $this->actingAs($student)->post("/student/courses/{$course->route_key}/lessons/{$lesson1->route_key}/toggle", [
            'completed' => true,
            'advance' => true,
        ])->assertRedirect(route('student.courses.show', ['courseId' => $course->route_key, 'lesson' => $lesson2->route_key]));

        $enrollment->refresh();
        $this->assertSame(1, $enrollment->completed_lessons);
        $this->assertSame(50, $enrollment->progress_percent);
        $this->assertSame('active', $enrollment->status);
        $this->assertDatabaseMissing('certificates', ['user_id' => $student->id, 'course_id' => $course->id]);

        // 5. Completing Lesson 2 reaches 100% & issues verified Certificate
        $this->actingAs($student)->post("/student/courses/{$course->route_key}/lessons/{$lesson2->route_key}/toggle", [
            'completed' => true,
        ])->assertRedirect();

        $enrollment->refresh();
        $this->assertSame(2, $enrollment->completed_lessons);
        $this->assertSame(100, $enrollment->progress_percent);
        $this->assertSame('completed', $enrollment->status);
        $this->assertDatabaseHas('certificates', ['user_id' => $student->id, 'course_id' => $course->id]);

        // 6. Unchecking Lesson 1 recalculates progress accurately back to 50%
        $this->actingAs($student)->post("/student/courses/{$course->route_key}/lessons/{$lesson1->route_key}/toggle", [
            'completed' => false,
        ])->assertRedirect();

        $enrollment->refresh();
        $this->assertSame(1, $enrollment->completed_lessons);
        $this->assertSame(50, $enrollment->progress_percent);
    }

    public function test_settings_logo_upload_red_black_theme_defaults_and_unique_email_registration(): void
    {
        $admin = User::where('email', 'admin@code2work.io')->firstOrFail();

        // 1. Default Red (#ff0000) & Black (#000000) theme with White button text + CSRF meta tag on HTML
        $this->assertSame('#ff0000', \App\Models\Setting::getValue('primary_color'));
        $this->assertSame('#000000', \App\Models\Setting::getValue('global_text_color'));
        $this->assertSame('#ff0000', \App\Models\Setting::getValue('global_button_bg'));
        $this->assertSame('#ffffff', \App\Models\Setting::getValue('global_button_text'));

        $this->get('/')
            ->assertStatus(200)
            ->assertSee('<meta name="csrf-token"', false)
            ->assertSee('--accent-gold: #ff0000;', false)
            ->assertSee('--btn-primary-bg: #ff0000;', false)
            ->assertSee('--btn-primary-text: #ffffff;', false)
            ->assertSee('--text-primary: #000000;', false);

        // 2. Admin uploads a brand logo via /admin/media/upload and saves it in Settings cleanly
        $fakeLogo = \Illuminate\Http\UploadedFile::fake()->image('brand-logo.png', 200, 60);
        $uploadRes = $this->actingAs($admin)
            ->postJson('/admin/media/upload', ['file' => $fakeLogo])
            ->assertStatus(200)
            ->assertJsonPath('success', true);

        $uploadedUrl = $uploadRes->json('url');
        $uploadedFilename = $uploadRes->json('filename');
        $this->assertStringStartsWith('/uploads/media/', $uploadedUrl);

        try {
            $this->actingAs($admin)->put('/admin/settings', [
                'site_name' => 'CODE2WORK',
                'site_tagline' => 'From Code to Career',
                'contact_email' => 'admissions@code2work.io',
                'contact_phone' => '+1 (800) 555-0248',
                'header_logo' => $uploadedUrl,
                'header_logo_url' => $uploadedUrl,
                'default_meta_title' => 'CODE2WORK Academy',
                'default_meta_description' => 'Coding & Career Launchpad',
                'default_meta_keywords' => 'code2work, coding',
            ])->assertRedirect();

            $this->assertSame($uploadedUrl, \App\Models\Setting::getValue('header_logo'));

            // Removing the logo clears it properly in Settings
            $this->actingAs($admin)->put('/admin/settings', [
                'site_name' => 'CODE2WORK',
                'site_tagline' => 'From Code to Career',
                'contact_email' => 'admissions@code2work.io',
                'contact_phone' => '+1 (800) 555-0248',
                'header_logo_url' => '',
                'default_meta_title' => 'CODE2WORK Academy',
                'default_meta_description' => 'Coding & Career Launchpad',
                'default_meta_keywords' => 'code2work, coding',
            ])->assertRedirect();

            $this->assertSame('', \App\Models\Setting::getValue('header_logo'));
        } finally {
            if ($uploadedFilename) {
                @unlink(public_path('uploads/media/' . basename($uploadedFilename)));
            }
        }

        // 3. Student Registration rejects duplicate emails regardless of uppercase/whitespace
        auth()->logout();
        \App\Models\Setting::setValue('registration_open', '1');
        cache()->forget('public_settings');

        $this->post('/register', [
            'name' => 'Unique Learner',
            'email' => '  Unique.Learner@Example.com  ',
            'password' => 'StrongPass!2026',
            'password_confirmation' => 'StrongPass!2026',
            'accept_legal' => true,
        ])->assertRedirect(route('student.dashboard', absolute: false));

        $this->assertDatabaseHas('users', ['email' => 'unique.learner@example.com']);
        auth()->logout();

        // Duplicate lowercase, uppercase, or existing admin email all fail cleanly on email
        $this->post('/register', [
            'name' => 'Duplicate One',
            'email' => 'unique.learner@example.com',
            'password' => 'StrongPass!2026',
            'password_confirmation' => 'StrongPass!2026',
            'accept_legal' => true,
        ])->assertSessionHasErrors('email');

        $this->post('/register', [
            'name' => 'Duplicate Caps',
            'email' => 'UNIQUE.LEARNER@EXAMPLE.COM',
            'password' => 'StrongPass!2026',
            'password_confirmation' => 'StrongPass!2026',
            'accept_legal' => true,
        ])->assertSessionHasErrors('email');

        $this->post('/register', [
            'name' => 'Admin Impersonator',
            'email' => 'ADMIN@CODE2WORK.IO',
            'password' => 'StrongPass!2026',
            'password_confirmation' => 'StrongPass!2026',
            'accept_legal' => true,
        ])->assertSessionHasErrors('email');
    }

    public function test_blog_categories_cover_upload_and_enhanced_public_views(): void
    {
        $admin = User::where('is_admin', true)->firstOrFail();
        $student = User::where('is_admin', false)->firstOrFail();

        // Non-admin cannot access blog category management
        $this->actingAs($student)->get('/admin/blog/categories')->assertStatus(403);
        $this->actingAs($student)->postJson('/admin/blog/categories', ['name' => 'Hacked Category'])->assertStatus(403);

        // Quick-create blog category via JSON modal endpoint
        $createCatRes = $this->actingAs($admin)->postJson('/admin/blog/categories', [
            'name' => 'Cloud & DevOps',
            'description' => 'Containers, CI/CD, and cloud deployments.',
            'is_active' => true,
        ])->assertStatus(201);

        $categoryId = (int) $createCatRes->json('category.id');
        $categoryKey = (string) $createCatRes->json('category.route_key');
        $this->assertDatabaseHas('blog_categories', [
            'id' => $categoryId,
            'name' => 'Cloud & DevOps',
        ]);

        // Duplicate category name (case-insensitive) is rejected cleanly
        $this->actingAs($admin)->postJson('/admin/blog/categories', [
            'name' => '  cloud & devops ',
        ])->assertStatus(422)->assertJsonValidationErrors('name');

        // Create blog post with category FK, tags, featured flag, and fake uploaded cover image
        $uploadedCoverPath = null;
        try {
            $fakeCover = \Illuminate\Http\UploadedFile::fake()->image('devops-cover.png', 1200, 630);
            $this->actingAs($admin)->post('/admin/blog', [
                'title' => 'Zero-Downtime Laravel & React Deployments',
                'slug' => 'zero-downtime-laravel-react-deployments',
                'blog_category_id' => $categoryId,
                'tags' => 'Docker, Nginx, Zero Downtime, Docker',
                'excerpt' => 'Deploy production builds reliably with health checks and atomic symlinks.',
                'content' => "## Deployment Checklist\n\n- Build Vite assets deterministically\n- Run idempotent migrations",
                'author_name' => 'Priya Nair',
                'author_role' => 'Staff Cloud Architect',
                'cover_image_file' => $fakeCover,
                'read_time' => 7,
                'is_featured' => true,
                'status' => 'published',
            ])->assertRedirect(route('admin.blog.index'));

            $post = \App\Models\BlogPost::where('slug', 'zero-downtime-laravel-react-deployments')->firstOrFail();
            $uploadedCoverPath = $post->cover_image;
            $this->assertStringStartsWith('/uploads/blog/', (string) $uploadedCoverPath);
            $this->assertFileExists(public_path(ltrim($uploadedCoverPath, '/')));
            $this->assertSame($categoryId, $post->blog_category_id);
            $this->assertSame('Cloud & DevOps', $post->category);
            $this->assertSame('Docker, Nginx, Zero Downtime', $post->tags);
            $this->assertTrue($post->is_featured);

            // Admin BlogList, BlogForm, and BlogCategories render cleanly
            $this->actingAs($admin)->get('/admin/blog')->assertStatus(200);
            $this->actingAs($admin)->get("/admin/blog/{$post->route_key}/edit")->assertStatus(200);
            $this->actingAs($admin)->get('/admin/blog/categories')->assertStatus(200);

            // Public /blog filter and /blog/{slug} detail render cleanly
            $this->get('/blog?category=' . urlencode('Cloud & DevOps'))
                ->assertStatus(200)
                ->assertInertia(fn ($page) => $page
                    ->component('Public/Blog')
                    ->where('posts.data.0.title', 'Zero-Downtime Laravel & React Deployments')
                );

            $this->get('/blog/' . $post->slug)
                ->assertStatus(200)
                ->assertInertia(fn ($page) => $page
                    ->component('Public/BlogDetail')
                    ->where('post.title', 'Zero-Downtime Laravel & React Deployments')
                    ->where('post.category', 'Cloud & DevOps')
                );

            // Rename category syncs BlogPost.category text
            $this->actingAs($admin)->put("/admin/blog/categories/{$categoryKey}", [
                'name' => 'DevOps & Cloud',
                'is_active' => true,
            ])->assertRedirect();

            $this->assertSame('DevOps & Cloud', $post->fresh()->category);

            // Deleting category nulls FK while keeping post intact
            $this->actingAs($admin)->delete("/admin/blog/categories/{$categoryKey}")
                ->assertRedirect();

            $this->assertNull($post->fresh()->blog_category_id);
            $this->assertSame('DevOps & Cloud', $post->fresh()->category);
        } finally {
            if ($uploadedCoverPath && str_starts_with($uploadedCoverPath, '/uploads/blog/')) {
                @unlink(public_path(ltrim($uploadedCoverPath, '/')));
            }
        }
    }

    public function test_lms_home_page_widgets_and_page_editor_integration(): void
    {
        $admin = User::where('is_admin', true)->firstOrFail();
        $homePage = Page::where('slug', 'home')->firstOrFail();

        // Home page uses the LMS Page Builder widgets
        $types = collect($homePage->blocks)->pluck('type')->all();
        $this->assertContains('lms_hero_portal', $types);
        $this->assertContains('lms_courses_grid', $types);
        $this->assertContains('lms_student_journey', $types);
        $this->assertContains('mentor_team_grid', $types);

        // Public Home renders live LMS courses, instructors, and LMS stats cleanly
        $this->get('/')
            ->assertStatus(200)
            ->assertInertia(fn ($page) => $page
                ->component('Public/Home')
                ->where('page.slug', 'home')
                ->has('courses')
                ->has('instructors')
                ->has('lmsStats.courses_count')
                ->has('lmsStats.lessons_count')
            );

        // Page Editor receives live LMS datasets and allows saving customized LMS Hero & Journey widgets
        $this->actingAs($admin)->get("/admin/pages/{$homePage->route_key}/edit")
            ->assertStatus(200)
            ->assertInertia(fn ($page) => $page
                ->component('Admin/PageEdit')
                ->has('courses')
                ->has('instructors')
                ->has('lmsStats.courses_count')
            );

        $updatedBlocks = $homePage->blocks;
        $updatedBlocks[0]['data']['title'] = 'Custom LMS Hero Title Saved In Page Editor';

        $this->actingAs($admin)->put("/admin/pages/{$homePage->route_key}", [
            'title' => $homePage->title,
            'status' => 'published',
            'blocks' => $updatedBlocks,
            'meta_title' => $homePage->meta_title,
            'meta_description' => $homePage->meta_description,
            'meta_keywords' => $homePage->meta_keywords,
        ])->assertRedirect();

        $this->get('/')
            ->assertStatus(200)
            ->assertInertia(fn ($page) => $page
                ->where('page.blocks.0.data.title', 'Custom LMS Hero Title Saved In Page Editor')
            );
    }

    public function test_elementor_widget_settings_persistence_and_seeded_lms_pages(): void
    {
        $admin = User::where('is_admin', true)->firstOrFail();

        // 1. Every primary seeded CMS page has >= 5 blocks and authentic LMS content (zero legacy event-agency fixtures)
        $slugs = [
            'home',
            'programs',
            'programs/full-stack-development',
            'programs/data-science',
            'learning-experience',
            'learning-experience/how-it-works',
            'career-support',
            'career-support/student-success-stories',
            'learning-resources',
            'pricing-scholarships',
            'about',
            'blog',
            'events',
            'contact',
        ];

        foreach ($slugs as $slug) {
            $cmsPage = Page::where('slug', $slug)->firstOrFail();
            $this->assertGreaterThanOrEqual(5, count($cmsPage->blocks ?? []), "Page '{$slug}' must have >= 5 blocks.");
            $json = json_encode($cmsPage->blocks);
            $this->assertDoesNotMatchRegularExpression('/\b(BMW|Rolex|Botanicals|Wedding)\b/i', $json, "Page '{$slug}' contained legacy text.");
        }

        // 2. Saving Elementor-style container, surface, hover, and visibility settings via Page Editor persists accurately
        $programsPage = Page::where('slug', 'programs')->firstOrFail();
        $blocks = $programsPage->blocks;
        $blocks[0]['data']['badge'] = 'CUSTOM ELEMENTOR BADGE';
        $blocks[0]['data']['secondary_cta_text'] = 'View Tuition';
        $blocks[0]['data']['secondary_cta_url'] = '/pricing-scholarships';
        $blocks[0]['data']['styles'] = array_merge($blocks[0]['data']['styles'] ?? [], [
            'content_width' => 'custom',
            'custom_width' => 1080,
            'opacity' => 95,
            'backdrop_blur' => 8,
            'hover_effect' => 'lift',
            'overflow' => 'visible',
        ]);
        $blocks[0]['data']['advanced'] = [
            'animation' => 'slide-up',
            'css_id' => 'programs-custom-hero',
            'css_class' => 'lms-custom-section',
            'hide_desktop' => false,
            'hide_mobile' => true,
            'mobile_layout' => 'force_stack',
            'mobile_text_align' => 'center',
            'mobile_padding' => 'compact',
        ];

        $lastIdx = count($blocks) - 1;
        $blocks[$lastIdx]['data']['cta_action'] = 'enroll_modal';
        $blocks[$lastIdx]['data']['styles'] = array_merge($blocks[$lastIdx]['data']['styles'] ?? [], [
            'bg_image' => '/uploads/test-cta-bg.jpg',
            'bg_image_opacity' => 85,
            'bg_overlay_color' => '#0f172a',
            'bg_overlay_opacity' => 60,
            'bg_overlay_blend' => 'multiply',
            'bg_gradient' => 'var(--hero-surface)',
            'bg_size' => 'cover',
            'btn_bg_color' => '#ff0000',
            'btn_text_color' => '#ffffff',
            'btn_radius' => 14,
        ]);

        $this->actingAs($admin)->put("/admin/pages/{$programsPage->route_key}", [
            'title' => $programsPage->title,
            'slug' => $programsPage->slug,
            'status' => 'published',
            'blocks' => $blocks,
            'meta_title' => $programsPage->meta_title,
            'meta_description' => $programsPage->meta_description,
            'meta_keywords' => $programsPage->meta_keywords,
        ])->assertRedirect()->assertSessionHasNoErrors();

        $this->get('/programs')
            ->assertStatus(200)
            ->assertInertia(fn ($page) => $page
                ->where('page.blocks.0.data.badge', 'CUSTOM ELEMENTOR BADGE')
                ->where('page.blocks.0.data.styles.content_width', 'custom')
                ->where('page.blocks.0.data.styles.custom_width', 1080)
                ->where('page.blocks.0.data.styles.hover_effect', 'lift')
                ->where('page.blocks.0.data.styles.backdrop_blur', 8)
                ->where('page.blocks.0.data.advanced.animation', 'slide-up')
                ->where('page.blocks.0.data.advanced.css_id', 'programs-custom-hero')
                ->where('page.blocks.0.data.advanced.hide_mobile', true)
                ->where('page.blocks.0.data.advanced.mobile_layout', 'force_stack')
                ->where('page.blocks.0.data.advanced.mobile_padding', 'compact')
                ->where("page.blocks.{$lastIdx}.data.cta_action", 'enroll_modal')
                ->where("page.blocks.{$lastIdx}.data.styles.bg_image", '/uploads/test-cta-bg.jpg')
                ->where("page.blocks.{$lastIdx}.data.styles.bg_image_opacity", 85)
                ->where("page.blocks.{$lastIdx}.data.styles.bg_overlay_color", '#0f172a')
                ->where("page.blocks.{$lastIdx}.data.styles.bg_overlay_opacity", 60)
                ->where("page.blocks.{$lastIdx}.data.styles.bg_overlay_blend", 'multiply')
                ->where("page.blocks.{$lastIdx}.data.styles.btn_radius", 14)
            );
    }

    public function test_razorpay_and_offline_payment_gateways_verification_and_history(): void
    {
        Storage::fake('local');

        $admin = User::where('is_admin', true)->firstOrFail();
        $studentA = User::where('email', 'student@code2work.io')->firstOrFail();
        $studentB = User::create([
            'name' => 'Priya Student',
            'email' => 'priya.student@example.com',
            'password' => bcrypt('password'),
            'is_admin' => false,
            'cohort' => 'Fall 2026',
        ]);

        $baseSettings = [
            'site_name' => 'CODE2WORK',
            'site_tagline' => 'From First Line of Code to Hired Engineer',
            'contact_email' => 'admissions@code2work.io',
            'contact_phone' => '+1 (800) 555-0248',
            'default_meta_title' => 'CODE2WORK LMS',
            'default_meta_description' => 'Production coding academy and student LMS.',
            'default_meta_keywords' => 'coding bootcamp, lms, full stack',
        ];

        // 1. Configure Razorpay + Offline Gateways as Admin & ensure secrets never leak publicly
        $this->actingAs($admin)->put('/admin/settings', array_merge($baseSettings, [
            'payment_currency' => 'INR',
            'razorpay_enabled' => '1',
            'razorpay_mode' => 'test',
            'razorpay_key_id' => 'rzp_test_KeyId123456',
            'razorpay_key_secret' => 'super_secret_rzp_key_999',
            'razorpay_webhook_secret' => 'super_secret_wh_key_888',
            'offline_payment_enabled' => '1',
            'offline_payment_title' => 'Bank NEFT / UPI',
            'offline_payment_instructions' => 'Send tuition to HDFC Acct 50200084719201.',
            'offline_require_proof' => '1',
        ]))->assertRedirect()->assertSessionHasNoErrors();

        // Blank secret update must preserve existing stored secrets
        $this->actingAs($admin)->put('/admin/settings', array_merge($baseSettings, [
            'payment_currency' => 'INR',
            'razorpay_enabled' => '1',
            'razorpay_mode' => 'test',
            'razorpay_key_id' => 'rzp_test_KeyId123456',
            'razorpay_key_secret' => '',
            'razorpay_webhook_secret' => '',
        ]))->assertRedirect()->assertSessionHasNoErrors();

        $this->assertSame('super_secret_rzp_key_999', Setting::getValue('razorpay_key_secret'));
        $this->assertSame('super_secret_wh_key_888', Setting::getValue('razorpay_webhook_secret'));

        $publicRes = $this->get('/')->assertStatus(200);
        $publicRes->assertDontSee('super_secret_rzp_key_999');
        $publicRes->assertDontSee('super_secret_wh_key_888');
        $publicRes->assertSee('rzp_test_KeyId123456');

        // 2. Razorpay Order Creation uses authoritative discounted DB price & HMAC Verification unlocks Enrollment
        $targetCourse = Course::where('slug', 'java-spring-cloud')->firstOrFail();
        $targetCourse->update([
            'price' => 24999.00,
            'discount_price' => 19999.00,
            'is_free' => false,
        ]);

        Http::fake([
            'https://api.razorpay.com/v1/orders' => Http::sequence()
                ->push(['id' => 'order_RzpMock001', 'amount' => 1999900, 'currency' => 'INR', 'status' => 'created'], 200)
                ->push(['id' => 'order_RzpValid002', 'amount' => 1999900, 'currency' => 'INR', 'status' => 'created'], 200)
                ->push(['id' => 'order_RzpWebhook003', 'amount' => 1999900, 'currency' => 'INR', 'status' => 'created'], 200),
        ]);

        $orderRes = $this->actingAs($studentA)
            ->postJson("/student/courses/{$targetCourse->route_key}/razorpay/order")
            ->assertStatus(200)
            ->assertJson([
                'order_id' => 'order_RzpMock001',
                'amount' => 1999900,
                'currency' => 'INR',
                'key_id' => 'rzp_test_KeyId123456',
            ]);

        $paymentId = (int) $orderRes->json('payment_id');
        $this->assertGreaterThan(0, $paymentId);

        // Tampered Razorpay signature must be rejected without creating Enrollment
        $this->actingAs($studentA)->postJson('/student/razorpay/verify', [
            'payment_id' => $paymentId,
            'razorpay_order_id' => 'order_RzpMock001',
            'razorpay_payment_id' => 'pay_Fake001',
            'razorpay_signature' => 'invalid_signature_value',
        ])->assertStatus(422);

        $this->assertFalse(
            Enrollment::where('user_id', $studentA->id)->where('course_id', $targetCourse->id)->exists()
        );

        // Valid HMAC signature verification succeeds & activates enrollment
        $validOrderRes = $this->actingAs($studentA)
            ->postJson("/student/courses/{$targetCourse->route_key}/razorpay/order")
            ->assertStatus(200);
        $validPaymentId = (int) $validOrderRes->json('payment_id');

        $rzpPaymentId = 'pay_RzpVerified001';
        $validSignature = hash_hmac(
            'sha256',
            'order_RzpValid002|' . $rzpPaymentId,
            'super_secret_rzp_key_999'
        );

        $this->actingAs($studentA)->postJson('/student/razorpay/verify', [
            'payment_id' => $validPaymentId,
            'razorpay_order_id' => 'order_RzpValid002',
            'razorpay_payment_id' => $rzpPaymentId,
            'razorpay_signature' => $validSignature,
        ])->assertStatus(200)->assertJson(['status' => 'paid']);

        $this->assertTrue(
            Enrollment::where('user_id', $studentA->id)->where('course_id', $targetCourse->id)->exists()
        );
        $this->assertSame('paid', Payment::findOrFail($validPaymentId)->status);

        // 3. Signed Razorpay Webhook reconciles unverified order cleanly and rejects bad signature
        $whOrderRes = $this->actingAs($studentB)
            ->postJson("/student/courses/{$targetCourse->route_key}/razorpay/order")
            ->assertStatus(200);
        $whPaymentId = (int) $whOrderRes->json('payment_id');

        $webhookBody = json_encode([
            'event' => 'payment.captured',
            'payload' => [
                'payment' => [
                    'entity' => [
                        'id' => 'pay_WebhookCaptured002',
                        'order_id' => 'order_RzpWebhook003',
                    ],
                ],
            ],
        ]);
        $badSigHeader = 'deadbeef';
        $this->call('POST', '/payments/razorpay/webhook', [], [], [], [
            'HTTP_X_RAZORPAY_SIGNATURE' => $badSigHeader,
            'CONTENT_TYPE' => 'application/json',
        ], $webhookBody)->assertStatus(403);

        $goodWebhookSig = hash_hmac('sha256', $webhookBody, 'super_secret_wh_key_888');
        $this->call('POST', '/payments/razorpay/webhook', [], [], [], [
            'HTTP_X_RAZORPAY_SIGNATURE' => $goodWebhookSig,
            'CONTENT_TYPE' => 'application/json',
        ], $webhookBody)->assertStatus(200)->assertJson(['received' => true]);

        $this->assertSame('paid', Payment::findOrFail($whPaymentId)->status);
        $this->assertTrue(
            Enrollment::where('user_id', $studentB->id)->where('course_id', $targetCourse->id)->exists()
        );

        // 4. Offline Manual Payment submission, private proof IDOR check, & Admin approval/rejection
        $fsCourse = Course::where('slug', 'full-stack-development')->firstOrFail();
        $proofFile = UploadedFile::fake()->image('upi-receipt.png');

        $this->actingAs($studentB)
            ->post("/student/courses/{$fsCourse->route_key}/offline-payment", [
                'offline_reference' => 'UTR9988776655',
                'payment_method_label' => 'HDFC UPI',
                'offline_notes' => 'Transferred morning batch fee',
                'proof_file' => $proofFile,
            ])
            ->assertRedirect('/student/payments')
            ->assertSessionHas('success');

        $offlinePayment = Payment::where('user_id', $studentB->id)
            ->where('course_id', $fsCourse->id)
            ->latest()
            ->firstOrFail();

        $this->assertSame('pending_verification', $offlinePayment->status);
        $this->assertNotNull($offlinePayment->proof_path);
        Storage::disk('local')->assertExists($offlinePayment->proof_path);

        // Student B is blocked from classroom access before Admin verification
        $this->actingAs($studentB)->get("/student/courses/{$fsCourse->route_key}")->assertStatus(404);

        // Student A cannot download Student B's private payment proof (IDOR block)
        $this->actingAs($studentA)->get("/student/payments/{$offlinePayment->route_key}/proof")->assertStatus(404);
        // Student B and Admin can download the proof safely
        $this->actingAs($studentB)->get("/student/payments/{$offlinePayment->route_key}/proof")->assertStatus(200);
        $this->actingAs($admin)->get("/admin/lms/payments/{$offlinePayment->route_key}/proof")->assertStatus(200);

        // Admin approves offline payment -> activates Enrollment + unlocks classroom
        $this->actingAs($admin)->patch("/admin/lms/payments/{$offlinePayment->route_key}/approve", [
            'admin_notes' => 'Verified UTR9988776655 on HDFC bank feed.',
        ])->assertRedirect()->assertSessionHas('success');

        $offlinePayment->refresh();
        $this->assertSame('paid', $offlinePayment->status);
        $this->assertNotNull($offlinePayment->enrollment_id);
        $this->actingAs($studentB)->get("/student/courses/{$fsCourse->route_key}")->assertStatus(200);

        // Admin rejects another student's offline payment without enrolling
        $dsCourse = Course::where('slug', 'data-science')->firstOrFail();
        $this->actingAs($studentB)
            ->post("/student/courses/{$dsCourse->route_key}/offline-payment", [
                'offline_reference' => 'UTR000BADREF',
                'payment_method_label' => 'NEFT',
                'proof_file' => UploadedFile::fake()->image('bad-slip.png'),
            ])
            ->assertRedirect('/student/payments');

        $rejectedPay = Payment::where('user_id', $studentB->id)
            ->where('course_id', $dsCourse->id)
            ->latest()
            ->firstOrFail();

        $this->actingAs($admin)->patch("/admin/lms/payments/{$rejectedPay->route_key}/reject", [
            'admin_notes' => 'Reference number could not be matched with statement.',
        ])->assertRedirect()->assertSessionHas('success');

        $this->assertSame('rejected', $rejectedPay->fresh()->status);
        $this->assertFalse(
            Enrollment::where('user_id', $studentB->id)->where('course_id', $dsCourse->id)->exists()
        );

        // Verify Admin Ledger & Student Payment History Inertia pages load accurately
        $this->actingAs($studentB)->get('/student/payments')
            ->assertStatus(200)
            ->assertInertia(fn ($page) => $page
                ->component('Student/Payments')
                ->where('stats.paidCount', 2)
                ->where('stats.rejectedOrFailedCount', 1)
            );

        $this->actingAs($admin)->get('/admin/lms/payments')
            ->assertStatus(200)
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Lms/Payments')
                ->where('gatewayStatus.razorpay_enabled', true)
                ->where('gatewayStatus.offline_payment_enabled', true)
            );
    }

    public function test_comprehensive_security_audit_password_policy_payments_and_white_hero_urls(): void
    {
        $admin = User::where('is_admin', true)->firstOrFail();
        $student = User::where('email', 'student@code2work.io')->firstOrFail();

        // SEC-02 & SEC-04: Public home & /admin/seo must never leak paid reading_content, private vault paths, or secrets
        Setting::setValue('smtp_password', 'secret_smtp_pass_999');
        Setting::setValue('razorpay_key_secret', 'secret_rzp_key_777');
        Setting::setValue('razorpay_webhook_secret', 'secret_wh_key_555');

        $homeRes = $this->get('/')->assertStatus(200);
        $homeRes->assertDontSee('lms/materials/');
        $homeRes->assertDontSee('reading_content');
        $homeRes->assertDontSee('secret_smtp_pass_999');
        $homeRes->assertDontSee('secret_rzp_key_777');
        $homeRes->assertDontSee('secret_wh_key_555');

        $seoRes = $this->actingAs($admin)->get('/admin/seo')->assertStatus(200);
        $seoRes->assertDontSee('secret_smtp_pass_999');
        $seoRes->assertDontSee('secret_rzp_key_777');
        $seoRes->assertDontSee('secret_wh_key_555');

        // SEC-05: Permissions-Policy allows checkout.razorpay.com instead of blocking payment=()
        $homeRes->assertHeader('X-Frame-Options', 'SAMEORIGIN');
        $this->assertStringContainsString(
            'checkout.razorpay.com',
            (string) $homeRes->headers->get('Permissions-Policy')
        );

        // URL-01: Dynamic published course pages resolve cleanly instead of 404 & white frosted hero seeded
        $this->get('/programs/sql-backend-foundations')->assertStatus(200);
        $this->get('/programs/java-spring-cloud')->assertStatus(200);

        $this->get('/')->assertStatus(200)->assertInertia(fn ($page) => $page
            ->where('page.blocks.0.data.styles.bg_color', '#ffffff')
            ->where('page.blocks.0.data.styles.bg_overlay_color', '#ffffff')
            ->where('page.blocks.0.data.styles.text_color', '#0f172a')
        );

        // AUTH-01: StrongPasswordNotEmail prevents password matching email, username, or weak strings on Student Create & Profile
        $this->actingAs($admin)->post('/admin/lms/students', [
            'name' => 'Weak Pass Student',
            'email' => 'alex.secure@example.com',
            'password' => 'alex.secure@example.com',
        ])->assertSessionHasErrors('password');

        $this->actingAs($admin)->post('/admin/lms/students', [
            'name' => 'Email Username Pass',
            'email' => 'alex.secure@example.com',
            'password' => 'Alex.secure!2026',
        ])->assertSessionHasErrors('password');

        $this->actingAs($admin)->post('/admin/lms/students', [
            'name' => 'Valid Secure Student',
            'email' => 'alex.secure@example.com',
            'password' => 'ValidGuard!9482',
        ])->assertRedirect()->assertSessionHasNoErrors();

        \Illuminate\Support\Facades\Auth::logout();
        $this->post('/register', [
            'name' => 'Register Weak Test',
            'email' => 'regcheck@example.com',
            'password' => 'regcheck@example.com',
            'password_confirmation' => 'regcheck@example.com',
            'accept_legal' => true,
        ])->assertSessionHasErrors('password');

        $this->actingAs($student)->put('/student/profile/password', [
            'current_password' => 'password',
            'password' => 'student@code2work.io',
            'password_confirmation' => 'student@code2work.io',
        ])->assertSessionHasErrors('password');

        // SEC-07: Reserved custom_admin_slug values are blocked cleanly
        $this->actingAs($admin)->put('/admin/settings', [
            'site_name' => 'CODE2WORK',
            'site_tagline' => 'From First Line of Code to Hired Engineer',
            'contact_email' => 'admissions@code2work.io',
            'contact_phone' => '+1 (800) 555-0248',
            'default_meta_title' => 'CODE2WORK',
            'default_meta_description' => 'LMS',
            'default_meta_keywords' => 'lms',
            'custom_admin_slug' => 'student',
        ])->assertSessionHasErrors('custom_admin_slug');

        // PAY-01: Enabling razorpay_enabled=1 without API keys returns explicit field error instead of silent broken state
        Setting::setValue('razorpay_key_id', '');
        Setting::setValue('razorpay_key_secret', '');
        $this->actingAs($admin)->put('/admin/settings', [
            'site_name' => 'CODE2WORK',
            'site_tagline' => 'From First Line of Code to Hired Engineer',
            'contact_email' => 'admissions@code2work.io',
            'contact_phone' => '+1 (800) 555-0248',
            'default_meta_title' => 'CODE2WORK',
            'default_meta_description' => 'LMS',
            'default_meta_keywords' => 'lms',
            'razorpay_enabled' => '1',
            'razorpay_key_id' => '',
            'razorpay_key_secret' => '',
        ])->assertSessionHasErrors('razorpay_key_id');

        // SEC-03: Webhook payload amount tampering must fail without activating enrollment
        Setting::setValue('razorpay_enabled', '1');
        Setting::setValue('razorpay_key_id', 'rzp_test_Key123');
        Setting::setValue('razorpay_key_secret', 'rzp_secret_123');
        Setting::setValue('razorpay_webhook_secret', 'wh_secret_123');

        $javaCourse = Course::where('slug', 'java-spring-cloud')->firstOrFail();
        $secureStudent = User::where('email', 'alex.secure@example.com')->firstOrFail();

        Http::fake([
            'https://api.razorpay.com/v1/orders' => Http::response([
                'id' => 'order_AmountGuard001',
                'amount' => 2499900,
                'currency' => 'INR',
                'status' => 'created',
            ], 200),
        ]);

        $orderIdRes = $this->actingAs($secureStudent)
            ->postJson("/student/courses/{$javaCourse->route_key}/razorpay/order")
            ->assertStatus(200);
        $tamperedPayId = (int) $orderIdRes->json('payment_id');

        $tamperedWhPayload = json_encode([
            'event' => 'payment.captured',
            'payload' => [
                'payment' => [
                    'entity' => [
                        'id' => 'pay_Underpaid001',
                        'order_id' => 'order_AmountGuard001',
                        'status' => 'captured',
                        'currency' => 'INR',
                        'amount' => 100, // 1.00 INR instead of 24999.00 INR
                    ],
                ],
            ],
        ]);
        $tamperedWhSig = hash_hmac('sha256', $tamperedWhPayload, 'wh_secret_123');
        $this->call('POST', '/payments/razorpay/webhook', [], [], [], [
            'HTTP_X_RAZORPAY_SIGNATURE' => $tamperedWhSig,
            'CONTENT_TYPE' => 'application/json',
        ], $tamperedWhPayload)->assertStatus(200);

        $this->assertSame('failed', Payment::findOrFail($tamperedPayId)->status);
        $this->assertFalse(
            Enrollment::where('user_id', $secureStudent->id)->where('course_id', $javaCourse->id)->exists()
        );

        // SEC-06: Dangerous javascript: URI inside saved CMS page blocks is sanitized to #
        $aboutPage = Page::where('slug', 'about')->firstOrFail();
        $blocks = $aboutPage->blocks;
        $blocks[0]['data']['cta_url'] = 'javascript:alert(document.cookie)';
        $this->actingAs($admin)->put("/admin/pages/{$aboutPage->route_key}", [
            'title' => $aboutPage->title,
            'slug' => $aboutPage->slug,
            'status' => 'published',
            'blocks' => $blocks,
        ])->assertRedirect()->assertSessionHasNoErrors();

        $this->assertSame('#', $aboutPage->fresh()->blocks[0]['data']['cta_url']);
    }
}
