<?php

namespace Database\Seeders;

use App\Models\Menu;
use App\Models\Setting;
use App\Models\User;
use App\Support\LegalPages;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database for CODE2WORK.
     */
    public function run(): void
    {
        // ─── 1. Admin User ───────────────────────────────────────────────────
        $admin = User::updateOrCreate(
            ['email' => 'admin@code2work.io'],
            [
                'name' => 'CODE2WORK Admin',
                'password' => bcrypt('password'),
            ]
        );
        if (! $admin->is_admin) {
            $admin->is_admin = true;
            $admin->save();
        }

        // ─── 2. Navigation Menus (Streamlined Header + Rich Sub-Headers) ─────
        Menu::updateOrCreate(
            ['location' => 'header'],
            [
                'items' => [
                    ['label' => 'Home', 'url' => '/'],
                    [
                        'label' => 'Programs',
                        'url' => '/programs',
                        'children' => [
                            ['label' => 'Full Stack Development', 'url' => '/programs/full-stack-development', 'description' => '24-week React, Node, Java & SQL career track'],
                            ['label' => 'Data Science', 'url' => '/programs/data-science', 'description' => '20-week Python, ML & Applied AI track'],
                            ['label' => 'Pricing & Scholarships', 'url' => '/pricing-scholarships', 'description' => 'Tuition plans, 0% EMI & up to 40% merit aid'],
                        ],
                    ],
                    [
                        'label' => 'Experience',
                        'url' => '/learning-experience',
                        'children' => [
                            ['label' => 'How It Works', 'url' => '/learning-experience/how-it-works', 'description' => 'Weekly concept sprints & code reviews'],
                            ['label' => 'Live Projects', 'url' => '/learning-experience/live-projects', 'description' => 'Production codebases & team capstones'],
                            ['label' => 'Hybrid Learning', 'url' => '/learning-experience/hybrid-learning', 'description' => 'Live classes + flexible portal labs'],
                            ['label' => 'Mentors', 'url' => '/learning-experience/mentors', 'description' => 'Learn from senior engineers & data leads'],
                        ],
                    ],
                    [
                        'label' => 'Career Support',
                        'url' => '/career-support',
                        'children' => [
                            ['label' => 'Career Preparation', 'url' => '/career-support/career-preparation', 'description' => 'Mock interviews & system design prep'],
                            ['label' => 'Resume Building', 'url' => '/career-support/resume-building', 'description' => 'ATS resumes & GitHub portfolio polish'],
                            ['label' => 'Student Success Stories', 'url' => '/career-support/student-success-stories', 'description' => 'Verified alumni placements & outcomes'],
                        ],
                    ],
                    [
                        'label' => 'Resources',
                        'url' => '/learning-resources',
                        'children' => [
                            ['label' => 'Python', 'url' => '/learning-resources/python', 'description' => 'Backend scripting, Pandas & ML basics'],
                            ['label' => 'JavaScript', 'url' => '/learning-resources/javascript', 'description' => 'Modern ES6+, async patterns & Node.js'],
                            ['label' => 'React', 'url' => '/learning-resources/react', 'description' => 'Components, hooks & UI architecture'],
                            ['label' => 'Java', 'url' => '/learning-resources/java', 'description' => 'OOP, JVM & Spring Boot microservices'],
                            ['label' => 'SQL', 'url' => '/learning-resources/sql', 'description' => 'Joins, CTEs, indexing & analytics'],
                            ['label' => 'Data Science', 'url' => '/learning-resources/data-science', 'description' => 'Statistics, Scikit-learn & MLOps'],
                            ['label' => 'Engineering Blog', 'url' => '/blog', 'description' => 'Tutorials, guides & hiring insights'],
                            ['label' => 'Workshops & Demo Days', 'url' => '/events', 'description' => 'Free live technical clinics & showcases'],
                        ],
                    ],
                    [
                        'label' => 'About',
                        'url' => '/about',
                        'children' => [
                            ['label' => 'About Us', 'url' => '/about', 'description' => 'Our mission, team & academy values'],
                            ['label' => 'Pricing & Scholarships', 'url' => '/pricing-scholarships', 'description' => 'Tuition tiers & financial aid'],
                            ['label' => 'Contact Admissions', 'url' => '/contact', 'description' => 'Speak with an advisor within 24 hours'],
                        ],
                    ],
                ],
            ]
        );

        Menu::updateOrCreate(
            ['location' => 'footer'],
            [
                'items' => [
                    ['label' => 'Programs', 'url' => '/programs'],
                    ['label' => 'Full Stack Track', 'url' => '/programs/full-stack-development'],
                    ['label' => 'Data Science & AI', 'url' => '/programs/data-science'],
                    ['label' => 'Learning Resources', 'url' => '/learning-resources'],
                    ['label' => 'About Us', 'url' => '/about'],
                    ['label' => 'Contact', 'url' => '/contact'],
                ],
            ]
        );

        // ─── 3. Global CODE2WORK Settings ────────────────────────────────────
        $settings = [
            'site_name' => 'CODE2WORK',
            'site_tagline' => 'From Code to Career',
            'address' => '450 Mission Street, Suite 400, San Francisco, CA',
            'working_hours' => 'Mon – Sat: 9:00 AM – 7:00 PM',
            'footer_description' => '{site_name} equips aspiring engineers and data scientists with production coding skills, senior mentorship, and career placement support.',
            'footer_text' => '© {year} {site_name}. All Rights Reserved.',
            'default_meta_title' => '{site_name} | Code With Purpose. Launch Your Tech Career.',
            'default_meta_description' => 'Industry-aligned Full Stack Development and Data Science programs with live projects, hybrid mentorship, and career support.',
            'default_meta_keywords' => '{site_name}, coding bootcamp, full stack development, data science, python, javascript, react, java, sql',
            'facebook_link' => 'https://facebook.com/code2work',
            'instagram_link' => 'https://instagram.com/code2work',
            'linkedin_link' => 'https://linkedin.com/company/code2work',
            'youtube_link' => 'https://youtube.com/@code2work',
            'twitter_link' => 'https://x.com/code2work',
            'contact_email' => 'admissions@code2work.io',
            'contact_phone' => '+1 (800) 555-0248',
            'site_theme' => 'light',
            'primary_color' => '#ff0000',
            'global_text_color' => '#000000',
            'global_heading_color' => '#000000',
            'global_button_bg' => '#ff0000',
            'global_button_text' => '#ffffff',
            'global_bg_color' => '#ffffff',
            'h1_size' => '2.75rem',
            'h2_size' => '2rem',
            'h3_size' => '1.45rem',
            'h4_size' => '1.2rem',
            'h5_size' => '1.05rem',
            'h6_size' => '0.95rem',
            'registration_open' => '1',
            'allow_student_self_enroll' => '0',
            'maintenance_mode' => '0',
            'max_login_attempts' => '5',
            'lockout_duration_minutes' => '15',
            'enable_honeypot_bot_trap' => '1',
            'enable_mobile_otp_login' => '0',
            'enable_email_otp_login' => '0',
            'require_email_verification' => '0',
            'enable_terms_page' => '1',
            'enable_privacy_page' => '1',
            'enable_refund_page' => '1',
            'enable_cookie_page' => '1',
            // SMTP Settings (consistent smtp_* keys)
            'smtp_host' => 'sandbox.smtp.mailtrap.io',
            'smtp_port' => '2525',
            'smtp_username' => '',
            'smtp_password' => '',
            'smtp_encryption' => 'tls',
            'smtp_from_email' => 'no-reply@code2work.io',
            'smtp_from_name' => 'CODE2WORK',
            // Payment Gateway Defaults
            'payment_currency' => 'INR',
            'razorpay_enabled' => '0',
            'razorpay_mode' => 'test',
            'razorpay_key_id' => '',
            'razorpay_key_secret' => '',
            'razorpay_webhook_secret' => '',
            'offline_payment_enabled' => '1',
            'offline_payment_title' => 'Offline Bank Transfer / UPI Verification',
            'offline_payment_instructions' => "Transfer your cohort tuition via NEFT/IMPS or UPI:\n• Bank: HDFC Bank — {site_name} Education Pvt Ltd\n• Account No: 50200084719201 | IFSC: HDFC0000498\n• UPI ID: admissions@code2work.io\nEnter the UTR/Reference number below and upload a screenshot so our admissions team can verify and activate your course.",
            'offline_require_proof' => '0',
        ];

        foreach ($settings as $k => $v) {
            Setting::updateOrCreate(['key' => $k], ['value' => $v]);
        }

        // Clear caches after seeding
        cache()->forget('public_settings');
        cache()->forget('global_settings');
        cache()->forget('global_menus');
        cache()->forget('maintenance_mode_flag');
        cache()->forget('security_auth_settings');
        LegalPages::forgetCache();

        // ─── 4. Seed All CODE2WORK Pages, Courses, Materials, Blog & Student Data ──
        $this->call([
            Code2WorkPagesSeeder::class,
            Code2WorkLmsSeeder::class,
        ]);
    }
}
