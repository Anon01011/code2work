<?php

namespace Database\Seeders;

use App\Models\Page;
use Illuminate\Database\Seeder;

class Code2WorkPagesSeeder extends Seeder
{
    public function run(): void
    {
        $heroBannerStyle = [
            'bg_color' => '#ffffff',
            'bg_image' => 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1600&q=80',
            'bg_image_opacity' => 28,
            'bg_overlay_color' => '#ffffff',
            'bg_overlay_opacity' => 84,
            'bg_overlay_blend' => 'normal',
            'text_color' => '#0f172a',
            'padding_top' => 104,
            'padding_bottom' => 104,
            'align' => 'center',
            'content_width' => 'boxed',
            'overflow' => 'hidden',
        ];

        $lightSectionStyle = [
            'bg_color' => 'transparent',
            'text_color' => 'inherit',
            'padding_top' => 80,
            'padding_bottom' => 80,
            'content_width' => 'boxed',
            'overflow' => 'hidden',
        ];

        $compactSectionStyle = [
            'bg_color' => 'transparent',
            'text_color' => 'inherit',
            'padding_top' => 56,
            'padding_bottom' => 64,
            'content_width' => 'boxed',
            'overflow' => 'hidden',
        ];

        $ctaDarkStyle = [
            'bg_color' => '#0f172a',
            'bg_gradient' => 'var(--hero-surface)',
            'text_color' => '#ffffff',
            'padding_top' => 80,
            'padding_bottom' => 80,
            'align' => 'center',
            'content_width' => 'boxed',
            'overflow' => 'hidden',
        ];

        $hiringPartners = [
            ['name' => 'FinPulse Systems', 'logo' => 'FINPULSE', 'category' => 'Fintech Hiring Partner'],
            ['name' => 'DataForge AI', 'logo' => 'DATAFORGE', 'category' => 'Applied ML Partner'],
            ['name' => 'NovaCommerce', 'logo' => 'NOVACOMMERCE', 'category' => 'Full Stack Hiring Partner'],
            ['name' => 'CloudScale Dev', 'logo' => 'CLOUDSCALE', 'category' => 'Cloud Infrastructure Partner'],
        ];

        $pages = [
            // ── 1. HOME PAGE (LMS-First Showcase via Page Builder Widgets) ────
            [
                'slug' => 'home',
                'title' => 'Home',
                'meta_title' => '{site_name} | Code With Purpose. Launch Your Tech Career.',
                'meta_description' => '{site_name} is an interactive LMS and career-focused coding academy offering Full Stack Development, Data Science, structured lesson tracking, mentor code reviews, and verified certificates.',
                'meta_keywords' => '{site_name}, LMS coding academy, full stack development, data science, interactive lesson player, verified tech certificates',
                'blocks' => [
                    [
                        'id' => 'home-lms-hero',
                        'type' => 'lms_hero_portal',
                        'data' => [
                            'badge' => '{site_name} LMS • COHORT 2026',
                            'title' => 'From First Lesson to Hired Engineer Inside One LMS',
                            'subtitle' => 'Master Full Stack Development and Data Science with structured cohort lessons, downloadable labs, senior mentor code reviews, and verifiable completion certificates.',
                            'bullets' => [
                                'Interactive Lesson Player with real-time progress synchronization',
                                'Downloadable coding labs, graded assignments & 1-on-1 mentor feedback',
                                'Printable, verification-coded certificates earned at 100% completion',
                            ],
                            'primary_cta_text' => 'Explore LMS Programs',
                            'primary_cta_action' => 'link',
                            'primary_cta_url' => '/programs',
                            'secondary_cta_text' => 'Student Portal Login',
                            'secondary_cta_url' => '/login',
                            'preview_course_slug' => 'full-stack-development',
                            'preview_cta_text' => 'Enroll / Get Syllabus',
                            'styles' => [
                                'bg_color' => '#ffffff',
                                'bg_image' => 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1600&q=80',
                                'bg_image_opacity' => 26,
                                'bg_overlay_color' => '#ffffff',
                                'bg_overlay_opacity' => 84,
                                'bg_overlay_blend' => 'normal',
                                'text_color' => '#0f172a',
                                'padding_top' => 0,
                                'padding_bottom' => 0,
                            ],
                        ],
                    ],
                    [
                        'id' => 'home-lms-courses',
                        'type' => 'lms_courses_grid',
                        'data' => [
                            'badge' => 'LIVE LMS CATALOG',
                            'title' => 'Career-Ready Cohort Programs',
                            'subtitle' => 'Filter published LMS tracks, inspect guided lesson counts, and request detailed cohort schedules.',
                            'limit' => 6,
                            'category_filter' => '',
                            'show_filters' => true,
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'home-lms-journey',
                        'type' => 'lms_student_journey',
                        'data' => [
                            'badge' => 'INSIDE THE {site_name} LMS',
                            'title' => 'How Our Structured Learning System Works',
                            'subtitle' => 'Every milestone inside your portal connects theory directly to shipped production code.',
                            'steps' => [
                                [
                                    'step' => '01',
                                    'badge' => 'Onboarding',
                                    'title' => 'Pick Your Track & Enroll',
                                    'summary' => 'Select Full Stack Development, Data Science, or Specialized Cloud Engineering and get onboarded with personalized study milestones.',
                                    'highlights' => 'Advisor track mapping, Structured cohort calendar, Instant Student Portal dashboard',
                                    'cta_text' => 'Request Track Guidance',
                                    'cta_action' => 'enroll_modal',
                                ],
                                [
                                    'step' => '02',
                                    'badge' => 'Guided Learning',
                                    'title' => 'Interactive Lesson Player & Labs',
                                    'summary' => 'Complete modular lessons inside the {site_name} Player, download companion project kits, and track real-time completion percentages.',
                                    'highlights' => 'Sequential lesson navigation, Downloadable starter kits & guides, Topic reference sheets',
                                    'cta_text' => 'Browse Learning Tracks',
                                    'cta_url' => '/learning-resources',
                                ],
                                [
                                    'step' => '03',
                                    'badge' => 'Code Reviews',
                                    'title' => 'Graded Assignments & Senior Mentors',
                                    'summary' => 'Submit production pull requests and data notebooks in your assignments hub for detailed architectural & security feedback.',
                                    'highlights' => 'Rubric-based grading, Live mentor office hours, Security & clean-code audits',
                                    'cta_text' => 'Meet Faculty Mentors',
                                    'cta_url' => '/learning-experience/mentors',
                                ],
                                [
                                    'step' => '04',
                                    'badge' => 'Credentials & Offers',
                                    'title' => 'Capstone Defense & Verified Certificate',
                                    'summary' => 'Reach 100% completion to unlock a verification-coded certificate alongside ATS resume coaching and hiring partner intros.',
                                    'highlights' => 'Unique verification code & print layout, Mock system-design interviews, 180+ hiring partner referrals',
                                    'cta_text' => 'Open Student Portal',
                                    'cta_url' => '/login',
                                ],
                            ],
                            'styles' => [...$lightSectionStyle, 'align' => 'center'],
                        ],
                    ],
                    [
                        'id' => 'home-learning-tracks',
                        'type' => 'lms_learning_tracks',
                        'data' => [
                            'title' => 'Core Technical Study Hubs & Reference Labs',
                            'subtitle' => 'Jump straight into curated cheat sheets, syntax guides, and hands-on coding exercises across six stacks.',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                    [
                        'id' => 'home-mentors',
                        'type' => 'mentor_team_grid',
                        'data' => [
                            'title' => 'Learn Directly With Senior Industry Faculty',
                            'subtitle' => 'Active LMS instructors and engineering leads guiding your weekly sprints, code reviews, and technical interviews.',
                            'mentors' => [],
                            'styles' => [...$lightSectionStyle, 'align' => 'center'],
                        ],
                    ],
                    [
                        'id' => 'home-scholarships',
                        'type' => 'scholarship_plans',
                        'data' => [
                            'title' => 'Transparent Tuition & Scholarship Options',
                            'subtitle' => 'Flexible monthly installment plans and up to 40% merit-based scholarship coverage.',
                            'styles' => [...$compactSectionStyle, 'align' => 'center'],
                        ],
                    ],
                    [
                        'id' => 'home-blog-feed',
                        'type' => 'blog_posts_feed',
                        'data' => [
                            'title' => 'Engineering & Career Insights',
                            'subtitle' => 'Articles from {site_name} mentors on Full Stack architecture, SQL tuning, Data Science, and landing interviews.',
                            'limit' => 3,
                            'category_filter' => '',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'home-testimonials',
                        'type' => 'testimonials',
                        'data' => [
                            'title' => 'Graduate Outcomes & Stories',
                            'testimonials' => [
                                ['quote' => 'Switching from operations to a Full Stack Engineer seemed impossible until {site_name}. My mentor code reviews and capstone repo got me three interviews in two weeks.', 'author' => 'Aarav Mehta', 'position' => 'Software Engineer @ FinPulse Labs'],
                                ['quote' => 'The Data Science track forced us to clean messy real-world datasets and deploy FastAPI models—not just run toy notebooks. I landed a Data Analyst role before graduation.', 'author' => 'Elena Rostova', 'position' => 'Data Scientist @ DataForge AI'],
                                ['quote' => 'The structured lesson player, graded assignments, and mock interviews kept me accountable every week until I signed my offer.', 'author' => 'Marcus Chen', 'position' => 'Frontend Developer @ NovaCommerce'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'home-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Frequently Asked Questions',
                            'subtitle' => 'Everything you need to know about enrolling in the {site_name} LMS and joining the next cohort.',
                            'items' => [
                                ['question' => 'Do I need prior coding experience to enroll?', 'answer' => 'No prior degree or professional coding experience is required. Our pre-course prep module gets beginners comfortable with logic, terminal basics, and core syntax before Week 1.'],
                                ['question' => 'How does the {site_name} Student LMS work?', 'answer' => 'You access structured course lessons, downloadable labs, graded assignments, and live progress tracking in one portal, while attending live mentor clinics 3 times a week.'],
                                ['question' => 'Are scholarships and installment plans available?', 'answer' => 'Yes! We offer Merit, Women-in-Tech, and Career-Switcher scholarships covering 20% to 40% of tuition, plus zero-interest monthly payment plans.'],
                                ['question' => 'Do graduates receive verified certificates?', 'answer' => 'Yes. Completing 100% of required course lessons unlocks an official printable Certificate of Completion with a unique verification code.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'home-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'NEXT COHORT ENROLLING NOW',
                            'title' => 'Ready to Build Real Software & Launch Your Career?',
                            'text' => 'Explore Full Stack & Data Science syllabi, speak with an admissions advisor, or sign in to your Student LMS Portal.',
                            'cta_text' => 'Apply / Contact Advisor',
                            'cta_url' => '/contact',
                            'secondary_cta_text' => 'Student Portal Login',
                            'secondary_cta_url' => '/login',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],

            // ── 2. PROGRAMS ──────────────────────────────────────────────────
            [
                'slug' => 'programs',
                'title' => 'Programs',
                'meta_title' => 'Programs | {site_name} — Full Stack & Data Science Bootcamps',
                'meta_description' => 'Explore {site_name} industry-aligned programs in Full Stack Development and Data Science with live projects and career mentorship.',
                'blocks' => [
                    [
                        'id' => 'prog-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'CAREER-READY BOOTCAMPS',
                            'title' => 'Programs Engineered for Modern Tech Roles',
                            'subtitle' => 'Master high-demand engineering and data stacks through structured sprints, code reviews, and production capstones.',
                            'cta_text' => 'Compare Tuition & Scholarships',
                            'cta_url' => '/pricing-scholarships',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'prog-spotlight-all',
                        'type' => 'program_spotlight',
                        'data' => [
                            'badge' => 'PUBLISHED LMS TRACKS',
                            'title' => 'Choose Your Career Specialization',
                            'subtitle' => 'Every track includes weekly mentor reviews, real GitHub workflows, and verified portfolio capstones.',
                            'course_slug' => '',
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'prog-enroll-btn',
                        'type' => 'button',
                        'data' => [
                            'label' => 'Request Course Details & Enroll Now',
                            'action_type' => 'enroll_modal',
                            'icon' => 'GraduationCap',
                            'size' => 'large',
                            'variant' => 'primary',
                            'align' => 'center',
                            'modal_title' => 'Course Details & Enrollment Request',
                            'modal_subtitle' => 'Choose your preferred program below to receive syllabus details and advisor enrollment assistance via email & phone.',
                            'styles' => ['bg_color' => 'transparent', 'padding_top' => 12, 'padding_bottom' => 48],
                        ],
                    ],
                    [
                        'id' => 'prog-mentors',
                        'type' => 'mentor_team_grid',
                        'data' => [
                            'title' => 'Led by Practicing Staff Engineers & Data Scientists',
                            'subtitle' => 'Every {site_name} cohort includes weekly live mentorship, PR code reviews, and technical mock interviews.',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'prog-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Program Admissions & Format FAQs',
                            'subtitle' => 'Compare workload, prerequisites, and certification details across tracks.',
                            'items' => [
                                ['question' => 'Can I switch tracks after Week 2?', 'answer' => 'Yes. During the first two foundational weeks, students can transition between Full Stack Development and Data Science with advisor approval.'],
                                ['question' => 'Do courses include verified completion certificates?', 'answer' => 'Yes. Completing lessons, graded assignments, and your final capstone earns a verifiable {site_name} Credential inside your Student Portal.'],
                                ['question' => 'Are live sessions recorded?', 'answer' => 'Every live cohort workshop, debugging clinic, and code review walkthrough is recorded and linked directly in your Student Portal materials library.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'prog-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'PERSONALIZED SYLLABUS WALKTHROUGH',
                            'title' => 'Unsure Which Program Fits Your Background?',
                            'text' => 'Book a 15-minute career planning call to compare Full Stack Engineering and Data Science outcomes.',
                            'cta_text' => 'Talk to Admissions',
                            'cta_url' => '/contact',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'programs/full-stack-development',
                'title' => 'Full Stack Development',
                'meta_title' => 'Full Stack Development Program | {site_name}',
                'meta_description' => '24-week intensive Full Stack Development program covering HTML/CSS, JavaScript, React, Node.js, Java, SQL, Docker, and live production deployments.',
                'blocks' => [
                    [
                        'id' => 'fs-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => '24-WEEK COHORT TRACK',
                            'title' => 'Full Stack Development Bootcamp',
                            'subtitle' => 'Go from clean JavaScript foundations to building scalable React, Node.js, Java Spring Boot & SQL applications with CI/CD pipelines.',
                            'cta_text' => 'Enroll / Talk to Advisor',
                            'cta_url' => '/contact',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'fs-spotlight',
                        'type' => 'program_spotlight',
                        'data' => [
                            'badge' => 'FULL STACK LMS SYLLABUS',
                            'course_slug' => 'full-stack-development',
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'fs-enroll-btn',
                        'type' => 'button',
                        'data' => [
                            'label' => 'Enroll / Get Full Stack Course Details',
                            'action_type' => 'enroll_modal',
                            'course_slug' => 'full-stack-development',
                            'icon' => 'GraduationCap',
                            'size' => 'large',
                            'variant' => 'primary',
                            'align' => 'center',
                            'modal_title' => 'Full Stack Development — Enrollment Inquiry',
                            'modal_subtitle' => 'Request the 24-week syllabus, fee plans, and cohort start dates. Our admissions team will reply right away.',
                            'styles' => ['bg_color' => 'transparent', 'padding_top' => 12, 'padding_bottom' => 48],
                        ],
                    ],
                    [
                        'id' => 'fs-curriculum',
                        'type' => 'curriculum_modules',
                        'data' => [
                            'title' => '24-Week Full Stack Curriculum Roadmap',
                            'subtitle' => 'Every phase culminates in a production-deployed project reviewed by senior engineers.',
                            'modules' => [
                                ['week' => 'Weeks 1–5', 'title' => 'JavaScript (ES2024), TypeScript & Git Workflows', 'topics' => 'DOM fundamentals, async concurrency, TypeScript type safety, clean pull requests', 'deliverable' => 'Typed Task Automation CLI & UI App'],
                                ['week' => 'Weeks 6–11', 'title' => 'React Architecture, Hooks & Design Systems', 'topics' => 'State architecture, custom hooks, accessible components, API state sync', 'deliverable' => 'PulseBoard Team Workspace Frontend'],
                                ['week' => 'Weeks 12–18', 'title' => 'Backend Engineering with Node.js, Java & SQL', 'topics' => 'REST APIs, Spring Boot 3, relational schema modeling, query indexing, OWASP security', 'deliverable' => 'Secured Multi-Tenant SaaS Backend API'],
                                ['week' => 'Weeks 19–24', 'title' => 'Cloud Deployment, Testing & Hiring Prep', 'topics' => 'Docker containers, GitHub Actions CI/CD, system design & DSA mock rounds', 'deliverable' => 'Live Production Capstone on Demo Day'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'fs-features',
                        'type' => 'features',
                        'data' => [
                            'title' => 'What You Master in Full Stack',
                            'subtitle' => 'Structured around production skills top engineering teams hire for.',
                            'features' => [
                                ['title' => 'Frontend UI Engineering', 'desc' => 'Semantic HTML, Tailwind CSS, JavaScript ES2024, TypeScript, and React 18 architecture.'],
                                ['title' => 'Backend APIs & Auth', 'desc' => 'RESTful services in Node.js / Express and Java Spring Boot with RBAC, JWT & CSRF safety.'],
                                ['title' => 'Relational SQL & Performance', 'desc' => 'PostgreSQL / SQL modeling, joins, window functions, indexing, and Redis caching.'],
                                ['title' => 'Testing, Docker & Cloud', 'desc' => 'Automated feature tests, Docker containerization, GitHub Actions CI/CD & cloud deploys.'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'fs-testimonials',
                        'type' => 'testimonials',
                        'data' => [
                            'title' => 'Full Stack Graduate Reviews',
                            'testimonials' => [
                                ['quote' => 'Building both the React UI and Spring Boot APIs with real mentor PR reviews prepared me for my exact day-to-day job.', 'author' => 'Karan Verma', 'position' => 'Full Stack Engineer @ FinPulse Labs'],
                                ['quote' => 'The security and SQL indexing modules set my portfolio apart in final technical interviews.', 'author' => 'Hannah Cho', 'position' => 'Software Engineer @ CloudScale'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'fs-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'NEXT FULL STACK COHORT',
                            'title' => 'Start Shipping Real Full Stack Software',
                            'text' => 'Reserve your seat or apply for up to 40% Merit Scholarship support.',
                            'cta_text' => 'Apply Now',
                            'cta_url' => '/contact',
                            'secondary_cta_text' => 'Pricing & Scholarships',
                            'secondary_cta_url' => '/pricing-scholarships',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'programs/data-science',
                'title' => 'Data Science',
                'meta_title' => 'Data Science & Applied AI Program | {site_name}',
                'meta_description' => '20-week Data Science & AI bootcamp covering Python, Pandas, analytical SQL, statistics, Scikit-Learn, deep learning, and MLOps.',
                'blocks' => [
                    [
                        'id' => 'ds-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => '20-WEEK COHORT TRACK',
                            'title' => 'Data Science & Applied AI',
                            'subtitle' => 'Turn messy enterprise datasets into actionable forecasts, production machine learning APIs, and executive analytics dashboards.',
                            'cta_text' => 'Apply for Next Cohort',
                            'cta_url' => '/contact',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'ds-spotlight',
                        'type' => 'program_spotlight',
                        'data' => [
                            'badge' => 'DATA SCIENCE LMS SYLLABUS',
                            'course_slug' => 'data-science',
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'ds-enroll-btn',
                        'type' => 'button',
                        'data' => [
                            'label' => 'Enroll / Get Data Science Course Details',
                            'action_type' => 'enroll_modal',
                            'course_slug' => 'data-science',
                            'icon' => 'GraduationCap',
                            'size' => 'large',
                            'variant' => 'primary',
                            'align' => 'center',
                            'modal_title' => 'Data Science & Applied AI — Enrollment Inquiry',
                            'modal_subtitle' => 'Get the 20-week Python & MLOps syllabus and book an advisor enrollment call.',
                            'styles' => ['bg_color' => 'transparent', 'padding_top' => 12, 'padding_bottom' => 48],
                        ],
                    ],
                    [
                        'id' => 'ds-curriculum',
                        'type' => 'curriculum_modules',
                        'data' => [
                            'title' => '20-Week Data Science & MLOps Roadmap',
                            'subtitle' => 'Hands-on mastery of Python analytics, statistical experimentation, and deployed ML endpoints.',
                            'modules' => [
                                ['week' => 'Weeks 1–4', 'title' => 'Python, NumPy & Pandas Data Pipelines', 'topics' => 'Vectorized data cleaning, time-series aggregation, reproducible notebooks', 'deliverable' => 'Automated SaaS Churn ETL Pipeline'],
                                ['week' => 'Weeks 5–8', 'title' => 'Analytical SQL & Statistical Experimentation', 'topics' => 'CTEs, window functions, hypothesis testing, Bayesian & frequentist A/B analysis', 'deliverable' => 'Cohort Retention & Funnel Experiment Report'],
                                ['week' => 'Weeks 9–15', 'title' => 'Machine Learning, XGBoost & LLM RAG Systems', 'topics' => 'Feature engineering, cross-validation, ROC-AUC tuning, embeddings & retrieval', 'deliverable' => 'High-Precision Fraud & Churn Classifier'],
                                ['week' => 'Weeks 16–20', 'title' => 'FastAPI Model Serving & Capstone Demo Day', 'topics' => 'Dockerized inference APIs, drift monitoring, portfolio storytelling', 'deliverable' => 'Deployed Production Inference Service'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'ds-features',
                        'type' => 'features',
                        'data' => [
                            'title' => 'End-to-End Data & ML Stack',
                            'subtitle' => 'Built for aspiring Data Analysts, Data Scientists, and Applied AI Engineers.',
                            'features' => [
                                ['title' => 'Python & Pandas Wrangling', 'desc' => 'Exploratory analysis, automated ETL cleaning scripts, and reproducible workflows.'],
                                ['title' => 'Analytical SQL Warehousing', 'desc' => 'Window functions, CTEs, cohort retention models, and business intelligence metrics.'],
                                ['title' => 'Machine Learning & LLMs', 'desc' => 'Regression, tree ensembles, clustering, RAG evaluation, and scikit-learn pipelines.'],
                                ['title' => 'MLOps Deployment', 'desc' => 'Containerized FastAPI inference services, monitoring dashboards, and stakeholder demos.'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'ds-testimonials',
                        'type' => 'testimonials',
                        'data' => [
                            'title' => 'Data Science Alumni Outcomes',
                            'testimonials' => [
                                ['quote' => 'Deploying our churn predictor as a FastAPI microservice gave hiring managers instant proof I could move models beyond Jupyter notebooks.', 'author' => 'Nadia Mensah', 'position' => 'Applied Data Scientist @ DataForge AI'],
                                ['quote' => 'The cohort retention SQL clinic alone helped me ace two take-home analytics challenges.', 'author' => 'Samir Patel', 'position' => 'Product Data Analyst @ NovaCommerce'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'ds-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'NEXT DATA SCIENCE COHORT',
                            'title' => 'Launch Your Career in Data Science & Applied AI',
                            'text' => 'Compare installment options or explore Python & Data Science prep guides.',
                            'cta_text' => 'Talk to Admissions',
                            'cta_url' => '/contact',
                            'secondary_cta_text' => 'Free Python Resources',
                            'secondary_cta_url' => '/learning-resources/python',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],

            // ── 3. LEARNING EXPERIENCE (OVERVIEW + 4 SUBPAGES) ────────────────
            [
                'slug' => 'learning-experience',
                'title' => 'Learning Experience',
                'meta_title' => 'Learning Experience | {site_name} — Hybrid Coaching & Live Projects',
                'meta_description' => 'Discover how {site_name} blends live mentorship, production software projects, hybrid flexibility, and senior engineer reviews.',
                'blocks' => [
                    [
                        'id' => 'le-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'BEYOND PASSIVE VIDEOS',
                            'title' => 'Learn Engineering the Way Real Teams Ship',
                            'subtitle' => 'Small-cohort mentorship, pull-request reviews, pair programming, and portfolio projects that mirror modern product teams.',
                            'cta_text' => 'See How It Works',
                            'cta_url' => '/learning-experience/how-it-works',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'le-pillars',
                        'type' => 'features',
                        'data' => [
                            'title' => '4 Pillars of the {site_name} Experience',
                            'subtitle' => 'Structured accountability designed so busy learners finish what they start.',
                            'features' => [
                                ['title' => 'How It Works', 'desc' => 'Weekly concept sprints, live debugging labs, graded assignments, and structured milestone unlocks.'],
                                ['title' => 'Live Projects', 'desc' => 'Real GitHub workflows, team Agile standups, CI/CD pipelines, and public production deployments.'],
                                ['title' => 'Hybrid Learning', 'desc' => 'Attend interactive live mentor classes plus flexible 24/7 Student Portal labs around your work or study schedule.'],
                                ['title' => 'Senior Mentors', 'desc' => '1-on-1 code reviews and career coaching with practicing engineers from product tech teams.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'le-courses-live',
                        'type' => 'lms_courses_grid',
                        'data' => [
                            'badge' => 'PORTAL CURRICULUM',
                            'title' => 'Programs Powered by the {site_name} LMS',
                            'subtitle' => 'Track lessons, submit code repositories, and build verified capstones inside your Student Portal.',
                            'limit' => 4,
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'le-journey',
                        'type' => 'lms_student_journey',
                        'data' => [
                            'badge' => 'PORTAL WORKFLOW',
                            'title' => 'Step-by-Step Cohort Learning Journey',
                            'subtitle' => 'How every student moves from orientation through graded code labs to verified completion certificates.',
                            'styles' => $lightSectionStyle,
                            'advanced' => ['animation' => 'fade-in'],
                        ],
                    ],
                    [
                        'id' => 'le-mentors',
                        'type' => 'mentor_team_grid',
                        'data' => [
                            'title' => 'Guided by Engineering Practitioners',
                            'subtitle' => 'Every student works directly with experienced engineers and data specialists.',
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'le-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'EXPERIENCE {site_name} LIVE',
                            'title' => 'See Our Teaching Methodology in Action',
                            'text' => 'Attend a live technical clinic or browse our weekly cadence guide.',
                            'cta_text' => 'See Weekly Schedule',
                            'cta_url' => '/learning-experience/how-it-works',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'learning-experience/how-it-works',
                'title' => 'How It Works',
                'meta_title' => 'How It Works | {site_name} Learning Cadence',
                'meta_description' => 'Inside a typical week at {site_name}: interactive mentor lectures, studio labs, code reviews, and capstone sprints.',
                'blocks' => [
                    [
                        'id' => 'hiw-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'WEEKLY LEARNING CADENCE',
                            'title' => 'How {site_name} Works Week to Week',
                            'subtitle' => 'A repeatable weekly loop engineered to build engineering fluency without burnout.',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'hiw-schedule',
                        'type' => 'event_schedule_timeline',
                        'data' => [
                            'title' => 'Inside a Typical Cohort Week',
                            'subtitle' => 'Balanced rhythm combining live instruction, independent coding labs, and senior mentor reviews.',
                            'items' => [
                                ['time' => 'Mon & Wed', 'title' => 'Live Architecture & Concept Workshops', 'speaker' => 'Lead Faculty', 'location' => 'Interactive Cohort Room', 'tag' => 'Live Class'],
                                ['time' => 'Tue & Thu', 'title' => 'Guided Portal Labs & Pair Programming', 'speaker' => 'Cohort Peers & TAs', 'location' => 'Student Portal Workspace', 'tag' => 'Hands-On'],
                                ['time' => 'Friday', 'title' => 'Assignment Submission & PR Code Review', 'speaker' => 'Industry Mentors', 'location' => 'GitHub + LMS Portal', 'tag' => 'Code Review'],
                                ['time' => 'Saturday', 'title' => 'Project Sprint Showcase & Hiring Clinic', 'speaker' => 'Career Coaches', 'location' => 'Live Demo Room', 'tag' => 'Career Prep'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'hiw-portal-tools',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Built Inside Your Student Portal',
                            'subtitle' => 'Once enrolled in a course, every study resource and submission stays organized in one dashboard.',
                            'features' => [
                                ['title' => 'Course-Scoped Materials', 'desc' => 'Guides, cheat sheets, and lab instructions tailored strictly to your enrolled tracks.'],
                                ['title' => 'Graded Code Submissions', 'desc' => 'Submit GitHub links with notes and receive rubric scores plus written mentor feedback.'],
                                ['title' => 'Milestone & Progress Tracking', 'desc' => 'Track lesson mastery percentages, project status, and verified completion certificates.'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'hiw-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Weekly Cadence Questions',
                            'items' => [
                                ['question' => 'How many hours per week should I budget?', 'answer' => 'Part-time hybrid learners spend 12–15 hours per week; intensive tracks run 25+ hours with daily standups.'],
                                ['question' => 'What happens if I get stuck on an assignment?', 'answer' => 'Post in your cohort debugging channel or book an office-hour slot with a teaching mentor within 24 hours.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'hiw-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'TEST DRIVE THE METHOD',
                            'title' => 'Attend a Free Live Workshop This Week',
                            'text' => 'Experience our teaching cadence firsthand before choosing your cohort start date.',
                            'cta_text' => 'See Upcoming Workshops',
                            'cta_url' => '/events',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'learning-experience/live-projects',
                'title' => 'Live Projects',
                'meta_title' => 'Live Production Projects | {site_name}',
                'meta_description' => 'Build real SaaS platforms, REST APIs, and deployed ML apps reviewed line-by-line by {site_name} mentors.',
                'blocks' => [
                    [
                        'id' => 'lp-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'REAL CODEBASES • REAL DEMOS',
                            'title' => 'Ship Live Production Projects',
                            'subtitle' => 'Graduate with 4–6 deployed, tested, and documented engineering projects that interviewers can click and inspect.',
                            'cta_text' => 'View Programs',
                            'cta_url' => '/programs',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'lp-grid',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Featured Capstone Builds',
                            'features' => [
                                ['title' => 'Multi-Tenant SaaS Workspace', 'desc' => 'Built with React, TypeScript, REST APIs, role permissions, automated tests, and SQL audit logs.'],
                                ['title' => 'Real-Time Analytics & Churn Predictor', 'desc' => 'Python ETL + PostgreSQL data mart + Scikit-Learn inference API with live interactive visualizers.'],
                                ['title' => 'High-Throughput Order & Webhook Engine', 'desc' => 'Idempotent webhook consumers, background queues, Redis rate limiting, and Docker CI/CD.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lp-steps',
                        'type' => 'curriculum_modules',
                        'data' => [
                            'title' => 'From Ticket Spec to Deployed Production URL',
                            'modules' => [
                                ['week' => 'Phase 1', 'title' => 'Architecture & Database Schema Design', 'topics' => 'Entity relationships, API contract specification, security boundaries', 'deliverable' => 'Approved Technical RFC'],
                                ['week' => 'Phase 2', 'title' => 'Agile Sprints & Pull Request Reviews', 'topics' => 'Feature branches, unit & integration tests, mentor PR critiques', 'deliverable' => 'Merged Clean Codebase'],
                                ['week' => 'Phase 3', 'title' => 'Demo Day & Portfolio Documentation', 'topics' => 'Production hosting, README benchmarks, live stakeholder pitch', 'deliverable' => 'Public Portfolio Project'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lp-testimonials',
                        'type' => 'testimonials',
                        'data' => [
                            'title' => 'Why Employers Value Live Capstones',
                            'testimonials' => [
                                ['quote' => 'Interviewers spent 25 minutes walking through my PulseBoard multi-tenant repo instead of quizzing trivia.', 'author' => 'Trevor Blake', 'position' => 'Software Engineer @ BrightPath'],
                                ['quote' => 'Code coverage reports and deployment URLs proved I could ship independently.', 'author' => 'Meera Nair', 'position' => 'Backend Engineer @ CloudScale'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lp-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'DEMO DAY ACCESS',
                            'title' => 'Watch Graduating Cohorts Present Live',
                            'text' => 'RSVP to our next free Demo Day workshop to see live student capstones.',
                            'cta_text' => 'Browse Workshops & Demo Days',
                            'cta_url' => '/events',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'learning-experience/hybrid-learning',
                'title' => 'Hybrid Learning',
                'meta_title' => 'Hybrid Learning Model | {site_name}',
                'meta_description' => 'Combine live cohort workshops, optional studio hubs, and 24/7 online LMS labs with {site_name} Hybrid Learning.',
                'blocks' => [
                    [
                        'id' => 'hl-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'FLEXIBLE BY DESIGN',
                            'title' => 'Hybrid Learning Built for Real Schedules',
                            'subtitle' => 'Get the accountability of live cohort classes paired with asynchronous portal labs, recorded recaps, and in-person sprint days.',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'hl-features',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Best of Live & Asynchronous Coaching',
                            'features' => [
                                ['title' => 'Evening & Weekend Cohorts', 'desc' => 'Keep your day job or university classes while advancing steadily toward engineering readiness.'],
                                ['title' => 'Interactive {site_name} Student Portal', 'desc' => 'Track assignments, learning materials, project milestones, and progress analytics 24/7.'],
                                ['title' => 'In-Person & Virtual Sprint Hubs', 'desc' => 'Join weekend hackathon studios in person or pair program globally with Slack & Zoom rooms.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'hl-stats',
                        'type' => 'section_container',
                        'data' => [
                            'columns' => 3,
                            'gap' => '1.5rem',
                            'styles' => ['bg_color' => '#0f172a', 'bg_gradient' => 'var(--hero-surface)', 'text_color' => '#ffffff', 'padding_top' => 56, 'padding_bottom' => 56],
                            'col1_blocks' => [['id' => 'hl-s1', 'type' => 'counter', 'data' => ['title' => 'Live Sessions Weekly', 'end_number' => '6', 'suffix' => ' hrs', 'description' => 'interactive classes & office hours', 'styles' => ['bg_color' => 'transparent', 'align' => 'center']]]],
                            'col2_blocks' => [['id' => 'hl-s2', 'type' => 'counter', 'data' => ['title' => 'Cohort Completion', 'end_number' => '91', 'suffix' => '%', 'description' => 'supported by hybrid accountability', 'styles' => ['bg_color' => 'transparent', 'align' => 'center']]]],
                            'col3_blocks' => [['id' => 'hl-s3', 'type' => 'counter', 'data' => ['title' => 'Portal Uptime & Access', 'end_number' => '24', 'suffix' => '/7', 'description' => 'recordings, materials & labs anytime', 'styles' => ['bg_color' => 'transparent', 'align' => 'center']]]],
                        ],
                    ],
                    [
                        'id' => 'hl-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Hybrid Learning FAQs',
                            'items' => [
                                ['question' => 'Can I attend 100% remotely?', 'answer' => 'Yes. All live instruction, pair programming rooms, and capstone demos support full remote participation across time zones.'],
                                ['question' => 'Are weekend sprint hubs mandatory?', 'answer' => 'No—weekend studio meetups are optional bonuses for learners near partner campus hubs.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'hl-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'EXPERIENCE HYBRID COACHING',
                            'title' => 'Join a Live Track That Fits Your Week',
                            'text' => 'Explore Full Stack and Data Science cohort schedules with Admissions.',
                            'cta_text' => 'Compare Programs',
                            'cta_url' => '/programs',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'learning-experience/mentors',
                'title' => 'Mentors',
                'meta_title' => 'Engineering & Data Mentors | {site_name}',
                'meta_description' => 'Meet {site_name} instructors and mentors—senior software architects, staff backend engineers, and data scientists.',
                'blocks' => [
                    [
                        'id' => 'mentors-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'SENIOR INDUSTRY FACULTY',
                            'title' => 'Learn Directly From Practicing Engineers',
                            'subtitle' => 'Our mentors review every project PR, unblock complex bugs live, and coach you through hiring loops.',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'mentors-grid',
                        'type' => 'mentor_team_grid',
                        'data' => [
                            'title' => '{site_name} Lead Mentors & Career Coaches',
                            'subtitle' => 'Practitioners from top engineering and applied AI teams dedicated to your growth.',
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'mentors-support',
                        'type' => 'features',
                        'data' => [
                            'title' => 'How Mentors Accelerate Your Progress',
                            'features' => [
                                ['title' => 'Line-by-Line PR Feedback', 'desc' => 'Mentors review variable naming, SQL performance, validation rules, and clean tests.'],
                                ['title' => 'Live Architecture Unblocking', 'desc' => 'Debug real production stack traces together rather than spinning your wheels alone.'],
                                ['title' => 'Mock Engineering Loops', 'desc' => 'Practice algorithmic coding and system design with real hiring rubrics.'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'mentors-testimonials',
                        'type' => 'testimonials',
                        'data' => [
                            'title' => 'What Students Say About {site_name} Mentors',
                            'testimonials' => [
                                ['quote' => 'Rohan reviewed my authentication PR and taught me patterns I used in my very first senior-level engineering interview.', 'author' => 'Daniel Park', 'position' => 'Full Stack Developer'],
                                ['quote' => 'Dr. Lin pushed us to benchmark ROC-AUC and check leakage—real engineering rigor.', 'author' => 'Priya Nair', 'position' => 'Data Scientist'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'mentors-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => '1-ON-1 MENTOR REVIEWS',
                            'title' => 'Get Line-by-Line Feedback From Senior Engineers',
                            'text' => 'Ask Admissions how mentor pairing works inside your target track.',
                            'cta_text' => 'Meet an Advisor',
                            'cta_url' => '/contact',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],

            // ── 4. CAREER SUPPORT (OVERVIEW + 3 SUBPAGES) ────────────────────
            [
                'slug' => 'career-support',
                'title' => 'Career Support',
                'meta_title' => 'Career Support & Job Placement | {site_name}',
                'meta_description' => 'Dedicated career preparation, ATS resume engineering, technical mock interviews, and verified alumni placement outcomes.',
                'blocks' => [
                    [
                        'id' => 'cs-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'DEDICATED OUTCOMES TEAM',
                            'title' => 'Career Support Until You Sign the Offer',
                            'subtitle' => 'Technical proficiency is half the journey—we partner with you on resumes, interview readiness, and employer referrals.',
                            'cta_text' => 'Explore Career Preparation',
                            'cta_url' => '/career-support/career-preparation',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'cs-services',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Complete Career Accelerator Included',
                            'features' => [
                                ['title' => 'Career Preparation', 'desc' => 'Weekly algorithmic DSA drills, live coding whiteboards, and architecture system-design rounds.'],
                                ['title' => 'Resume & GitHub Engineering', 'desc' => 'Metric-driven technical resumes calibrated for engineering recruiters and ATS filters.'],
                                ['title' => 'Employer Network & Demo Days', 'desc' => 'Direct introductions and capstone showcases with 180+ hiring partner teams.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'cs-partners',
                        'type' => 'brand_partners',
                        'data' => [
                            'title' => 'Active {site_name} Hiring Partners',
                            'subtitle' => 'Engineering organizations recruiting directly from our graduating cohorts.',
                            'layout' => 'grid',
                            'partners' => $hiringPartners,
                            'styles' => array_merge($compactSectionStyle, ['hover_effect' => 'lift']),
                        ],
                    ],
                    [
                        'id' => 'cs-stories',
                        'type' => 'testimonials',
                        'data' => [
                            'title' => 'Alumni Career Outcomes',
                            'testimonials' => [
                                ['quote' => 'Direct hiring partner intros skipped weeks of resume black holes and led straight to technical interviews.', 'author' => 'Lucas Silva', 'position' => 'Software Engineer @ FinPulse Labs'],
                                ['quote' => 'Negotiation coaching added $14K to my initial full-time offer package.', 'author' => 'Aisha Khan', 'position' => 'Data Engineer @ DataForge AI'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'cs-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'CAREER ACCELERATOR',
                            'title' => 'Every Track Includes Lifetime Alumni Career Access',
                            'text' => 'Explore interview prep, resume coaching, or speak with an Admissions advisor.',
                            'cta_text' => 'Explore Resume Coaching',
                            'cta_url' => '/career-support/resume-building',
                            'secondary_cta_text' => 'Success Stories',
                            'secondary_cta_url' => '/career-support/student-success-stories',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'career-support/career-preparation',
                'title' => 'Career Preparation',
                'meta_title' => 'Technical Interview & Career Preparation | {site_name}',
                'meta_description' => 'Master behavioral storytelling, coding challenges, and system design interviews with 1-on-1 {site_name} mock panels.',
                'blocks' => [
                    [
                        'id' => 'cp-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'INTERVIEW MASTERY',
                            'title' => 'Crack Technical & System Design Loops',
                            'subtitle' => 'Structured mock interviews with actionable rubrics across data structures, live debugging, and architecture.',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'cp-features',
                        'type' => 'features',
                        'data' => [
                            'title' => 'How We Prepare You for Every Interview Stage',
                            'features' => [
                                ['title' => 'Data Structures & Live Coding', 'desc' => 'Timed LeetCode-style problem breakdowns focusing on patterns, clean trade-offs, and clear verbalization.'],
                                ['title' => 'System Design & API Architecture', 'desc' => 'Whiteboard distributed caching, SQL indexing, rate limiting, and scale trade-offs.'],
                                ['title' => 'Salary & Offer Negotiation Coaching', 'desc' => '1-on-1 comp benchmarking and counter-offer framing once offers arrive.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'cp-roadmap',
                        'type' => 'curriculum_modules',
                        'data' => [
                            'title' => '6-Week Technical Interview Sprint',
                            'subtitle' => 'Structured preparation running alongside your capstone project.',
                            'modules' => [
                                ['week' => 'Weeks 1–2', 'title' => 'Core Algorithmic Patterns', 'topics' => 'Arrays, sliding windows, hash maps, trees, graphs, and Big-O reasoning', 'deliverable' => '30 Timed Mock Drills'],
                                ['week' => 'Weeks 3–4', 'title' => 'System Design & SQL Rounds', 'topics' => 'Load balancing, caching strategies, relational indexing, observability', 'deliverable' => 'Whiteboard System Walkthrough'],
                                ['week' => 'Weeks 5–6', 'title' => 'Full Panel Simulation & Offers', 'topics' => 'Behavioral STAR framing, live debugging, and comp negotiation', 'deliverable' => 'Hiring Partner Interview Readiness Sign-off'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'cp-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Interview Preparation FAQs',
                            'items' => [
                                ['question' => 'How many 1-on-1 mock interviews do students receive?', 'answer' => 'Students complete up to 8 live mentor-led technical and behavioral mock interviews with detailed written scoring rubrics.'],
                                ['question' => 'Do you cover backend SQL and system design as well as coding puzzles?', 'answer' => 'Yes. Interviews test practical API design, database indexing, debugging, and frontend architecture—not only algorithmic quizzes.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'cp-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'INTERVIEW READINESS',
                            'title' => 'Walk Into Every Engineering Loop Prepared',
                            'text' => 'Pair technical interview prep with mentor-reviewed portfolios and direct hiring partner introductions.',
                            'cta_text' => 'Explore Resume Building',
                            'cta_url' => '/career-support/resume-building',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'career-support/resume-building',
                'title' => 'Resume Building',
                'meta_title' => 'Technical Resume & Portfolio Building | {site_name}',
                'meta_description' => 'Build ATS-friendly developer resumes, LinkedIn profiles, and standout GitHub project READMEs with {site_name}.',
                'blocks' => [
                    [
                        'id' => 'rb-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'STAND OUT TO HIRING MANAGERS',
                            'title' => 'Resumes & Portfolios Engineered for Callbacks',
                            'subtitle' => 'Transform class projects into crisp engineering case studies backed by benchmarks and clean GitHub docs.',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'rb-features',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Portfolio Polish Checklist',
                            'features' => [
                                ['title' => 'Quantified Impact Bullets', 'desc' => 'Pair every project feature with real latency, test coverage, and architectural decisions.'],
                                ['title' => 'GitHub Pinned Repo Audit', 'desc' => 'Architecture diagrams, live demo URLs, setup instructions, and clean commit histories.'],
                                ['title' => 'LinkedIn Search Optimization', 'desc' => 'Headline and skill keywords tuned so technical recruiters find your profile organically.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'rb-steps',
                        'type' => 'curriculum_modules',
                        'data' => [
                            'title' => '3-Stage Resume & Portfolio Transformation',
                            'modules' => [
                                ['week' => 'Step 1', 'title' => 'ATS & Engineering Keyword Calibration', 'topics' => 'Aligning project metrics and core stack wording to target engineering roles', 'deliverable' => '1-Page Technical Resume'],
                                ['week' => 'Step 2', 'title' => 'GitHub & Case Study Audit', 'topics' => 'Benchmarks, ER diagrams, automated tests, and clean live demos', 'deliverable' => '2 Highlighted Production Repos'],
                                ['week' => 'Step 3', 'title' => 'Recruiter Profile Sign-Off', 'topics' => 'LinkedIn positioning, outreach templates, and hiring partner spotlighting', 'deliverable' => 'Hiring Directory Profile'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'rb-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Resume & GitHub FAQs',
                            'items' => [
                                ['question' => 'What if I am transitioning from a non-technical career?', 'answer' => 'Our career coaches help frame prior domain expertise alongside verified production coding projects and mentor endorsements.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'rb-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'PORTFOLIO REVIEW',
                            'title' => 'Turn Classwork Into Hiring-Manager Case Studies',
                            'text' => 'Every {site_name} graduate ships two mentor-audited production repositories.',
                            'cta_text' => 'See Student Success Stories',
                            'cta_url' => '/career-support/student-success-stories',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'career-support/student-success-stories',
                'title' => 'Student Success Stories',
                'meta_title' => 'Student Success Stories & Outcomes | {site_name}',
                'meta_description' => 'Read how {site_name} alumni transitioned into software engineering, backend, and data science roles.',
                'blocks' => [
                    [
                        'id' => 'sss-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'VERIFIED ALUMNI OUTCOMES',
                            'title' => 'Real Graduates. Real Engineering Offers.',
                            'subtitle' => 'From career switchers to CS grads, see how {site_name} alumni went from structured cohorts to production tech roles.',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'sss-testimonials',
                        'type' => 'testimonials',
                        'data' => [
                            'title' => 'Alumni Transformations',
                            'testimonials' => [
                                ['quote' => 'Going through 12 mock technical interviews gave me complete calm during final onsite rounds. I joined a FinTech backend team within 6 weeks of graduating.', 'author' => 'Devika Sharma', 'position' => 'Backend Engineer @ CloudScale Systems'],
                                ['quote' => 'Having two deployed capstones with clean SQL benchmarks on my resume opened doors even without a traditional CS degree.', 'author' => 'Jordan Alvarez', 'position' => 'Full Stack Developer @ BrightPath'],
                                ['quote' => 'The mentors treated our code reviews like real production teams—nitpicking validation, edge cases, and indexing.', 'author' => 'Sophia Kim', 'position' => 'Applied Data Scientist @ PulseMetrics'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'sss-blog',
                        'type' => 'blog_posts_feed',
                        'data' => [
                            'title' => 'Recent Engineering Stories & Career Guides',
                            'subtitle' => 'Explore tutorials and hiring breakdowns from mentors and alumni.',
                            'limit' => 3,
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'sss-partners',
                        'type' => 'brand_partners',
                        'data' => [
                            'title' => 'Companies Hiring {site_name} Graduates',
                            'subtitle' => 'Engineering product teams participating in Demo Days and cohort referrals.',
                            'layout' => 'ribbon',
                            'partners' => $hiringPartners,
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'sss-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'WRITE YOUR NEXT CHAPTER',
                            'title' => 'Ready to Join Our Next Graduating Cohort?',
                            'text' => 'Explore our Full Stack and Data Science programs or book a counselor call.',
                            'cta_text' => 'Explore Programs',
                            'cta_url' => '/programs',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],

            // ── 5. LEARNING RESOURCES (HUB + 6 TOPICS) ───────────────────────
            [
                'slug' => 'learning-resources',
                'title' => 'Learning Resources',
                'meta_title' => 'Learning Resources | {site_name} — Python, JS, React, Java, SQL & Data Science',
                'meta_description' => 'Free structured developer cheat sheets, roadmaps, and hands-on guides for Python, JavaScript, React, Java, SQL, and Data Science.',
                'blocks' => [
                    [
                        'id' => 'lr-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'OPEN DEVELOPER LIBRARY',
                            'title' => '{site_name} Learning Resources',
                            'subtitle' => 'Curated roadmaps, syntax references, interview cheat sheets, and starter exercises across six core industry technologies.',
                            'cta_text' => 'Access Full Student Portal',
                            'cta_url' => '/login',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-tracks-widget',
                        'type' => 'lms_learning_tracks',
                        'data' => [
                            'title' => 'Jump Into Any Resource Track',
                            'subtitle' => 'Structured syntax guides, real production idioms, and interactive exercises.',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-hub-lab',
                        'type' => 'learning_resource_lab',
                        'data' => [
                            'badge' => 'FEATURED INTERACTIVE LAB',
                            'title' => 'Live Code Patterns & Curated LMS Materials',
                            'topic_slug' => 'python',
                            'topic_filter' => '',
                            'materials_heading' => 'All Curated Guides, Cheat Sheets & Labs',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-blog',
                        'type' => 'blog_posts_feed',
                        'data' => [
                            'title' => 'Latest Engineering Articles & Cheat Sheets',
                            'subtitle' => 'Tutorials written by {site_name} instructors across web, SQL, and ML.',
                            'limit' => 3,
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'UNLOCK FULL PORTAL ACCESS',
                            'title' => 'Enroll in a Track to Track Material Completion & Submit Labs',
                            'text' => 'Assigned students unlock full interactive assignments, mentor feedback, and completion certificates.',
                            'cta_text' => 'Compare Programs',
                            'cta_url' => '/programs',
                            'secondary_cta_text' => 'Student Login',
                            'secondary_cta_url' => '/login',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'learning-resources/python',
                'title' => 'Python',
                'meta_title' => 'Python Learning Guide & Cheat Sheet | {site_name}',
                'meta_description' => 'Master Python fundamentals, comprehensions, OOP, APIs, and Pandas with {site_name} Python learning resources.',
                'blocks' => [
                    [
                        'id' => 'lr-py-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'RESOURCE TRACK • PYTHON',
                            'title' => 'Python for Backend & Data Science',
                            'subtitle' => 'From clean Pythonic syntax, virtual environments, and FastAPI services to Pandas data pipelines and ML modeling.',
                            'cta_text' => 'Explore Data Science Program',
                            'cta_url' => '/programs/data-science',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-py-lab',
                        'type' => 'learning_resource_lab',
                        'data' => [
                            'badge' => 'PYTHON TRACK SPOTLIGHT',
                            'title' => 'Practical Python Patterns',
                            'topic_slug' => 'python',
                            'topic_filter' => 'Python',
                            'materials_heading' => 'Python Study Guides & Labs',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-py-topics',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Key Python Competencies Covered',
                            'features' => [
                                ['title' => 'Data Structures & Comprehensions', 'desc' => 'Generators, decorators, dataclasses, type hints, and clean functional transforms.'],
                                ['title' => 'Pandas & NumPy Pipelines', 'desc' => 'Vectorized aggregations, multi-index merges, and memory-efficient data frames.'],
                                ['title' => 'FastAPI & Testing', 'desc' => 'Pydantic request validation, async HTTP endpoints, and pytest regression suites.'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-py-roadmap',
                        'type' => 'curriculum_modules',
                        'data' => [
                            'title' => 'Python Mastery Path',
                            'modules' => [
                                ['week' => 'Stage 1', 'title' => 'Idiomatic Python & Type Safety', 'topics' => 'Comprehensions, context managers, typing, pytest fixtures', 'deliverable' => 'CLI Validation Toolkit'],
                                ['week' => 'Stage 2', 'title' => 'Data Wrangling & FastAPI Microservices', 'topics' => 'Pandas joins, SQLAlchemy models, Pydantic schemas', 'deliverable' => 'Deployed Analytics API'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-py-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'LEARN PYTHON WITH MENTORS',
                            'title' => 'Build Production Python Services & ML Models',
                            'text' => 'Join our Data Science track or attend an upcoming Python workshop.',
                            'cta_text' => 'Explore Data Science',
                            'cta_url' => '/programs/data-science',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'learning-resources/javascript',
                'title' => 'JavaScript',
                'meta_title' => 'JavaScript Learning Guide & Roadmap | {site_name}',
                'meta_description' => 'Learn modern ES2024 JavaScript, async/await, closures, DOM APIs, and Node.js backend basics at {site_name}.',
                'blocks' => [
                    [
                        'id' => 'lr-js-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'RESOURCE TRACK • JAVASCRIPT',
                            'title' => 'Modern JavaScript (ES6+ to Node.js)',
                            'subtitle' => 'Understand closures, event loops, promises, fetch APIs, and full-stack TypeScript patterns used in production.',
                            'cta_text' => 'Explore Full Stack Program',
                            'cta_url' => '/programs/full-stack-development',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-js-lab',
                        'type' => 'learning_resource_lab',
                        'data' => [
                            'badge' => 'JAVASCRIPT TRACK SPOTLIGHT',
                            'title' => 'Practical JavaScript Patterns',
                            'topic_slug' => 'javascript',
                            'topic_filter' => 'JavaScript',
                            'materials_heading' => 'JavaScript Study Guides & Labs',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-js-topics',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Core JavaScript Patterns',
                            'features' => [
                                ['title' => 'Closures & Event Loop Mechanics', 'desc' => 'Call stack, microtask queue, Promises, async/await error boundaries.'],
                                ['title' => 'Modern Array & Object Idioms', 'desc' => 'Immutability, destructuring, Set/Map performance, and pure reducers.'],
                                ['title' => 'TypeScript & Node Services', 'desc' => 'Discriminated unions, runtime schema validation, and scalable Express APIs.'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-js-roadmap',
                        'type' => 'curriculum_modules',
                        'data' => [
                            'title' => 'JavaScript Engineering Path',
                            'modules' => [
                                ['week' => 'Stage 1', 'title' => 'Async Concurrency & Closures', 'topics' => 'Event loop phases, Promise combinators, abortable Fetch calls', 'deliverable' => 'Resilient API Client'],
                                ['week' => 'Stage 2', 'title' => 'TypeScript & Node.js Backend Services', 'topics' => 'Middleware validation, JWT auth, structured logging', 'deliverable' => 'Tested REST Service'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-js-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'MASTER FULL STACK JS',
                            'title' => 'Go Deeper With Live Full Stack Code Reviews',
                            'text' => 'Practice async JavaScript, TypeScript, and Node.js inside coached projects.',
                            'cta_text' => 'Explore Full Stack',
                            'cta_url' => '/programs/full-stack-development',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'learning-resources/react',
                'title' => 'React',
                'meta_title' => 'React Learning Guide & Patterns | {site_name}',
                'meta_description' => 'Build fast, modular UIs with React 18 hooks, component architecture, state management, and performance tuning.',
                'blocks' => [
                    [
                        'id' => 'lr-react-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'RESOURCE TRACK • REACT',
                            'title' => 'React Architecture & Modern Hooks',
                            'subtitle' => 'Component composition, custom hooks, optimistic state updates, and production frontend architecture.',
                            'cta_text' => 'Explore Full Stack Program',
                            'cta_url' => '/programs/full-stack-development',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-react-lab',
                        'type' => 'learning_resource_lab',
                        'data' => [
                            'badge' => 'REACT TRACK SPOTLIGHT',
                            'title' => 'Practical React Patterns',
                            'topic_slug' => 'react',
                            'topic_filter' => 'React',
                            'materials_heading' => 'React Study Guides & Labs',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-react-topics',
                        'type' => 'features',
                        'data' => [
                            'title' => 'React Engineering Checklist',
                            'features' => [
                                ['title' => 'Component Composition & Hooks', 'desc' => 'Clean separation between UI primitives, custom hooks, and async form state.'],
                                ['title' => 'Accessibility & Keyboard UX', 'desc' => 'Semantic landmarks, focus management, ARIA roles, and mobile responsiveness.'],
                                ['title' => 'Performance & Rendering Hygiene', 'desc' => 'Eliminating unnecessary re-renders, memoizing heavy lists, and safe DOM sanitization.'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-react-roadmap',
                        'type' => 'curriculum_modules',
                        'data' => [
                            'title' => 'React Architecture Path',
                            'modules' => [
                                ['week' => 'Stage 1', 'title' => 'Hooks & State Composition', 'topics' => 'Derived state, custom hooks, optimistic form handling', 'deliverable' => 'Accessible Design System'],
                                ['week' => 'Stage 2', 'title' => 'Data Fetching & Inertia Apps', 'topics' => 'Server-synced forms, route transitions, error boundaries', 'deliverable' => 'Full Stack Dashboard UI'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-react-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'REACT PRODUCTION UI',
                            'title' => 'Ship Accessible, Responsive React Applications',
                            'text' => 'Join our Full Stack cohort to build and deploy real React frontends.',
                            'cta_text' => 'Explore Full Stack',
                            'cta_url' => '/programs/full-stack-development',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'learning-resources/java',
                'title' => 'Java',
                'meta_title' => 'Java & Spring Boot Learning Guide | {site_name}',
                'meta_description' => 'Master Java OOP, collections, concurrency, JVM internals, and Spring Boot REST microservices.',
                'blocks' => [
                    [
                        'id' => 'lr-java-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'RESOURCE TRACK • JAVA',
                            'title' => 'Enterprise Java & Spring Boot',
                            'subtitle' => 'Strong object-oriented design, collections, streams, multithreading, and production REST APIs with Spring Boot.',
                            'cta_text' => 'Explore Full Stack Program',
                            'cta_url' => '/programs/full-stack-development',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-java-lab',
                        'type' => 'learning_resource_lab',
                        'data' => [
                            'badge' => 'JAVA TRACK SPOTLIGHT',
                            'title' => 'Practical Java & Spring Patterns',
                            'topic_slug' => 'java',
                            'topic_filter' => 'Java',
                            'materials_heading' => 'Java Study Guides & Labs',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-java-topics',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Java & Spring Boot Pillars',
                            'features' => [
                                ['title' => 'Modern Java 21 & Streams API', 'desc' => 'Records, sealed interfaces, pattern matching, and functional stream collectors.'],
                                ['title' => 'Spring Boot 3 & JPA Repositories', 'desc' => 'Dependency injection, Bean Validation DTOs, transactions, and clean layered services.'],
                                ['title' => 'Concurrency & Unit Testing', 'desc' => 'CompletableFuture pipelines, JUnit 5, Mockito, and containerized integration tests.'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-java-roadmap',
                        'type' => 'curriculum_modules',
                        'data' => [
                            'title' => 'Enterprise Java Path',
                            'modules' => [
                                ['week' => 'Stage 1', 'title' => 'Core JVM, OOP & Collections', 'topics' => 'Interfaces, streams, exception safety, unit testing with JUnit 5', 'deliverable' => 'Order Ledger Domain Engine'],
                                ['week' => 'Stage 2', 'title' => 'Spring Boot 3 & Microservices', 'topics' => 'REST controllers, JPA transactions, security filters, Dockerization', 'deliverable' => 'Distributed Microservice API'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-java-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'JAVA MICROSERVICES',
                            'title' => 'Build High-Throughput Spring Boot Systems',
                            'text' => 'Enroll in {site_name} to practice enterprise Java architecture with senior backend mentors.',
                            'cta_text' => 'View Courses',
                            'cta_url' => '/programs',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'learning-resources/sql',
                'title' => 'SQL',
                'meta_title' => 'SQL & Relational Database Guide | {site_name}',
                'meta_description' => 'Learn SQL joins, CTEs, window functions, schema normalization, indexing, and query optimization.',
                'blocks' => [
                    [
                        'id' => 'lr-sql-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'RESOURCE TRACK • SQL',
                            'title' => 'SQL & Relational Database Mastery',
                            'subtitle' => 'Write analytical window queries, design normalized schemas, eliminate N+1 bottlenecks, and tune production indexes.',
                            'cta_text' => 'Practice in Student Portal',
                            'cta_url' => '/login',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-sql-lab',
                        'type' => 'learning_resource_lab',
                        'data' => [
                            'badge' => 'SQL TRACK SPOTLIGHT',
                            'title' => 'Practical Analytical SQL Patterns',
                            'topic_slug' => 'sql',
                            'topic_filter' => 'SQL',
                            'materials_heading' => 'SQL Study Guides & Labs',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-sql-topics',
                        'type' => 'features',
                        'data' => [
                            'title' => 'SQL Mastery Breakdown',
                            'features' => [
                                ['title' => 'Window Functions & CTEs', 'desc' => 'Cohort retention, rolling 7-day sums, RANK(), DENSE_RANK(), and LAG/LEAD.'],
                                ['title' => 'Schema Modeling & Constraints', 'desc' => 'Foreign keys, unique constraints, normalization, and transactional integrity.'],
                                ['title' => 'Indexing & Query Plans', 'desc' => 'Composite B-tree indexes and EXPLAIN ANALYZE profiling on realistic datasets.'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-sql-roadmap',
                        'type' => 'curriculum_modules',
                        'data' => [
                            'title' => 'SQL & Query Tuning Path',
                            'modules' => [
                                ['week' => 'Stage 1', 'title' => 'Analytical Window Queries', 'topics' => 'Partitioning, running totals, cohort retention, self joins', 'deliverable' => 'Revenue Retention SQL Mart'],
                                ['week' => 'Stage 2', 'title' => 'Indexing & Production Tuning', 'topics' => 'Composite indexes, query plan reading, avoiding lock contention', 'deliverable' => 'Latency Benchmark Audit'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-sql-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'PRODUCTION DATABASES',
                            'title' => 'Turn Slow Queries Into Sub-10ms APIs',
                            'text' => 'Access guided SQL labs inside the {site_name} Student Portal.',
                            'cta_text' => 'Student Login',
                            'cta_url' => '/login',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'learning-resources/data-science',
                'title' => 'Data Science Resources',
                'meta_title' => 'Data Science Resource Library | {site_name}',
                'meta_description' => 'Curated statistics, Pandas, Scikit-learn, visualization, and LLM engineering guides from {site_name}.',
                'blocks' => [
                    [
                        'id' => 'lr-ds-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'RESOURCE TRACK • DATA SCIENCE',
                            'title' => 'Data Science, ML & Analytics Guides',
                            'subtitle' => 'Exploratory data analysis, feature engineering, model evaluation metrics, and deploying ML APIs into production.',
                            'cta_text' => 'Explore Data Science Track',
                            'cta_url' => '/programs/data-science',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-ds-lab',
                        'type' => 'learning_resource_lab',
                        'data' => [
                            'badge' => 'DATA SCIENCE TRACK SPOTLIGHT',
                            'title' => 'Practical Machine Learning Pipelines',
                            'topic_slug' => 'data-science',
                            'topic_filter' => 'Data Science',
                            'materials_heading' => 'Data Science Study Guides & Labs',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-ds-topics',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Core Applied AI & Statistics Skills',
                            'features' => [
                                ['title' => 'Experimentation & A/B Testing', 'desc' => 'Sample size power calculation, confidence intervals, and p-value pitfalls.'],
                                ['title' => 'Feature Engineering & Ensembles', 'desc' => 'Preventing target leakage, cross-validation splits, XGBoost & Random Forests.'],
                                ['title' => 'LLM Evaluation & Retrieval', 'desc' => 'Vector embeddings, RAG chunking hygiene, and production API monitoring.'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-ds-roadmap',
                        'type' => 'curriculum_modules',
                        'data' => [
                            'title' => 'Data Science & AI Path',
                            'modules' => [
                                ['week' => 'Stage 1', 'title' => 'Exploratory Analysis & Feature Engineering', 'topics' => 'Distributions, outlier hygiene, leakage-safe train/test splits', 'deliverable' => 'Telecom Churn EDA Notebook'],
                                ['week' => 'Stage 2', 'title' => 'Model Calibration & Inference APIs', 'topics' => 'Hyperparameter tuning, FastAPI serving, drift checks', 'deliverable' => 'Live ML Prediction Service'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'lr-ds-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'DATA SCIENCE COHORT',
                            'title' => 'Ready to Build End-to-End ML Systems?',
                            'text' => 'Review our 20-week Data Science syllabus and live mentor support.',
                            'cta_text' => 'Explore Data Science',
                            'cta_url' => '/programs/data-science',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],

            // ── 6. PRICING & SCHOLARSHIPS ────────────────────────────────────
            [
                'slug' => 'pricing-scholarships',
                'title' => 'Pricing & Scholarships',
                'meta_title' => 'Pricing & Scholarships | {site_name}',
                'meta_description' => 'Transparent tuition plans, 0% EMI installments, and up to 40% merit and diversity scholarships at {site_name}.',
                'blocks' => [
                    [
                        'id' => 'ps-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'TRANSPARENT TUITION & AID',
                            'title' => 'Invest in Skills That Compound',
                            'subtitle' => 'Choose upfront savings, flexible monthly plans, or apply for up to 40% {site_name} Merit & Career-Switcher Scholarships.',
                            'cta_text' => 'Apply for Scholarship',
                            'cta_url' => '/contact',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'ps-scholarship-plans',
                        'type' => 'scholarship_plans',
                        'data' => [
                            'title' => 'Cohort Tuition & Scholarship Tiers',
                            'subtitle' => 'Zero hidden fees. Every plan includes live coaching, code reviews, and full career support.',
                            'styles' => $lightSectionStyle,
                            'advanced' => ['animation' => 'fade-in'],
                        ],
                    ],
                    [
                        'id' => 'ps-enroll-cta-btn',
                        'type' => 'button',
                        'data' => [
                            'label' => 'Apply for Scholarship & Cohort Guidance',
                            'action_type' => 'enroll_modal',
                            'icon' => 'GraduationCap',
                            'size' => 'large',
                            'variant' => 'primary',
                            'align' => 'center',
                            'modal_title' => 'Scholarship & Tuition Advisor Call',
                            'modal_subtitle' => 'Submit your details to check 40% Merit Scholarship eligibility and flexible 0% monthly payment plans.',
                            'styles' => ['bg_color' => 'transparent', 'padding_top' => 10, 'padding_bottom' => 42],
                        ],
                    ],
                    [
                        'id' => 'ps-included',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Included in Every Tuition Tier',
                            'features' => [
                                ['title' => 'Weekly 1-on-1 Code Reviews', 'desc' => 'Line-by-line engineering feedback from senior practicing engineers.'],
                                ['title' => 'Student Portal & Recorded Labs', 'desc' => 'Lifetime access to study cheat sheets, recorded clinics, and assignment feedback.'],
                                ['title' => 'Career Prep Until Hired', 'desc' => 'Mock system design interviews, ATS resume engineering, and partner referrals.'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'ps-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Scholarship & Payment FAQs',
                            'items' => [
                                ['question' => 'Who qualifies for a {site_name} Scholarship?', 'answer' => 'We award scholarships based on motivation, problem-solving assessment scores, underrepresented backgrounds in tech, and financial need.'],
                                ['question' => 'Can I split tuition into monthly payments?', 'answer' => 'Yes. All full tracks support 3-month and 6-month 0% APR installment plans with no hidden fees.'],
                                ['question' => 'Do you offer a trial or refund window?', 'answer' => 'Yes — every cohort includes a 14-day risk-free guarantee from Day 1 of live classes.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'ps-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'MERIT & NEED SCHOLARSHIPS',
                            'title' => 'Check Your Scholarship Eligibility in 2 Minutes',
                            'text' => 'Speak with Admissions to calculate installment plans and upcoming cohort seats.',
                            'cta_text' => 'Request Scholarship Evaluation',
                            'cta_url' => '/contact',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],

            // ── 7. ABOUT US ──────────────────────────────────────────────────
            [
                'slug' => 'about',
                'title' => 'About Us',
                'meta_title' => 'About Us | {site_name} — Our Mission & Engineering Faculty',
                'meta_description' => 'Learn about {site_name}, our mission to bridge the gap between learning syntax and shipping real production software.',
                'blocks' => [
                    [
                        'id' => 'about-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'OUR STORY & MISSION',
                            'title' => 'Bridging the Gap Between Code and Work',
                            'subtitle' => '{site_name} was founded by practicing engineers and educators who saw talented learners struggle to bridge tutorials and production engineering jobs.',
                            'cta_text' => 'Talk With Our Team',
                            'cta_url' => '/contact',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'about-features',
                        'type' => 'features',
                        'data' => [
                            'title' => 'What Sets {site_name} Apart',
                            'subtitle' => 'Every decision in our curriculum optimizes for real engineering readiness.',
                            'features' => [
                                ['title' => 'Production-Grade Standards', 'desc' => 'Students learn Git workflows, automated tests, security hygiene, and clean architecture from Week 1.'],
                                ['title' => 'Practitioner Mentorship', 'desc' => 'Our mentors write production code by day and review student pull requests by evening.'],
                                ['title' => 'Measurable Career Outcomes', 'desc' => 'Transparent placement metrics, portfolio audits, and lifelong alumni community access.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'about-mentors',
                        'type' => 'mentor_team_grid',
                        'data' => [
                            'title' => 'Meet Our Leadership & Faculty',
                            'subtitle' => 'Engineers, data scientists, and career coaches committed to student outcomes.',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'about-impact',
                        'type' => 'section_container',
                        'data' => [
                            'columns' => 4,
                            'gap' => '1.5rem',
                            'styles' => ['bg_color' => '#0f172a', 'bg_gradient' => 'var(--hero-surface)', 'text_color' => '#ffffff', 'padding_top' => 56, 'padding_bottom' => 56],
                            'col1_blocks' => [['id' => 'ab-s1', 'type' => 'counter', 'data' => ['title' => 'Graduates Hired', 'end_number' => '2400', 'suffix' => '+', 'description' => 'working engineers globally', 'styles' => ['bg_color' => 'transparent', 'align' => 'center']]]],
                            'col2_blocks' => [['id' => 'ab-s2', 'type' => 'counter', 'data' => ['title' => 'Hiring Partners', 'end_number' => '180', 'suffix' => '+', 'description' => 'product teams hiring alumni', 'styles' => ['bg_color' => 'transparent', 'align' => 'center']]]],
                            'col3_blocks' => [['id' => 'ab-s3', 'type' => 'counter', 'data' => ['title' => 'Placement Success', 'end_number' => '94', 'suffix' => '%', 'description' => 'within 180 days', 'styles' => ['bg_color' => 'transparent', 'align' => 'center']]]],
                            'col4_blocks' => [['id' => 'ab-s4', 'type' => 'counter', 'data' => ['title' => 'Practitioner Mentors', 'end_number' => '45', 'suffix' => '+', 'description' => 'senior engineers & data leads', 'styles' => ['bg_color' => 'transparent', 'align' => 'center']]]],
                        ],
                    ],
                    [
                        'id' => 'about-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'JOIN {site_name}',
                            'title' => 'Build Your Engineering Career With Us',
                            'text' => 'Connect with Admissions or inspect our published cohort programs.',
                            'cta_text' => 'Explore Programs',
                            'cta_url' => '/programs',
                            'secondary_cta_text' => 'Contact Us',
                            'secondary_cta_url' => '/contact',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],

            // ── 8. BLOG & EVENTS META PAGES (5+ Editable Sections Each) ──────
            [
                'slug' => 'blog',
                'title' => 'Blog',
                'meta_title' => 'Engineering & Career Blog | {site_name}',
                'meta_description' => 'Tutorials, engineering deep dives, system design guides, and career advice from {site_name} mentors.',
                'blocks' => [
                    [
                        'id' => 'blog-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => '{site_name} JOURNAL',
                            'title' => 'Engineering, Data & Career Insights',
                            'subtitle' => 'Deep dives written by {site_name} mentors on Full Stack architecture, SQL tuning, Data Science workflows, and landing engineering offers.',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'blog-tracks',
                        'type' => 'lms_learning_tracks',
                        'data' => [
                            'title' => 'Explore Free Stack Roadmaps',
                            'subtitle' => 'Jump directly into hands-on learning guides paired with our articles.',
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'blog-feed',
                        'type' => 'blog_posts_feed',
                        'data' => [
                            'title' => 'Featured Mentor Articles',
                            'subtitle' => 'Recent deep dives written by practicing engineers and data science instructors.',
                            'limit' => 3,
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'blog-workshops',
                        'type' => 'recent_events',
                        'data' => [
                            'title' => 'Upcoming Live Workshops',
                            'subtitle' => 'Join our mentors live for interactive Q&A and architecture walkthroughs.',
                            'limit' => 3,
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'blog-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Reader & Resource FAQs',
                            'items' => [
                                ['question' => 'Are {site_name} engineering articles free?', 'answer' => 'Yes. All blog articles and starter study roadmaps are freely open to the engineering community.'],
                                ['question' => 'How can alumni submit a technical post?', 'answer' => 'Reach out through the Contact page with your topic outline and GitHub repo benchmark notes.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'blog-bottom-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'WANT GUIDED PRACTICE?',
                            'title' => 'Turn Reading Into Shipped Production Systems',
                            'text' => 'Join our next Full Stack Development or Data Science cohort for weekly live mentorship and code reviews.',
                            'cta_text' => 'Explore Programs',
                            'cta_url' => '/programs',
                            'secondary_cta_text' => 'Talk to Admissions',
                            'secondary_cta_url' => '/contact',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'events',
                'title' => 'Workshops & Demo Days',
                'meta_title' => 'Live Workshops & Demo Days | {site_name}',
                'meta_description' => 'Join upcoming free {site_name} coding workshops, system design clinics, and graduate project demo days.',
                'blocks' => [
                    [
                        'id' => 'events-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => '{site_name} WORKSHOPS',
                            'title' => 'Live Workshops & Demo Days',
                            'subtitle' => 'Join hands-on coding sessions, data science labs, and cohort project showcases hosted by {site_name} mentors.',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'events-benefits',
                        'type' => 'features',
                        'data' => [
                            'title' => 'What to Expect at Our Live Sessions',
                            'features' => [
                                ['title' => 'Live Code Alongs', 'desc' => 'Build real REST APIs, React widgets, and Pandas notebooks alongside faculty in real time.'],
                                ['title' => 'Capstone Demo Days', 'desc' => 'Watch graduating students demo live full-stack & ML platforms and take Q&A.'],
                                ['title' => 'Direct Admissions Q&A', 'desc' => 'Ask curriculum and scholarship questions directly at the end of every session.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'events-courses',
                        'type' => 'lms_courses_grid',
                        'data' => [
                            'badge' => 'FROM WORKSHOP TO COHORT',
                            'title' => 'Programs Featured in Our Workshops',
                            'limit' => 3,
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'events-schedule',
                        'type' => 'event_schedule_timeline',
                        'data' => [
                            'title' => 'Monthly Live Session & Demo Day Format',
                            'subtitle' => 'How every live coding clinic and capstone showcase runs from kickoff to Q&A.',
                            'layout' => 'timeline',
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'events-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Workshop & RSVP Questions',
                            'items' => [
                                ['question' => 'Do workshops cost anything to attend?', 'answer' => 'Community coding workshops and Cohort Demo Days are completely free with RSVP.'],
                                ['question' => 'Will I receive recording notes if I register?', 'answer' => 'Yes—every registered attendee receives starter code links and session notes via email.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'events-bottom-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'COHORT DEMO DAYS',
                            'title' => 'Ready to Build Your Own Live Capstone?',
                            'text' => 'Apply to join our upcoming hybrid cohort or request a scholarship evaluation.',
                            'cta_text' => 'View Tuition & Scholarships',
                            'cta_url' => '/pricing-scholarships',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],

            // ── 9. CONTACT PAGE ──────────────────────────────────────────────
            [
                'slug' => 'contact',
                'title' => 'Contact Us',
                'meta_title' => 'Contact Admissions & Career Advisors | {site_name}',
                'meta_description' => 'Get in touch with {site_name} admissions, scholarship advisors, or hiring partnership leads.',
                'blocks' => [
                    [
                        'id' => 'contact-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'ADMISSIONS & PARTNERSHIPS',
                            'title' => "Let's Map Your Path Into Tech",
                            'subtitle' => 'Ask about Full Stack Development, Data Science, scholarship eligibility, or hiring {site_name} graduates.',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'contact-info-block',
                        'type' => 'contact_info',
                        'data' => [
                            'title' => 'Talk to an Admissions Advisor',
                            'subtitle' => 'Our admissions and student success team responds to all inquiries within 24 hours.',
                            'phone' => '+1 (800) 555-0248',
                            'email' => '{contact_email}',
                            'address' => '450 Mission Street, Suite 400, San Francisco, CA & Hybrid Worldwide',
                            'working_hours' => 'Mon – Sat: 9:00 AM – 7:00 PM',
                            'form_title' => 'Send Us a Message',
                            'form_subtitle' => 'Tell us your target track or question and we will schedule a 1-on-1 call.',
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'contact-help-ways',
                        'type' => 'features',
                        'data' => [
                            'title' => 'How Our Advisory Team Can Help',
                            'features' => [
                                ['title' => 'Program Fit Counseling', 'desc' => 'Not sure whether Full Stack Development or Data Science fits your career goal? We walk you through both syllabi.'],
                                ['title' => 'Scholarship & Installment Review', 'desc' => 'Get an instant breakdown of 0% monthly plans and up to 40% Merit Scholarship grants.'],
                                ['title' => 'Employer Hiring Partnerships', 'desc' => 'Engineering managers can request Demo Day invites and direct introductions to vetted cohort grads.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'contact-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Admissions & Onboarding FAQs',
                            'subtitle' => 'Quick answers before booking your counseling session.',
                            'items' => [
                                ['question' => 'How soon do cohorts start?', 'answer' => 'New Hybrid Full Stack and Data Science cohorts launch every 6 weeks with weekday evening and weekend study tracks.'],
                                ['question' => 'When will I receive Student Portal credentials?', 'answer' => 'You can register anytime, and once admitted or assigned a course by Admissions, full LMS materials and assignments unlock automatically.'],
                                ['question' => 'Can companies sponsor multiple engineers?', 'answer' => 'Yes. Select Team Upskilling in your message above and our enterprise team will prepare a custom training schedule.'],
                            ],
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'contact-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'READY TO EXPLORE?',
                            'title' => 'Browse Free Learning Guides While Waiting',
                            'text' => 'Explore Python, JavaScript, React, Java, SQL, and Data Science study tracks immediately.',
                            'cta_text' => 'Open Learning Resources',
                            'cta_url' => '/learning-resources',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],

            // ── 10. LEGAL & COMPLIANCE PAGES (Editable in Page Builder + Toggleable in Settings) ──
            [
                'slug' => 'terms-and-conditions',
                'title' => 'Terms & Conditions',
                'meta_title' => 'Terms & Conditions | {site_name}',
                'meta_description' => 'Read the {site_name} Student Enrollment Agreement, LMS access terms, acceptable conduct, and intellectual property guidelines.',
                'meta_keywords' => '{site_name}, terms and conditions, student agreement, lms policy',
                'blocks' => [
                    [
                        'id' => 'terms-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'LEGAL & COMPLIANCE • EFFECTIVE {year}',
                            'title' => 'Terms & Conditions',
                            'subtitle' => 'Clear guidelines governing student registration, LMS portal access, tuition payments, certificates, and community conduct at {site_name}.',
                            'cta_text' => 'Contact Legal & Admissions',
                            'cta_url' => '/contact',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'terms-highlights',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Key Student Rights & Responsibilities',
                            'subtitle' => 'A quick summary before reading the complete terms below.',
                            'features' => [
                                ['title' => 'Single-Learner License', 'desc' => 'Your Student Portal login, lessons, downloadable starter packs, and assignments are licensed strictly for your personal learning.'],
                                ['title' => 'Portfolio Ownership', 'desc' => 'You retain 100% ownership of the original projects, repositories, and capstones you build during cohort tracks.'],
                                ['title' => 'Verified Credentials', 'desc' => 'Completion certificates require genuine project submissions and authentic lesson progress—cheating or credential sharing voids certification.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'terms-clauses-core',
                        'type' => 'rich_text',
                        'data' => [
                            'title' => '1. Account Eligibility, LMS Access & Payments',
                            'text' => '<p>By registering an account or enrolling in a cohort on <strong>{site_name}</strong>, you confirm that all registration details (including full name, email address, and optional contact number) are accurate and belong to you.</p><ul><li><strong>Portal Access & Security:</strong> You are responsible for safeguarding your account password and single-use OTP codes. Sharing credentials or scraping paid study guides is strictly prohibited.</li><li><strong>Tuition & Payment Verification:</strong> Program fees displayed on checkout pages reflect authoritative pricing at the time of order. Offline bank/UPI transfers unlock classroom access once verified by Admissions.</li><li><strong>Program Updates:</strong> To keep engineering curricula aligned with industry standards, {site_name} may update lesson guides, labs, and mentor schedules while preserving equivalent learning outcomes.</li></ul>',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'terms-clauses-conduct',
                        'type' => 'rich_text',
                        'data' => [
                            'title' => '2. Intellectual Property, Conduct & Liability',
                            'text' => '<p>All curriculum videos, downloadable code templates, reading guides, assessments, and certificate designs published within the {site_name} LMS remain the intellectual property of {site_name} and its instructors.</p><ul><li><strong>Respectful Community Conduct:</strong> Harassment, plagiarism of peer repositories, or disruption of live workshops and Demo Days may result in immediate account suspension without refund.</li><li><strong>Career Outcomes Disclaimer:</strong> While {site_name} provides structured career preparation, resume reviews, and hiring partner showcases, employment offers depend on individual interview performance and market conditions.</li><li><strong>Policy Inquiries:</strong> Questions regarding these Terms may be directed to <a href="mailto:{contact_email}">{contact_email}</a>.</li></ul>',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'terms-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Frequently Asked Terms Questions',
                            'items' => [
                                ['question' => 'Can I showcase my cohort capstone projects publicly?', 'answer' => 'Yes. You own the code you write in your assignments and capstone repositories and are encouraged to share them on GitHub and LinkedIn.'],
                                ['question' => 'May I redistribute downloadable PDFs or slides?', 'answer' => 'No. Downloadable workbooks and proprietary starter kits are exclusively for enrolled learners and may not be uploaded publicly or resold.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'terms-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'TRANSPARENT POLICIES',
                            'title' => 'Review Our Privacy & Refund Commitments',
                            'text' => 'Have questions before enrolling? Reach out to our admissions support team anytime.',
                            'cta_text' => 'Read Refund & Return Policy',
                            'cta_url' => '/refund-policy',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],

            [
                'slug' => 'privacy-policy',
                'title' => 'Privacy Policy',
                'meta_title' => 'Privacy Policy | {site_name}',
                'meta_description' => 'Learn how {site_name} collects, protects, stores, and processes student account, payment proof, and learning progress data.',
                'meta_keywords' => '{site_name}, privacy policy, data protection, student privacy',
                'blocks' => [
                    [
                        'id' => 'privacy-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'DATA PROTECTION • UPDATED {year}',
                            'title' => 'Privacy Policy',
                            'subtitle' => 'How {site_name} collects, encrypts, uses, and safeguards your personal information, coursework submissions, and payment records.',
                            'cta_text' => 'Contact Privacy Desk',
                            'cta_url' => '/contact',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'privacy-pillars',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Our Privacy & Security Commitments',
                            'subtitle' => 'Security-by-design practices built into the {site_name} learning platform.',
                            'features' => [
                                ['title' => 'Zero Card Storage', 'desc' => 'Online card/UPI checkouts are processed directly by PCI-DSS compliant payment gateways—we never store raw card details.'],
                                ['title' => 'Private File Vaults', 'desc' => 'Uploaded payment proofs, assignment submissions, and private study files are stored outside public web directories behind authorization checks.'],
                                ['title' => 'No Third-Party Data Selling', 'desc' => 'We never sell, rent, or broker student emails, phone numbers, or learning activity to advertising networks.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'privacy-collection',
                        'type' => 'rich_text',
                        'data' => [
                            'title' => '1. Information We Collect & Why',
                            'text' => '<p><strong>Account & Profile Data:</strong> When you register or submit an admissions inquiry, {site_name} collects your name, email address, optional phone number, target career track, and consent timestamps to provision your Student Portal and communicate cohort updates.</p><ul><li><strong>Learning Telemetry:</strong> Lesson completions, assignment submissions, mentor feedback, project URLs, and earned certificate credentials are recorded so you can track progress and verify certificates.</li><li><strong>Billing & Receipts:</strong> Order IDs, receipt numbers, currency, transaction references, and uploaded offline transfer slips are retained for tax, accounting, and audit compliance.</li><li><strong>Security Logs:</strong> IP addresses and login audit entries help protect accounts against brute-force attacks and unauthorized access.</li></ul>',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'privacy-rights',
                        'type' => 'rich_text',
                        'data' => [
                            'title' => '2. Your Privacy Rights & Retention',
                            'text' => '<p>You may inspect and update your profile information anytime inside your Student Portal. You may also request export, correction, or deletion of personal records (subject to statutory billing retention requirements) by emailing <a href="mailto:{contact_email}">{contact_email}</a>.</p><p>Transactional emails (verification links, OTP login codes, paid invoices, certificate notifications, and abandoned cart reminders) are dispatched strictly in connection with your account activity and platform services.</p>',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'privacy-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Privacy & Data Safety FAQs',
                            'items' => [
                                ['question' => 'Who can see my assignment submissions and payment proofs?', 'answer' => 'Only you and authorized platform administrators/instructors reviewing your coursework or payment verification can access them via authenticated endpoints.'],
                                ['question' => 'How are passwords and OTPs protected?', 'answer' => 'Passwords and single-use OTPs are cryptographically hashed in the database and never stored in plaintext or exposed in client props.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'privacy-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'PRIVACY QUESTIONS?',
                            'title' => 'Need Data Access or Account Removal Assistance?',
                            'text' => 'Reach our support team anytime with your registered email address for verification.',
                            'cta_text' => 'Contact Support',
                            'cta_url' => '/contact',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],

            [
                'slug' => 'refund-policy',
                'title' => 'Refund & Return Policy',
                'meta_title' => 'Refund & Return Policy | {site_name}',
                'meta_description' => 'Transparent cohort tuition refund windows, course transfer options, and digital material return terms at {site_name}.',
                'meta_keywords' => '{site_name}, refund policy, return policy, tuition cancellation',
                'blocks' => [
                    [
                        'id' => 'refund-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'TUITION & REFUND GUARANTEE • {year}',
                            'title' => 'Refund & Return Policy',
                            'subtitle' => 'Fair, transparent guidelines for cohort cancellations, 7-day learning guarantee refunds, track transfers, and digital study material access.',
                            'cta_text' => 'Submit a Refund Request',
                            'cta_url' => '/contact',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'refund-summary-cards',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Refund & Transfer Overview',
                            'subtitle' => 'Designed to give students peace of mind when enrolling in live or self-paced tracks.',
                            'features' => [
                                ['title' => '7-Day Full Refund Window', 'desc' => 'Request a 100% refund within 7 calendar days of purchase provided less than 20% of lessons and no certificate have been completed.'],
                                ['title' => 'Free Cohort Deferral', 'desc' => 'Unable to continue this month? Transfer your active seat once to the next upcoming cohort batch at zero additional fee.'],
                                ['title' => '5–7 Business Day Settlement', 'desc' => 'Approved refunds return automatically to the original Razorpay payment method or verified bank account within 5–7 business days.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'refund-eligibility',
                        'type' => 'rich_text',
                        'data' => [
                            'title' => '1. Eligibility Criteria & Digital Course Returns',
                            'text' => '<p>Because LMS courses include immediate access to proprietary reading guides, downloadable starter archives, and live mentor sessions, return and refund eligibility follows clear milestones:</p><ul><li><strong>Eligible for 100% Refund:</strong> Written request submitted within <strong>7 days of enrollment payment</strong>, with <strong>fewer than 20% of course lessons completed</strong> and no certificate issued.</li><li><strong>Duplicate or Failed Debit:</strong> If an online transaction was debited twice or failed after payment capture, full reimbursement is processed immediately upon reconciliation.</li><li><strong>Non-Refundable Cases:</strong> Enrollments exceeding 7 calendar days, learners who have completed more than 20% of lessons or downloaded full capstone packs, or accounts suspended for code-of-conduct violations.</li></ul>',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'refund-process',
                        'type' => 'rich_text',
                        'data' => [
                            'title' => '2. How to Request a Refund or Track Switch',
                            'text' => '<p>To initiate a cancellation, refund, or batch transfer, send your <strong>Receipt Number</strong> (e.g., <code>C2W-PAY-...</code>) and registered email address via the <a href="/contact">Contact Admissions</a> page or email <a href="mailto:{contact_email}">{contact_email}</a>.</p><p>Our finance team reviews every request within <strong>2 business days</strong>. For offline NEFT/UPI payments, include verified bank refund details matching the original payer account.</p>',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'refund-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Refund & Cancellation FAQs',
                            'items' => [
                                ['question' => 'Can I switch from Data Science to Full Stack after enrolling?', 'answer' => 'Yes. Within the first 14 days of cohort start, Admissions can switch your active track cleanly to another program of equal value or adjust tuition difference.'],
                                ['question' => 'Are offline bank/UPI payments eligible for the 7-day refund policy?', 'answer' => 'Yes. Once your offline payment is verified and activated, the same 7-day / <20% lesson completion guarantee applies.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'refund-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'NEED ASSISTANCE?',
                            'title' => 'Talk to Admissions About Cohort Transfers or Refunds',
                            'text' => 'Share your payment receipt number and our team will assist within 2 business days.',
                            'cta_text' => 'Contact Admissions Team',
                            'cta_url' => '/contact',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],

            [
                'slug' => 'cookie-policy',
                'title' => 'Cookie Policy',
                'meta_title' => 'Cookie Policy | {site_name}',
                'meta_description' => 'Details on essential security cookies, session tokens, and optional analytics used on {site_name}.',
                'meta_keywords' => '{site_name}, cookie policy, session security, csrf protection',
                'blocks' => [
                    [
                        'id' => 'cookie-hero',
                        'type' => 'hero',
                        'data' => [
                            'badge' => 'COOKIES & SESSION SECURITY • {year}',
                            'title' => 'Cookie Policy',
                            'subtitle' => 'How {site_name} uses strictly necessary session, CSRF security, and preference cookies to keep your portal fast and secure.',
                            'styles' => $heroBannerStyle,
                        ],
                    ],
                    [
                        'id' => 'cookie-categories',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Types of Cookies We Use',
                            'features' => [
                                ['title' => 'Essential Auth & CSRF Cookies', 'desc' => 'HttpOnly session and XSRF-TOKEN cookies keep you signed in securely and prevent cross-site request forgery attacks.'],
                                ['title' => 'Pending Cart Continuity', 'desc' => 'Session state remembers selected courses when guests click Add to Cart before signing into the Student Portal.'],
                                ['title' => 'Optional Analytics', 'desc' => 'When configured by the site administrator, aggregate metrics measure page load reliability and learning guide reach.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'cookie-details',
                        'type' => 'rich_text',
                        'data' => [
                            'title' => 'Managing Browser Cookies',
                            'text' => '<p>You can clear or block cookies through your browser preferences at any time. Please note that disabling strictly necessary session cookies will prevent signing into the Student Portal or completing Razorpay/offline checkouts.</p><p>For questions about cookie governance, write to <a href="mailto:{contact_email}">{contact_email}</a>.</p>',
                            'styles' => $compactSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'cookie-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Cookie FAQs',
                            'items' => [
                                ['question' => 'Does {site_name} run third-party retargeting ad cookies?', 'answer' => 'No. We focus strictly on essential authentication security, cart continuity, and administrator-configured analytics.'],
                            ],
                            'styles' => $lightSectionStyle,
                        ],
                    ],
                    [
                        'id' => 'cookie-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'badge_text' => 'TRANSPARENCY',
                            'title' => 'Explore Our Complete Privacy Policy',
                            'text' => 'Learn how student coursework, credentials, and payment receipts are safeguarded.',
                            'cta_text' => 'Read Privacy Policy',
                            'cta_url' => '/privacy-policy',
                            'styles' => $ctaDarkStyle,
                        ],
                    ],
                ],
            ],
        ];

        foreach ($pages as $p) {
            Page::updateOrCreate(
                ['slug' => $p['slug']],
                [
                    'title' => $p['title'],
                    'blocks' => $p['blocks'],
                    'status' => 'published',
                    'meta_title' => $p['meta_title'] ?? null,
                    'meta_description' => $p['meta_description'] ?? null,
                    'meta_keywords' => $p['meta_keywords'] ?? null,
                ]
            );
        }
    }
}
