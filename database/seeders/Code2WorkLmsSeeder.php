<?php

namespace Database\Seeders;

use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\Certificate;
use App\Models\CertificateTemplate;
use App\Models\Course;
use App\Models\CourseCategory;
use App\Models\CourseLesson;
use App\Models\Enrollment;
use App\Models\Event;
use App\Models\Instructor;
use App\Models\LearningMaterial;
use App\Models\LessonProgress;
use App\Models\MaterialProgress;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\StudentProject;
use App\Models\User;
use App\Services\LmsProgressService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class Code2WorkLmsSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(CertificateTemplateSeeder::class);

        // ── 1. Demo Student User ──────────────────────────────────────────────
        $student = User::updateOrCreate(
            ['email' => 'student@code2work.io'],
            [
                'name' => 'Alex Rivera',
                'password' => bcrypt('password'),
                'phone' => '+1 (415) 555-0184',
                'cohort' => 'Full Stack Cohort — Spring 2026',
                'target_role' => 'Full Stack Software Engineer',
                'bio' => 'Transitioning from operations analytics into full stack engineering. Passionate about React, TypeScript, and clean SQL architecture.',
                'github_url' => 'https://github.com/alex-rivera-dev',
                'linkedin_url' => 'https://linkedin.com/in/alex-rivera-dev',
            ]
        );
        if ($student->is_admin) {
            $student->is_admin = false;
            $student->save();
        }

        // ── 2. Faculty Instructors ────────────────────────────────────────────
        $rohanInstructor = Instructor::updateOrCreate(
            ['email' => 'rohan.kulkarni@code2work.io'],
            [
                'name' => 'Rohan Kulkarni',
                'phone' => '+1 (415) 555-0211',
                'title' => 'Staff Full Stack Architect',
                'company' => 'ex-Stripe & FinTech Core',
                'specialties' => 'React, TypeScript, Node.js, Spring Boot, Distributed Systems',
                'bio' => '11+ years building high-throughput payment APIs, scalable design systems, and mentoring career-transition engineers through production code reviews.',
                'avatar_url' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80',
                'linkedin_url' => 'https://linkedin.com/in/rohan-kulkarni-c2w',
                'github_url' => 'https://github.com/rohan-kulkarni-c2w',
                'is_active' => true,
            ]
        );

        $mayaInstructor = Instructor::updateOrCreate(
            ['email' => 'maya.lin@code2work.io'],
            [
                'name' => 'Dr. Maya Lin',
                'phone' => '+1 (415) 555-0212',
                'title' => 'Principal Applied AI & ML Lead',
                'company' => 'Applied Research & Analytics',
                'specialties' => 'Python, Applied ML, LLM RAG Pipelines, Statistics, MLOps',
                'bio' => 'PhD in Computational Statistics focused on bridging statistical experimentation, production Python pipelines, and practical GenAI deployments.',
                'avatar_url' => 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80',
                'linkedin_url' => 'https://linkedin.com/in/maya-lin-c2w',
                'github_url' => 'https://github.com/maya-lin-c2w',
                'is_active' => true,
            ]
        );

        $danielInstructor = Instructor::updateOrCreate(
            ['email' => 'daniel.okafor@code2work.io'],
            [
                'name' => 'Daniel Okafor',
                'phone' => '+1 (415) 555-0213',
                'title' => 'Principal Database & Backend Engineer',
                'company' => 'Cloud Data Platforms',
                'specialties' => 'PostgreSQL, Indexing, Query Optimization, Distributed SQL, Go',
                'bio' => 'Leads backend foundations cohorts with deep emphasis on relational modeling, transaction safety, and latency tuning under real production traffic.',
                'avatar_url' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&q=80',
                'linkedin_url' => 'https://linkedin.com/in/daniel-okafor-c2w',
                'github_url' => 'https://github.com/daniel-okafor-c2w',
                'is_active' => true,
            ]
        );

        $priyaInstructor = Instructor::updateOrCreate(
            ['email' => 'priya.nair@code2work.io'],
            [
                'name' => 'Priya Nair',
                'phone' => '+1 (415) 555-0214',
                'title' => 'Director of Cloud & Java Engineering',
                'company' => 'Enterprise Cloud Systems',
                'specialties' => 'Java 21, Spring Boot 3, Kafka, Docker, Kubernetes, CI/CD',
                'bio' => 'Architects fault-tolerant microservices and guides engineers through automated testing, observability, and cloud deployment readiness.',
                'avatar_url' => 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=600&q=80',
                'linkedin_url' => 'https://linkedin.com/in/priya-nair-c2w',
                'github_url' => 'https://github.com/priya-nair-c2w',
                'is_active' => true,
            ]
        );

        // ── 2b. Course Categories & Meta Options ──────────────────────────────
        $fsCategory = CourseCategory::updateOrCreate(
            ['slug' => 'full-stack-development'],
            [
                'name' => 'Full Stack Development',
                'description' => 'End-to-end web architecture spanning TypeScript, React, APIs, and SQL.',
                'is_active' => true,
            ]
        );
        $dsCategory = CourseCategory::updateOrCreate(
            ['slug' => 'data-science'],
            [
                'name' => 'Data Science',
                'description' => 'Applied statistics, Python data engineering, machine learning, and AI.',
                'is_active' => true,
            ]
        );
        $dbCategory = CourseCategory::updateOrCreate(
            ['slug' => 'database-backend'],
            [
                'name' => 'Database & Backend',
                'description' => 'Relational database modeling, indexing, transactions, and API performance.',
                'is_active' => true,
            ]
        );
        $archCategory = CourseCategory::updateOrCreate(
            ['slug' => 'backend-architecture'],
            [
                'name' => 'Backend Architecture',
                'description' => 'Microservices, event-driven messaging, Docker, and cloud deployments.',
                'is_active' => true,
            ]
        );

        Setting::firstOrCreate(
            ['key' => 'lms_course_levels'],
            ['value' => json_encode([
                'Beginner',
                'Beginner to Job-Ready',
                'Foundational',
                'Intermediate',
                'Intermediate / Career Track',
                'Intermediate / Job-Ready',
                'Advanced',
            ])]
        );

        Setting::firstOrCreate(
            ['key' => 'lms_course_durations'],
            ['value' => json_encode([
                '4 Weeks',
                '6 Weeks',
                '8 Weeks',
                '12 Weeks',
                '16 Weeks',
                '20 Weeks',
                '24 Weeks',
                'Self-Paced',
            ])]
        );

        // ── 3. Courses ────────────────────────────────────────────────────────
        $fsCourse = Course::updateOrCreate(
            ['slug' => 'full-stack-development'],
            [
                'course_category_id' => $fsCategory->id,
                'title' => 'Full Stack Software Development',
                'category' => $fsCategory->name,
                'level' => 'Beginner to Job-Ready',
                'duration' => '24 Weeks',
                'price' => 29999.00,
                'discount_price' => 24999.00,
                'is_free' => false,
                'description' => 'Master HTML, CSS, JavaScript, TypeScript, React, Node.js, Java/Spring, SQL, and Docker while shipping production applications.',
                'instructor_id' => $rohanInstructor->id,
                'instructor_name' => $rohanInstructor->name,
                'total_lessons' => 48,
                'thumbnail' => 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80',
                'modules' => [
                    'Web Architecture & Git Workflows',
                    'Modern JavaScript & TypeScript',
                    'React & Accessible UI Systems',
                    'Backend REST APIs (Node.js & Java)',
                    'SQL Schema Design & Optimization',
                    'Docker, CI/CD & Production Capstone',
                ],
                'status' => 'published',
            ]
        );

        $dsCourse = Course::updateOrCreate(
            ['slug' => 'data-science'],
            [
                'course_category_id' => $dsCategory->id,
                'title' => 'Data Science & Applied AI',
                'category' => $dsCategory->name,
                'level' => 'Intermediate / Career Track',
                'duration' => '20 Weeks',
                'price' => 34999.00,
                'discount_price' => 29999.00,
                'is_free' => false,
                'description' => 'Build statistical intuition, Python ETL pipelines, SQL data marts, machine learning models, and deployed FastAPI inference endpoints.',
                'instructor_id' => $mayaInstructor->id,
                'instructor_name' => $mayaInstructor->name,
                'total_lessons' => 40,
                'thumbnail' => 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
                'modules' => [
                    'Python, NumPy & Pandas Foundations',
                    'Analytical SQL & Data Warehousing',
                    'Probability, Statistics & A/B Testing',
                    'Supervised & Unsupervised Machine Learning',
                    'Deep Learning & LLM RAG Pipelines',
                    'MLOps & Model Serving Capstone',
                ],
                'status' => 'published',
            ]
        );

        $sqlCourse = Course::updateOrCreate(
            ['slug' => 'sql-backend-foundations'],
            [
                'course_category_id' => $dbCategory->id,
                'title' => 'SQL & Backend Foundations',
                'category' => $dbCategory->name,
                'level' => 'Foundational',
                'duration' => '8 Weeks',
                'price' => 9999.00,
                'discount_price' => null,
                'is_free' => false,
                'description' => 'Deep dive into relational modeling, indexing strategies, complex joins, transactions, and API performance tuning.',
                'instructor_id' => $danielInstructor->id,
                'instructor_name' => $danielInstructor->name,
                'total_lessons' => 16,
                'thumbnail' => 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=800&q=80',
                'modules' => ['Relational Modeling', 'Joins & Window Functions', 'Indexes & Query Plans', 'Transactions & Security'],
                'status' => 'published',
            ]
        );

        $javaCloudCourse = Course::updateOrCreate(
            ['slug' => 'java-spring-cloud'],
            [
                'course_category_id' => $archCategory->id,
                'title' => 'Java Microservices & Cloud Engineering',
                'category' => $archCategory->name,
                'level' => 'Intermediate / Job-Ready',
                'duration' => '16 Weeks',
                'price' => 24999.00,
                'discount_price' => null,
                'is_free' => false,
                'description' => 'Architect resilient Spring Boot 3 microservices, containerized Docker workflows, Kafka event streams, and automated CI/CD pipelines.',
                'instructor_id' => $priyaInstructor->id,
                'instructor_name' => $priyaInstructor->name,
                'total_lessons' => 32,
                'thumbnail' => 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
                'modules' => ['Modern Java & Concurrency', 'Spring Boot 3 REST & JPA', 'Docker & Kubernetes Deployments', 'Event-Driven Microservices'],
                'status' => 'published',
            ]
        );

        // ── 3. Student Enrollments ────────────────────────────────────────────
        Enrollment::updateOrCreate(
            ['user_id' => $student->id, 'course_id' => $fsCourse->id],
            ['progress_percent' => 67, 'completed_lessons' => 32, 'status' => 'active', 'enrolled_at' => now()->subWeeks(10)]
        );

        Enrollment::updateOrCreate(
            ['user_id' => $student->id, 'course_id' => $sqlCourse->id],
            ['progress_percent' => 100, 'completed_lessons' => 16, 'status' => 'completed', 'enrolled_at' => now()->subWeeks(14), 'completed_at' => now()->subWeeks(4)]
        );

        // ── 4. Assignments & Submissions ──────────────────────────────────────
        $assignmentStarterSpec = "# Role-Based REST API Starter Spec\n\n"
            . "1. Implement token/session auth with strict server-side role checks.\n"
            . "2. Apply per-route rate limiting (60 req/min read, 10 req/min write).\n"
            . "3. Validate all payloads using FormRequests / allowlists.\n"
            . "4. Return consistent JSON envelopes and add Feature tests.\n";
        $assignmentStarterPath = 'lms/assignments/seed-rest-api-starter-spec.md';
        Storage::disk('local')->put($assignmentStarterPath, $assignmentStarterSpec);

        $a1 = Assignment::updateOrCreate(
            ['course_id' => $fsCourse->id, 'title' => 'Build an Accessible React Task Board'],
            [
                'module_name' => 'Module 3: React & UI Systems',
                'description' => 'Create a stateful task management board using React hooks, local persistence, keyboard navigation, and responsive Tailwind CSS.',
                'delivery_mode' => 'reading',
                'resource_url' => null,
                'reading_content' => "## Acceptance Criteria\n- Keyboard-navigable columns (Arrow keys + Enter/Space)\n- Persist tasks in localStorage cleanly without XSS\n- Include empty state, filter bar, and mobile layout\n\n## Submission\nSubmit a GitHub repository URL or upload a ZIP archive of your build.",
                'due_date' => now()->subDays(5),
                'max_score' => 100,
            ]
        );

        $a2 = Assignment::updateOrCreate(
            ['course_id' => $fsCourse->id, 'title' => 'Design a Role-Based REST API with Rate Limiting'],
            [
                'module_name' => 'Module 4: Backend APIs',
                'description' => 'Implement authentication, strict server-side authorization checks, input validation, and pagination with automated tests.',
                'delivery_mode' => 'downloadable',
                'resource_url' => null,
                'file_path' => $assignmentStarterPath,
                'file_name' => 'rest-api-starter-spec.md',
                'file_size' => strlen($assignmentStarterSpec),
                'mime_type' => 'text/markdown',
                'due_date' => now()->addDays(4),
                'max_score' => 100,
            ]
        );

        $a3 = Assignment::updateOrCreate(
            ['course_id' => $sqlCourse->id, 'title' => 'E-Commerce Cohort Retention SQL Report'],
            [
                'module_name' => 'Module 2: Joins & Window Functions',
                'description' => 'Write SQL queries using CTEs and window functions to calculate monthly cohort retention and top revenue categories.',
                'delivery_mode' => 'url',
                'resource_url' => 'https://github.com/code2work-demo/sql-cohort-starter',
                'due_date' => now()->subWeeks(5),
                'max_score' => 100,
            ]
        );

        Assignment::updateOrCreate(
            ['course_id' => $dsCourse->id, 'title' => 'Exploratory Data Analysis & Feature Engineering Notebook'],
            [
                'module_name' => 'Module 1: Python & Pandas',
                'description' => 'Clean missing values, detect outliers, and generate executive visualizations for a 50k-row telecom churn dataset.',
                'due_date' => now()->addDays(9),
                'max_score' => 100,
            ]
        );

        AssignmentSubmission::updateOrCreate(
            ['assignment_id' => $a1->id, 'user_id' => $student->id],
            [
                'submission_url' => 'https://github.com/alex-rivera-dev/react-task-board',
                'notes' => 'Implemented keyboard shortcuts and optimistic column reordering.',
                'status' => 'graded',
                'score' => 94,
                'feedback' => 'Great component decomposition and clean state management! Consider extracting drag-drop handlers into a custom hook.',
                'submitted_at' => now()->subDays(6),
            ]
        );

        AssignmentSubmission::updateOrCreate(
            ['assignment_id' => $a3->id, 'user_id' => $student->id],
            [
                'submission_url' => 'https://github.com/alex-rivera-dev/sql-cohort-retention',
                'notes' => 'Included EXPLAIN ANALYZE output before and after adding composite indexes.',
                'status' => 'graded',
                'score' => 98,
                'feedback' => 'Excellent indexing strategy—reduced query latency by 82%.',
                'submitted_at' => now()->subWeeks(5),
            ]
        );

        // ── 5. Student Projects ───────────────────────────────────────────────
        StudentProject::updateOrCreate(
            ['user_id' => $student->id, 'title' => 'PulseBoard — Team Sprint & Issue Tracker'],
            [
                'course_id' => $fsCourse->id,
                'summary' => 'Full stack agile sprint planner featuring role-based workspaces, activity audit logs, and real-time filtering.',
                'tech_stack' => ['React', 'TypeScript', 'Laravel', 'SQLite', 'Tailwind CSS'],
                'repo_url' => 'https://github.com/alex-rivera-dev/pulseboard',
                'live_url' => 'https://pulseboard-demo.code2work.io',
                'status' => 'in_progress',
                'progress_percent' => 75,
                'mentor_feedback' => 'Strong API validation layer. Add end-to-end test coverage for permission boundaries before final Demo Day.',
            ]
        );

        StudentProject::updateOrCreate(
            ['user_id' => $student->id, 'title' => 'QueryLens — SQL Analytics & Schema Inspector'],
            [
                'course_id' => $sqlCourse->id,
                'summary' => 'Interactive SQL analytics reporting engine with pre-built cohort retention, funnel conversion, and revenue dashboards.',
                'tech_stack' => ['SQL', 'PostgreSQL', 'Python', 'Chart.js'],
                'repo_url' => 'https://github.com/alex-rivera-dev/querylens',
                'live_url' => 'https://querylens-demo.code2work.io',
                'status' => 'approved',
                'progress_percent' => 100,
                'mentor_feedback' => 'Approved for portfolio showcase! Clean README and reproducible seed scripts.',
            ]
        );

        // ── 6. Learning Materials (All 6 Resource Topics) ─────────────────────
        $sqlCheatContent = "# SQL Window Functions & CTEs Cheat Sheet\n\n"
            . "SELECT user_id, order_date,\n"
            . "       ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date) AS order_seq,\n"
            . "       SUM(amount) OVER (PARTITION BY user_id ORDER BY order_date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS rolling_7d\n"
            . "FROM orders;\n";
        $sqlCheatPath = 'lms/materials/seed-sql-window-functions.md';
        Storage::disk('local')->put($sqlCheatPath, $sqlCheatContent);

        $materials = [
            [
                'course_id' => $dsCourse->id,
                'title' => 'Pythonic Data Structures & Comprehensions',
                'topic' => 'Python',
                'type' => 'guide',
                'resource_url' => '/learning-resources/python',
                'duration_minutes' => 25,
                'description' => 'Write idiomatic, readable Python using list/dict comprehensions, generators, dataclasses, and typing.',
            ],
            [
                'course_id' => $dsCourse->id,
                'title' => 'Pandas Data Cleaning & Aggregation Cheat Sheet',
                'topic' => 'Python',
                'type' => 'cheatsheet',
                'resource_url' => '/learning-resources/python',
                'duration_minutes' => 15,
                'description' => 'Quick reference for groupby, pivot_table, merge, missing-value imputation, and vectorized string ops.',
            ],
            [
                'course_id' => $fsCourse->id,
                'title' => 'Async JavaScript: Event Loop, Promises & Fetch',
                'topic' => 'JavaScript',
                'type' => 'video',
                'resource_url' => '/learning-resources/javascript',
                'duration_minutes' => 35,
                'description' => 'Deep visual walkthrough of microtasks, async/await error boundaries, and concurrent Promise.all patterns.',
            ],
            [
                'course_id' => $fsCourse->id,
                'title' => 'React Hooks & Custom State Patterns Lab',
                'topic' => 'React',
                'type' => 'lab',
                'resource_url' => '/learning-resources/react',
                'duration_minutes' => 45,
                'description' => 'Hands-on guide to useMemo, useCallback, derived state, and building reusable accessible UI primitives.',
            ],
            [
                'course_id' => $fsCourse->id,
                'title' => 'Java OOP & Spring Boot REST Controller Blueprint',
                'topic' => 'Java',
                'type' => 'guide',
                'resource_url' => '/learning-resources/java',
                'duration_minutes' => 40,
                'description' => 'Dependency injection, DTO validation, JPA repositories, and exception handling in modern Spring Boot 3.',
            ],
            [
                'course_id' => $sqlCourse->id,
                'title' => 'Mastering SQL Window Functions & CTEs',
                'topic' => 'SQL',
                'type' => 'cheatsheet',
                'delivery_mode' => 'downloadable',
                'resource_url' => null,
                'file_path' => $sqlCheatPath,
                'file_name' => 'sql-window-functions-cheatsheet.md',
                'file_size' => strlen($sqlCheatContent),
                'mime_type' => 'text/markdown',
                'duration_minutes' => 20,
                'description' => 'Practical examples of ROW_NUMBER, RANK, LAG/LEAD, and rolling 7-day metrics.',
            ],
            [
                'course_id' => $dsCourse->id,
                'title' => 'Scikit-Learn Model Evaluation & Cross-Validation',
                'topic' => 'Data Science',
                'type' => 'slides',
                'delivery_mode' => 'reading',
                'resource_url' => null,
                'reading_content' => "## Avoiding Target Leakage in Pipelines\nAlways wrap scalers, imputers, and encoders inside a scikit-learn `Pipeline` before running `cross_val_score` or `GridSearchCV`.\n\n## Choosing the Right Metric\n- Imbalanced fraud/churn datasets: inspect PR-AUC, F1, and recall@k instead of raw accuracy.\n- Always inspect calibration curves when predicted probabilities drive threshold alerts.",
                'duration_minutes' => 30,
                'description' => 'Precision/recall trade-offs, ROC-AUC, K-fold validation, and preventing target leakage.',
            ],
            [
                'course_id' => $fsCourse->id,
                'title' => 'TypeScript Generics & API Type Safety',
                'topic' => 'JavaScript',
                'type' => 'guide',
                'delivery_mode' => 'url',
                'resource_url' => '/learning-resources/javascript',
                'duration_minutes' => 28,
                'description' => 'Eliminate runtime bugs across frontend forms and REST clients using discriminated unions and Zod validation.',
            ],
            [
                'course_id' => $fsCourse->id,
                'title' => 'React Router, Context & Optimistic UI Lab',
                'topic' => 'React',
                'type' => 'lab',
                'resource_url' => '/learning-resources/react',
                'duration_minutes' => 40,
                'description' => 'Build snappy optimistic mutations, error boundaries, and keyboard-accessible modals.',
            ],
            [
                'course_id' => $javaCloudCourse->id,
                'title' => 'Java Streams & CompletableFuture Workbook',
                'topic' => 'Java',
                'type' => 'cheatsheet',
                'resource_url' => '/learning-resources/java',
                'duration_minutes' => 25,
                'description' => 'Functional stream pipelines, parallel collectors, and non-blocking futures in Java 21.',
            ],
            [
                'course_id' => $sqlCourse->id,
                'title' => 'PostgreSQL EXPLAIN ANALYZE Indexing Field Guide',
                'topic' => 'SQL',
                'type' => 'guide',
                'resource_url' => '/learning-resources/sql',
                'duration_minutes' => 30,
                'description' => 'Spot sequential scans, write covering composite indexes, and optimize heavy analytical joins.',
            ],
        ];

        $enrolledIds = [$fsCourse->id, $sqlCourse->id];
        foreach ($materials as $mat) {
            $material = LearningMaterial::updateOrCreate(
                ['title' => $mat['title']],
                $mat
            );

            if (in_array($mat['course_id'], $enrolledIds, true)) {
                MaterialProgress::updateOrCreate(
                    ['user_id' => $student->id, 'learning_material_id' => $material->id],
                    ['is_completed' => true, 'completed_at' => now()->subDays(5)]
                );
            }
        }

        // ── 6b. Structured Course Lessons & Student Lesson Progress ───────────
        $firstFsMaterial = LearningMaterial::where('course_id', $fsCourse->id)->first();
        $firstSqlMaterial = LearningMaterial::where('course_id', $sqlCourse->id)->first();

        $lessonsSeed = [
            // Full Stack Software Development (6 structured lessons across 6 modules)
            [
                'course_id' => $fsCourse->id,
                'sort_order' => 1,
                'module_name' => 'Web Architecture & Git Workflows',
                'title' => 'HTTP Request Lifecycle, Semantic HTML & Git Branching',
                'lesson_type' => 'reading',
                'duration_minutes' => 25,
                'summary' => 'Understand DNS resolution, TLS handshakes, HTTP methods/status codes, and clean Git feature-branch workflows.',
                'content' => "## Lesson Objectives\n1. Trace how a browser resolves DNS, negotiates HTTPS, and parses HTML.\n2. Use semantic landmarks (<main>, <header>, <nav>, <section>) for accessibility and SEO.\n3. Master clean Git feature branches, atomic commits, and pull-request code reviews.\n\n## Practice Exercise\nCreate a feature branch `feat/portfolio-hero`, structure an accessible landing card, and open a clean PR checklist.",
                'learning_material_id' => $firstFsMaterial?->id,
            ],
            [
                'course_id' => $fsCourse->id,
                'sort_order' => 2,
                'module_name' => 'Modern JavaScript & TypeScript',
                'title' => 'Async/Await, Event Loop & Type-Safe Interfaces',
                'lesson_type' => 'lab',
                'duration_minutes' => 35,
                'summary' => 'Write non-blocking fetch pipelines with error boundaries, Promise.allSettled, and strict TypeScript types.',
                'content' => "## Key Concepts\n- Call Stack vs Microtask Queue vs Macrotask Queue\n- Typed fetch wrappers with runtime response validation\n- Discriminated unions for clean UI loading/error/success states\n\n## Hands-On Drill\nRefactor a callback chain into async/await with AbortController timeout cancellation.",
            ],
            [
                'course_id' => $fsCourse->id,
                'sort_order' => 3,
                'module_name' => 'React & Accessible UI Systems',
                'title' => 'React Component State, Derived Memoization & Keyboard UX',
                'lesson_type' => 'reading',
                'duration_minutes' => 30,
                'summary' => 'Design reusable controlled components, manage state immutably, and avoid prop-drilling regressions.',
                'content' => "## Architecture Checklist\n- Derive values cleanly during render instead of duplicating state in useEffect.\n- Ensure modal dialogs trap focus and respond to Escape.\n- Validate inputs both in UI hints and strictly on the backend boundary.",
            ],
            [
                'course_id' => $fsCourse->id,
                'sort_order' => 4,
                'module_name' => 'Backend REST APIs (Node.js & Java)',
                'title' => 'Authentication, RBAC Middleware & Rate-Limited Endpoints',
                'lesson_type' => 'lab',
                'duration_minutes' => 40,
                'summary' => 'Protect every API endpoint with server-side role verification, strict allowlists, and sliding-window throttling.',
                'content' => "## Security Boundaries\n1. Never trust client-supplied user IDs or role flags.\n2. Apply parameterized queries / ORM query builders everywhere.\n3. Enforce strict upload MIME/extension validation and private storage.",
            ],
            [
                'course_id' => $fsCourse->id,
                'sort_order' => 5,
                'module_name' => 'SQL Schema Design & Optimization',
                'title' => 'Normalized Foreign Keys, Composite Indexes & EXPLAIN Plans',
                'lesson_type' => 'reading',
                'duration_minutes' => 30,
                'summary' => 'Eliminate N+1 queries with eager loading and build B-tree indexes aligned with real WHERE/ORDER clauses.',
                'content' => "## Query Optimization Steps\n- Inspect sequential scans using EXPLAIN ANALYZE.\n- Place equality columns before range columns in composite indexes.\n- Wrap multi-table state changes inside database transactions.",
            ],
            [
                'course_id' => $fsCourse->id,
                'sort_order' => 6,
                'module_name' => 'Docker, CI/CD & Production Capstone',
                'title' => 'Containerized Builds, Zero-Downtime Migrations & Smoke Tests',
                'lesson_type' => 'lab',
                'duration_minutes' => 45,
                'summary' => 'Package your full-stack app with multi-stage Dockerfiles, automated feature tests, and health checks.',
                'content' => "## Production Readiness\n- Pin dependencies and never bake secrets into Docker image layers.\n- Run automated CI feature tests before merge.\n- Configure CSP, secure session cookies, and structured error logging.",
            ],

            // Data Science & Applied AI (4 core starter lessons)
            [
                'course_id' => $dsCourse->id,
                'sort_order' => 1,
                'module_name' => 'Python, NumPy & Pandas Foundations',
                'title' => 'Vectorized DataFrames, Missing Value Audits & Feature Typing',
                'lesson_type' => 'reading',
                'duration_minutes' => 30,
                'summary' => 'Clean messy CSV/JSON datasets deterministically with Pandas method chaining.',
                'content' => "## Data Hygiene Workflow\nInspect null patterns, enforce schema types early, and eliminate chained-assignment side effects.",
            ],
            [
                'course_id' => $dsCourse->id,
                'sort_order' => 2,
                'module_name' => 'Analytical SQL & Data Warehousing',
                'title' => 'CTEs, Cohort Retention & Window Aggregates',
                'lesson_type' => 'lab',
                'duration_minutes' => 35,
                'summary' => 'Compute weekly retention funnels and rolling metrics directly inside SQL.',
                'content' => "## Analytical SQL Patterns\nCombine GROUP BY with ROW_NUMBER() and LAG() window clauses cleanly.",
            ],
            [
                'course_id' => $dsCourse->id,
                'sort_order' => 3,
                'module_name' => 'Supervised & Unsupervised Machine Learning',
                'title' => 'Cross-Validation, Leakage Prevention & Precision/Recall Tuning',
                'lesson_type' => 'reading',
                'duration_minutes' => 35,
                'summary' => 'Split training/test folds properly inside scikit-learn Pipelines.',
                'content' => "## Preventing Data Leakage\nFit scalers, encoders, and imputers strictly inside training folds via ColumnTransformer + Pipeline.",
            ],
            [
                'course_id' => $dsCourse->id,
                'sort_order' => 4,
                'module_name' => 'MLOps & Model Serving Capstone',
                'title' => 'Serving Validated Predictions with FastAPI Endpoints',
                'lesson_type' => 'lab',
                'duration_minutes' => 40,
                'summary' => 'Deploy typed Pydantic inference endpoints with latency monitoring.',
                'content' => "## Serving Checklist\nValidate feature schemas strictly, log prediction distributions cleanly, and version model artifacts.",
            ],

            // SQL & Backend Foundations (4 lessons — matches all 4 modules)
            [
                'course_id' => $sqlCourse->id,
                'sort_order' => 1,
                'module_name' => 'Relational Modeling',
                'title' => 'Entities, Cardinality & Third Normal Form Design',
                'lesson_type' => 'reading',
                'duration_minutes' => 25,
                'summary' => 'Model 1-to-many and many-to-many schemas with clean foreign key constraints.',
                'content' => "## Schema Modeling Rules\nSeparate volatile transactional rows from reference lookup entities and use explicit ON DELETE semantics.",
                'learning_material_id' => $firstSqlMaterial?->id,
            ],
            [
                'course_id' => $sqlCourse->id,
                'sort_order' => 2,
                'module_name' => 'Joins & Window Functions',
                'title' => 'INNER/LEFT Joins, RANK() & Running Totals',
                'lesson_type' => 'lab',
                'duration_minutes' => 30,
                'summary' => 'Write bug-free multi-table reporting queries without accidental row fan-out.',
                'content' => "## Join Discipline\nVerify join cardinality before aggregating counts or monetary sums across tables.",
            ],
            [
                'course_id' => $sqlCourse->id,
                'sort_order' => 3,
                'module_name' => 'Indexes & Query Plans',
                'title' => 'B-Tree Internals, Selectivity & Avoiding Full Table Scans',
                'lesson_type' => 'reading',
                'duration_minutes' => 25,
                'summary' => 'Read EXPLAIN outputs to verify index usage on critical queries.',
                'content' => "## Indexing Strategy\nAudit slow queries, inspect predicate selectivity, and keep write overhead balanced.",
            ],
            [
                'course_id' => $sqlCourse->id,
                'sort_order' => 4,
                'module_name' => 'Transactions & Security',
                'title' => 'ACID Isolation Levels, Row Locks & SQLi Defense',
                'lesson_type' => 'lab',
                'duration_minutes' => 30,
                'summary' => 'Prevent double-spending race conditions with atomic transactions and prepared statements.',
                'content' => "## Concurrency & Safety\nAlways parameterize values and allowlist dynamic sort columns.",
            ],

            // Java Microservices & Cloud Engineering (4 lessons)
            [
                'course_id' => $javaCloudCourse->id,
                'sort_order' => 1,
                'module_name' => 'Modern Java & Concurrency',
                'title' => 'Records, Sealed Interfaces & Virtual Threads',
                'lesson_type' => 'reading',
                'duration_minutes' => 30,
                'summary' => 'Leverage immutable Java 21 domain models and lightweight concurrency safely.',
                'content' => "## Clean Domain Models\nPrefer immutable records for DTOs and explicit validation annotations on API boundaries.",
            ],
            [
                'course_id' => $javaCloudCourse->id,
                'sort_order' => 2,
                'module_name' => 'Spring Boot 3 REST & JPA',
                'title' => 'DTO Projections, Method Security & Integration Tests',
                'lesson_type' => 'lab',
                'duration_minutes' => 35,
                'summary' => 'Build clean layered Spring services with Testcontainers integration checks.',
                'content' => "## Service Boundaries\nNever expose JPA entities directly in JSON controllers; map explicit request/response DTOs.",
            ],
            [
                'course_id' => $javaCloudCourse->id,
                'sort_order' => 3,
                'module_name' => 'Docker & Kubernetes Deployments',
                'title' => 'Health Probes, Resource Limits & Rolling Upgrades',
                'lesson_type' => 'reading',
                'duration_minutes' => 30,
                'summary' => 'Configure readiness vs liveness endpoints for safe zero-downtime rollouts.',
                'content' => "## Cluster Reliability\nSeparate startup probes from readiness checks so traffic waits until pools warm up.",
            ],
            [
                'course_id' => $javaCloudCourse->id,
                'sort_order' => 4,
                'module_name' => 'Event-Driven Microservices',
                'title' => 'Idempotent Consumers, Outbox Pattern & Dead-Letter Queues',
                'lesson_type' => 'lab',
                'duration_minutes' => 40,
                'summary' => 'Guarantee reliable asynchronous Kafka delivery without duplicate side effects.',
                'content' => "## Reliable Messaging\nPersist outbox events in the same DB transaction before publishing to message brokers.",
            ],
        ];

        $createdLessonsByCourse = [];
        foreach ($lessonsSeed as $lessonData) {
            $lesson = CourseLesson::updateOrCreate(
                ['course_id' => $lessonData['course_id'], 'title' => $lessonData['title']],
                array_merge(['is_published' => true], $lessonData)
            );
            $createdLessonsByCourse[$lessonData['course_id']][] = $lesson;
        }

        // Complete first 4 of 6 lessons for Full Stack (67% progress) and all 4 of 4 for SQL (100%)
        foreach (($createdLessonsByCourse[$fsCourse->id] ?? []) as $idx => $lesson) {
            if ($idx < 4) {
                LessonProgress::updateOrCreate(
                    ['user_id' => $student->id, 'course_lesson_id' => $lesson->id],
                    ['is_completed' => true, 'completed_at' => now()->subDays(10 - $idx), 'last_viewed_at' => now()->subDays(2)]
                );
            }
        }
        foreach (($createdLessonsByCourse[$sqlCourse->id] ?? []) as $idx => $lesson) {
            LessonProgress::updateOrCreate(
                ['user_id' => $student->id, 'course_lesson_id' => $lesson->id],
                ['is_completed' => true, 'completed_at' => now()->subWeeks(4), 'last_viewed_at' => now()->subWeeks(4)]
            );
        }

        $progressService = app(LmsProgressService::class);
        foreach ([$fsCourse, $dsCourse, $sqlCourse, $javaCloudCourse] as $seededCourse) {
            $progressService->syncCourseTotalLessons($seededCourse);
        }

        // ── 7. Certificates ───────────────────────────────────────────────────
        $sqlTemplate = CertificateTemplate::resolveForCourse($sqlCourse);
        Certificate::updateOrCreate(
            ['certificate_code' => 'C2W-SQL-2026-8841'],
            [
                'user_id' => $student->id,
                'course_id' => $sqlCourse->id,
                'certificate_template_id' => $sqlTemplate?->id,
                'title' => 'SQL & Backend Foundations — Verified Completion',
                'issued_at' => now()->subWeeks(4),
            ]
        );

        // ── 8. Blog Categories & Posts ─────────────────────────────────────────
        $blogCategorySeeds = [
            ['name' => 'Learning Strategy', 'slug' => 'learning-strategy', 'description' => 'Project-based learning workflows and engineering study methods.'],
            ['name' => 'Career Guide', 'slug' => 'career-guide', 'description' => 'Tech career tracks, market hiring trends, and transition guides.'],
            ['name' => 'SQL & Databases', 'slug' => 'sql-databases', 'description' => 'Query performance, schema modeling, indexing, and analytics SQL.'],
            ['name' => 'Career Support', 'slug' => 'career-support', 'description' => 'Resumes, portfolio engineering, mock interviews, and job search prep.'],
            ['name' => 'Backend Architecture', 'slug' => 'backend-architecture', 'description' => 'APIs, distributed caching, queues, scalability, and system design.'],
            ['name' => 'Frontend Engineering', 'slug' => 'frontend-engineering', 'description' => 'React architecture, accessibility, performance, and state patterns.'],
        ];

        $blogCategoryMap = [];
        foreach ($blogCategorySeeds as $catSeed) {
            $catRecord = BlogCategory::updateOrCreate(
                ['slug' => $catSeed['slug']],
                [
                    'name' => $catSeed['name'],
                    'description' => $catSeed['description'],
                    'is_active' => true,
                ]
            );
            $blogCategoryMap[$catSeed['name']] = $catRecord->id;
        }

        $posts = [
            [
                'title' => 'Why Building Production Projects Beats Watching 100 Hours of Tutorials',
                'slug' => 'production-projects-beat-tutorials',
                'category' => 'Learning Strategy',
                'tags' => 'Projects, Git, Code Review, Full Stack',
                'is_featured' => true,
                'excerpt' => 'Tutorial hell happens when you only copy working code. Learn how debugging real PRs and shipping full-stack projects accelerates job readiness.',
                'content' => "Many aspiring developers spend months completing video playlists only to freeze when facing an empty repository.\n\nAt CODE2WORK, every concept is immediately anchored to a real problem statement: designing schemas, writing automated validation, handling edge cases, and receiving senior engineer pull-request reviews.\n\nWhen you sit in a technical interview, hiring managers rarely ask what videos you watched—they ask about trade-offs you made in production code. Shipping 4–6 complete systems gives you authentic engineering stories that stand out immediately.",
                'author_name' => 'Rohan Kulkarni',
                'author_role' => 'Principal Full Stack Architect',
                'cover_image' => 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80',
                'read_time' => 6,
                'status' => 'published',
                'published_at' => now()->subDays(3),
                'meta_title' => 'Why Production Projects Beat Tutorials | CODE2WORK Blog',
                'meta_description' => 'Escape tutorial hell by building production full-stack and data science projects with senior code reviews.',
            ],
            [
                'title' => 'Full Stack vs Data Science in 2026: How to Choose Your Track',
                'slug' => 'full-stack-vs-data-science-2026',
                'category' => 'Career Guide',
                'tags' => 'Career Tracks, Full Stack, Data Science, 2026',
                'is_featured' => false,
                'excerpt' => 'Compare daily workflows, core tools, project portfolios, and hiring trends across Full Stack Engineering and Data Science.',
                'content' => "Choosing between Full Stack Development and Data Science comes down to the problems you love solving.\n\nIf you enjoy crafting interactive user experiences, designing REST APIs, and architecting databases with React, Node.js, or Java, Full Stack Engineering gives you broad product ownership.\n\nIf you thrive on uncovering patterns in noisy datasets, writing analytical SQL and Python, and building predictive machine learning models, Data Science & Applied AI is your ideal launchpad.",
                'author_name' => 'Dr. Maya Lin',
                'author_role' => 'Lead Data Scientist',
                'cover_image' => 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80',
                'read_time' => 7,
                'status' => 'published',
                'published_at' => now()->subDays(8),
                'meta_title' => 'Full Stack vs Data Science Guide | CODE2WORK',
                'meta_description' => 'A practical breakdown of Full Stack Development vs Data Science careers, salaries, and skills.',
            ],
            [
                'title' => '5 SQL Query Patterns Every Backend & Data Engineer Must Know',
                'slug' => 'five-sql-query-patterns-engineers',
                'category' => 'SQL & Databases',
                'tags' => 'SQL, Indexing, Window Functions, CTEs',
                'is_featured' => false,
                'excerpt' => 'Master CTEs, window functions, conditional aggregation, upsert patterns, and composite index design for fast production queries.',
                'content' => "SQL remains the single highest-leverage skill shared across backend software engineers, analysts, and data scientists.\n\n1. Common Table Expressions (CTEs) for readable multi-step transformations.\n2. Window functions like ROW_NUMBER() and LAG() for cohort retention.\n3. Composite B-tree indexes aligned to your WHERE and ORDER BY clauses.\n4. Conditional aggregation with COUNT(CASE WHEN ...) to eliminate multiple table scans.\n5. Safe parameterized queries to prevent SQL injection while keeping query plans cached.",
                'author_name' => 'Daniel Okafor',
                'author_role' => 'Staff Backend & SQL Engineer',
                'cover_image' => 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1200&q=80',
                'read_time' => 5,
                'status' => 'published',
                'published_at' => now()->subDays(14),
                'meta_title' => '5 Essential SQL Query Patterns | CODE2WORK Blog',
                'meta_description' => 'Practical SQL patterns for cohort analytics, indexing, and production APIs.',
            ],
            [
                'title' => 'How to Engineer a Technical Resume That Passes ATS & Wins Interviews',
                'slug' => 'technical-resume-ats-guide',
                'category' => 'Career Support',
                'tags' => 'Resume, ATS, Interviews, Portfolio',
                'is_featured' => false,
                'excerpt' => 'Practical templates and bullet-point formulas to showcase your live projects, tech stack, and measurable impact.',
                'content' => "Your resume has roughly 8 seconds to communicate clarity, technical ownership, and real-world impact.\n\nAvoid generic bullet lists of technologies. Instead, pair every project with architecture and outcomes: 'Built a role-based React & Laravel sprint tracker with automated SQL indexing, reducing API query latency by 64%.'\n\nInclude live demo links, GitHub repositories with clear READMEs, and highlight code reviews or team Agile sprints from your CODE2WORK cohort.",
                'author_name' => 'Sofia Alvarez',
                'author_role' => 'Engineering Career Coach',
                'cover_image' => 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&q=80',
                'read_time' => 6,
                'status' => 'published',
                'published_at' => now()->subDays(20),
                'meta_title' => 'Technical Resume ATS Guide | CODE2WORK',
                'meta_description' => 'Learn how CODE2WORK alumni structure engineering resumes to get callbacks.',
            ],
            [
                'title' => 'System Design Fundamentals: Scaling From 100 to 100k Users',
                'slug' => 'system-design-fundamentals-scaling',
                'category' => 'Backend Architecture',
                'tags' => 'System Design, Redis, Queues, Scaling',
                'is_featured' => false,
                'excerpt' => 'Learn caching layers, read replicas, async job queues, and rate limiting patterns taught in CODE2WORK mock interviews.',
                'content' => "Every growing product hits bottlenecks when every request touches the primary database synchronously.\n\nStart with indexed queries and query-plan profiling. Next, introduce Redis caching for hot read paths, background queues for emails and webhooks, and horizontal stateless API nodes behind a load balancer.",
                'author_name' => 'Priya Nair',
                'author_role' => 'Staff Cloud Architect',
                'cover_image' => 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&q=80',
                'read_time' => 8,
                'status' => 'published',
                'published_at' => now()->subDays(25),
                'meta_title' => 'System Design Fundamentals | CODE2WORK Blog',
                'meta_description' => 'Understand caching, queues, indexing, and scaling patterns for engineering interviews.',
            ],
            [
                'title' => 'React State Architecture Without Prop Drilling',
                'slug' => 'react-state-architecture-clean-components',
                'category' => 'Frontend Engineering',
                'tags' => 'React, Hooks, State Management, Frontend',
                'is_featured' => false,
                'excerpt' => 'Practical heuristics for choosing local state, lifted state, server state, and reusable custom hooks in React apps.',
                'content' => "Over-engineering global state too early slows teams down just as much as prop-drilling 6 components deep.\n\nKeep form state local, colocate derived values instead of mirroring them in useEffect, and extract domain workflows into clean custom hooks.",
                'author_name' => 'Rohan Kulkarni',
                'author_role' => 'Principal Full Stack Architect',
                'cover_image' => 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80',
                'read_time' => 5,
                'status' => 'published',
                'published_at' => now()->subDays(31),
                'meta_title' => 'React State Architecture | CODE2WORK Blog',
                'meta_description' => 'Write maintainable React components with clean hook and state boundaries.',
            ],
        ];

        foreach ($posts as $post) {
            $post['blog_category_id'] = $blogCategoryMap[$post['category']] ?? null;
            BlogPost::updateOrCreate(['slug' => $post['slug']], $post);
        }

        // ── 9. Tech Workshops & Demo Days (Replacing Old Lumira Events) ──────
        // Remove legacy Lumira event rows if re-seeding an existing database
        Event::whereIn('slug', [
            'aura-digital-art-sound-gala',
            'summit-2026-tech-innovation-forum',
            'luminescent-summer-sessions',
            'ethereal-luxury-wedding-experience',
            'neon-horizon-electronic-music-festival',
            'heritage-gala-awards-night',
            'visionary-brand-lab-product-launch',
            'elysian-rooftop-networking-mixer',
            'aqua-charity-gala-ocean-conservation',
            'kinetic-dance-visual-art',
            'code2work-spring-demo-day-hiring-showcase',
        ])->delete();

        $workshops = [
            [
                'title' => 'Live Workshop: Build & Deploy a Full Stack React + API App',
                'slug' => 'live-workshop-full-stack-react-api',
                'event_type' => 'workshop',
                'mode' => 'hybrid',
                'description' => "Join CODE2WORK Principal Architect Rohan Kulkarni for a 2-hour hands-on build session.\n\nWe will scaffold a modern React frontend, design a secure REST API with validation, and deploy it live—plus open Q&A on the Full Stack Development cohort.",
                'event_date' => now()->addDays(12)->toDateString(),
                'event_time' => '7:00 PM – 9:00 PM IST',
                'location' => 'Hybrid Studio & Live Zoom Stream',
                'price' => 0,
                'capacity' => 150,
                'speaker_name' => 'Rohan Kulkarni',
                'speaker_role' => 'Staff Full Stack Architect',
                'status' => 'published',
                'is_featured' => true,
                'registration_enabled' => true,
                'image_path' => 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80',
                'custom_fields' => [
                    ['label' => 'Format', 'value' => 'Live Interactive Lab'],
                    ['label' => 'Prerequisites', 'value' => 'Basic HTML, CSS & JS'],
                    ['label' => 'Track', 'value' => 'Full Stack Development'],
                ],
                'meta_title' => 'Full Stack React + API Live Workshop | CODE2WORK',
                'meta_description' => 'Free hands-on workshop building and deploying a React and REST API app with CODE2WORK.',
            ],
            [
                'title' => 'Applied Data Science Lab: Predictive Churn Modeling with Python',
                'slug' => 'data-science-lab-predictive-churn-python',
                'event_type' => 'workshop',
                'mode' => 'online',
                'description' => "Experience how CODE2WORK Data Science cohorts tackle messy enterprise datasets.\n\nDr. Maya Lin walks through exploratory analysis in Pandas, feature engineering, model evaluation, and serving predictions via FastAPI.",
                'event_date' => now()->addDays(21)->toDateString(),
                'event_time' => '6:30 PM – 8:30 PM IST',
                'location' => 'Online Interactive Lab (Zoom)',
                'price' => 0,
                'capacity' => 200,
                'speaker_name' => 'Dr. Maya Lin',
                'speaker_role' => 'Lead Data Science Mentor',
                'status' => 'published',
                'is_featured' => false,
                'registration_enabled' => true,
                'image_path' => 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80',
                'custom_fields' => [
                    ['label' => 'Format', 'value' => 'Hands-On Python Notebook'],
                    ['label' => 'Deliverable', 'value' => 'Colab Notebook + FastAPI Repo'],
                    ['label' => 'Track', 'value' => 'Data Science'],
                ],
                'meta_title' => 'Data Science Churn Modeling Lab | CODE2WORK',
                'meta_description' => 'Learn Python ML workflows live with CODE2WORK Data Science faculty.',
            ],
            [
                'title' => '{site_name} Spring Cohort Demo Day & Hiring Showcase',
                'slug' => 'spring-cohort-demo-day-hiring-showcase',
                'event_type' => 'demo_day',
                'mode' => 'hybrid',
                'description' => "Watch graduating Full Stack and Data Science squads present their production capstones to engineering managers and technical recruiters from our 180+ hiring partners.",
                'event_date' => now()->addDays(35)->toDateString(),
                'event_time' => '5:00 PM – 7:30 PM IST',
                'location' => 'San Francisco Hub & Global Livestream',
                'price' => 0,
                'capacity' => 300,
                'speaker_name' => 'Sofia Alvarez & Graduating Squads',
                'speaker_role' => 'Engineering Hiring Showcase',
                'status' => 'published',
                'is_featured' => true,
                'registration_enabled' => true,
                'image_path' => 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200&q=80',
                'custom_fields' => [
                    ['label' => 'Audience', 'value' => 'Prospective Students & Recruiters'],
                    ['label' => 'Projects Featured', 'value' => '8 Live Production Capstones'],
                    ['label' => 'Track', 'value' => 'Career Support'],
                ],
                'meta_title' => 'CODE2WORK Cohort Demo Day | Hiring Showcase',
                'meta_description' => 'See live student capstone demos and meet CODE2WORK hiring partners.',
            ],
            [
                'title' => 'Career Clinic: Live ATS Resume & GitHub Portfolio Teardown',
                'slug' => 'career-clinic-resume-github-teardown',
                'event_type' => 'career_clinic',
                'mode' => 'online',
                'description' => "Bring your GitHub profile and developer resume for live critiques from CODE2WORK Career Coaches and engineering hiring managers.",
                'event_date' => now()->addDays(42)->toDateString(),
                'event_time' => '7:30 PM – 9:00 PM IST',
                'location' => 'Online Career Studio',
                'price' => 0,
                'capacity' => 120,
                'speaker_name' => 'Sofia Alvarez',
                'speaker_role' => 'Director of Technical Career Prep',
                'status' => 'published',
                'is_featured' => false,
                'registration_enabled' => true,
                'image_path' => 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&q=80',
                'custom_fields' => [
                    ['label' => 'Format', 'value' => 'Interactive Resume Review'],
                    ['label' => 'Bonus', 'value' => 'ATS Resume Template + Checklist'],
                    ['label' => 'Track', 'value' => 'Career Support'],
                ],
                'meta_title' => 'Career Clinic: Resume & GitHub Teardown | CODE2WORK',
                'meta_description' => 'Free live ATS resume and GitHub portfolio critique with CODE2WORK career mentors.',
            ],
        ];

        foreach ($workshops as $w) {
            Event::updateOrCreate(['slug' => $w['slug']], $w);
        }

        // ── 9. Sample Course Payments (Verified + Pending Offline Demo) ────────
        $adminVerifier = User::where('is_admin', true)->first();
        $fsEnrollment = Enrollment::where('user_id', $student->id)
            ->where('course_id', $fsCourse->id)
            ->first();
        $sqlEnrollment = Enrollment::where('user_id', $student->id)
            ->where('course_id', $sqlCourse->id)
            ->first();

        Payment::updateOrCreate(
            ['receipt_number' => 'C2W-PAY-2026-1001'],
            [
                'user_id' => $student->id,
                'course_id' => $fsCourse->id,
                'enrollment_id' => $fsEnrollment?->id,
                'gateway' => 'razorpay',
                'payment_method_label' => 'Razorpay Online Checkout',
                'amount' => 24999.00,
                'currency' => 'INR',
                'status' => 'paid',
                'gateway_order_id' => 'order_C2WDemoFS1001',
                'gateway_payment_id' => 'pay_C2WDemoFS1001',
                'paid_at' => now()->subWeeks(10),
                'verified_by' => $adminVerifier?->id,
                'verified_at' => now()->subWeeks(10),
                'admin_notes' => 'Online Razorpay cohort tuition verification completed.',
            ]
        );

        Payment::updateOrCreate(
            ['receipt_number' => 'C2W-PAY-2026-1002'],
            [
                'user_id' => $student->id,
                'course_id' => $sqlCourse->id,
                'enrollment_id' => $sqlEnrollment?->id,
                'gateway' => 'offline',
                'payment_method_label' => 'Bank Transfer (NEFT)',
                'amount' => 9999.00,
                'currency' => 'INR',
                'status' => 'paid',
                'offline_reference' => 'UTR409281726354',
                'paid_at' => now()->subWeeks(6),
                'verified_by' => $adminVerifier?->id,
                'verified_at' => now()->subWeeks(6),
                'admin_notes' => 'Verified against HDFC cohort ledger.',
            ]
        );

        Payment::updateOrCreate(
            ['receipt_number' => 'C2W-PAY-2026-1003'],
            [
                'user_id' => $student->id,
                'course_id' => $dsCourse->id,
                'enrollment_id' => null,
                'gateway' => 'offline',
                'payment_method_label' => 'UPI Transfer',
                'amount' => 29999.00,
                'currency' => 'INR',
                'status' => 'pending_verification',
                'offline_reference' => 'UPI618293045112',
                'offline_notes' => 'Awaiting admin bank statement confirmation for Applied AI Cohort.',
            ]
        );
    }
}
