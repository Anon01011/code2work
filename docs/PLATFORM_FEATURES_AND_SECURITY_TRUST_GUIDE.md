# CODE2WORK — Complete Platform Features, Security Architecture & Trust Guide

**Prepared For:** Client & Stakeholder Review  
**Platform Version:** Laravel 13 (`PHP 8.3`) + Inertia.js v2 + React 18 + Vite 8  
**Last Verified:** December 18, 2026 (`57 PHPUnit tests / 793 assertions passing`; production `npm audit --omit=dev` = `0 vulnerabilities`)

---

## 1. Executive Summary

**CODE2WORK** is an all-in-one **CMS, Learning Management System (LMS), Student Portal, E-Commerce Checkout, Abandoned Cart Recovery, and Certificate Credential Platform** built specifically for coding academies, training institutes, and cohort-based education businesses.

Rather than stitching together separate tools for marketing pages, student learning, payments, and certificates, CODE2WORK unifies the entire student lifecycle inside one secure application:

1. **Attract & Convert Leads:** Public website, interactive course catalog, SEO suite, blog, workshops, and course enrollment inquiry forms with automated admin email notifications.
2. **Sell & Recover Enrollments:** Built-in **Course Cart**, **Razorpay Online Checkout**, **Offline Bank/UPI Verification**, printable receipts, and an **Admin Abandoned Cart & Checkout Recovery Pipeline**.
3. **Deliver Structured Learning:** Full **Student Classroom & Lesson Player**, private downloadable study packs, written/link/file assignments, mentor grading, capstone project tracking, and analytics.
4. **Reward & Certify Graduates:** Automated **100-template Certificate Studio** that mints verifiable completion credentials when students finish courses or receive advisor approval.

---

## 2. Complete Platform Features (Module-by-Module)

### A. Visual CMS & Elementor-Style Page Builder
- **27 Pre-Seeded Public & Template Pages:** Includes `Home`, `Programs`, individual course pages (`Full Stack Development`, `Data Science`), `Learning Experience` (+ 4 sub-pages), `Career Support` (+ 3 sub-pages), `Learning Resources` (+ 6 coding language/track labs), `Pricing & Scholarships`, `About`, `Blog`, `Workshops / Events`, `Contact`, plus global `Header` and `Footer` templates.
- **Unlimited Dynamic Pages & Soft-Delete Trash:** Create custom single or nested URL pages (`/admin/pages/create`), save drafts without overwriting live published content (`draft_blocks` vs live `blocks`), trash non-core pages, restore them, or permanently delete them.
- **51 Drag-and-Drop Page Builder Widgets across 12 Categories** (`resources/js/Pages/Admin/PageEdit.jsx` & `BlockRenderer.jsx`):
  - **LMS & Academy (11):** LMS Hero & Portal Preview, Interactive LMS Student Journey, Course Enroll / Advisor Modal Button, Live LMS Courses Grid, Program Syllabus Spotlight, Interactive Code & Material Lab, Learning Resource Tracks, Curriculum Syllabus, Mentors & Faculty Grid, Tuition & Scholarships, Live Blog Articles Feed.
  - **Layout (6):** Section Container, Hero Banner, Hero Split (Image + Content), Rich Text, Features Grid, CTA Banner.
  - **Academy & Cohort Specialized (4):** Cohort Agenda Timeline, Program Tracks Grid, Hiring Partners, Campus & Labs Showcase.
  - **Basic (6):** Slider, Button, Image, Icon Box, Divider, Spacer.
  - **Content & Social (6):** Tabs, Counter, FAQ Accordion, Brand Guidelines Grid, Testimonials, Social Links.
  - **Media & Dynamic Feeds (5):** Photo Gallery, Video Embed (YouTube/Vimeo host-validated), Events Feed, Contact Info + Inline Form, Portfolio/Events List.
  - **Commerce, Navigation & Branding (13):** Pricing Plans, Site Logo Branding, Navigation Menu, Footer Copyright Bar (auto-updating dynamic year `{year}`), Brand Identity Grid, Tone of Voice Guide, Brand Mockups Showcase, Brand Story Quadrants, Instagram Grid Style, Presentation Slide, Project Proposal Layout, Email Signature Card, Portfolio Selected Work.
- **Elementor-Grade Controls:** Per-section background color, background image + opacity slider, background overlay color + opacity + auto light/dark text contrast calculation, spacing/padding controls, Undo/Redo edit history, JSON/block duplication, and live **Desktop / Tablet / Mobile** responsive preview inside the editor.
- **Drag-and-Drop Menu Editor (`/admin/menus`):** Visual menu builder supporting nested multi-level dropdown sub-menus for `header` and compact `footer` navigation.

### B. Learning Management System (LMS) — Admin Controls (`/admin/lms/*`)
- **Students Directory, Inquiry-to-Enrollment & Progress Hub:**
  - Create, view, edit, search, filter (`All`, `Enrolled`, `Unassigned`), and delete student accounts (`is_admin = false` strictly enforced).
  - Unenrolled admissions leads from Contact Inquiries appear directly with **"Create & Enroll"** or **"Assign Course"** pre-filled actions, automatically linking inquiries to converted student accounts.
  - Full Student Detail Profile showing enrolled courses, lesson/material completion breakdown, assignment scores, capstone projects, payment history, and issued certificates.
- **Courses Manager & Dynamic Course Hub (`/admin/lms/courses`):**
  - Full course CRUD with Title, Slug, Category, Difficulty Level, Duration, Tuition Pricing (`price`, `discount_price`, `is_free`), Thumbnail via Media Picker, Syllabus Modules, Certificate Template mapping, and `Published`/`Draft` status.
  - Quick **`+` Modals** inline in Course Form to add new **Course Categories**, **Difficulty Levels**, and **Course Durations** without leaving the page.
  - **Interactive Lesson Curriculum Builder:** Add `reading`, `video`, `lab`, or `link` lessons inside modules, reorder with up/down controls, attach Learning Materials, toggle published status, and auto-sync total lesson counts across enrolled students.
- **Instructors & Categories Management:** Manage faculty profiles (name, title, company, specialties, bio, avatar, LinkedIn/GitHub links, active status), assign lead instructors to courses (auto-syncing faculty names), and organize Course Categories (`/admin/lms/categories`).
- **Course Materials (`/admin/lms/materials`):** Conditional 3-mode resource delivery:
  1. **External URL / Reference**
  2. **Written Reading Guide** (rendered in-app)
  3. **Private Downloadable File** (`pdf`, `doc`, `docx`, `ppt`, `pptx`, `xls`, `xlsx`, `csv`, `txt`, `md`, `zip`, `json`, `ipynb`, max 15 MB) stored securely outside `public/`.
- **Assignments, Submissions Grading & Project Reviews (`/admin/lms/assignments`):**
  - Conditional starter resource modes (`Written Brief`, `Starter Link`, or `Private Downloadable Starter Pack`).
  - View student submissions (URL + private file download), assign numeric grades (`0..max_score`) with mentor feedback, and review Student Capstone Projects (`in_progress`, `submitted`, `approved`, completion %, feedback).

### C. Payments, Course Cart & Abandoned Checkout Recovery
- **Dual Payment Gateways (`/admin/settings` → Payments):**
  - **Razorpay Online Checkout (`Test` & `Live` modes):** Supports Cards, UPI, NetBanking with instant automated enrollment unlocking once server signature verification succeeds.
  - **Offline Manual Verification (`Bank Transfer / NEFT / UPI`):** Customizable instructions, student transaction reference submission, optional/required payment receipt proof upload (`jpg`, `jpeg`, `png`, `webp`, `pdf` stored privately), and Admin Approve / Reject queue.
  - **Direct Manual Ledger Entry (`/admin/lms/payments`):** Admins can record cash/wire payments directly and immediately activate enrollment.
  - **Multi-Currency Support:** Configurable currency (`INR`, `USD`, `EUR`, `GBP`, `AUD`, `CAD`, `SGD`, `AED`).
- **Course Cart & Abandoned Checkout Pipeline:**
  - **Public & Portal "Add to Cart":** Students can add courses directly from public program pages or the Student Catalog. If a guest visitor clicks **Add to Cart**, their selected course is held in session through Login or Registration and automatically added to `/student/cart` once authenticated.
  - **Live Stage Tracking (`CourseCartItem`):** Every cart & checkout journey is tracked across `in_cart` → `checkout_started` → `payment_abandoned` | `converted` | `removed`, capturing gateway failure/dismissal reasons and pricing snapshots.
  - **Admin Abandoned Carts Dashboard (`/admin/lms/cart-checkouts`):** KPI cards (`Saved in Cart`, `Checkout Started`, `Abandoned Payments`, `Converted / Recovered`, `Unrecovered Value`), stage & follow-up filters, student contact details, admissions follow-up status (`pending`, `contacted`, `recovered`, `closed`) + internal notes, and **one-click Admin Enrollment Conversion**.

### D. Certificate Studio & Credential Engine (`/admin/lms/certificates`)
- **100 Pre-Seeded Certificate Templates** across **12 Distinct Layout Styles** (`classic_gold`, `parchment_scroll`, `tech_matrix`, `sidebar_ribbon`, `neural_mesh`, `academic_crest`, `blueprint_grid`, `geometric_corner`, `swiss_minimal`, `gradient_ribbon`, `laurel_frame`, `monochrome_seal`).
- **Full Template Customizer:** Edit background/surface/primary/accent/text colors, font stacks (`serif`, `sans`, `editorial`, `mono`), border styles (`double`, `solid`, `ornate`, `minimal`, `blueprint`, `gradient`, `dashed`), issuer header, seal copy, dual signatory names/titles, and metadata toggles (code, date, duration, cohort, seal).
- **Automated & Custom Issuance:** Automatically resolves a course's assigned template (or category match / academy default) and awards a unique `C2W-...` credential code when a student completes 100% of lessons (`LmsProgressService`), or lets Admins issue/customize/revoke certificates manually (`StudentShow`).
- **Print-Ready Rendering:** Dedicated landscape print CSS prevents page clipping in Admin & Student browser print/PDF export.

### E. Student Learning Portal (`/student/*`)
- **Student Dashboard (`/student`):** KPI overview cards, active course progress bars, assignment queue, and recent project snapshot.
- **My Courses & Interactive Course Classroom (`/student/courses/{id}`):** Module-organized lesson sidebar, rich lesson content viewer, host-validated YouTube/Vimeo embeds, attached materials & assignments tabs, and **"Mark Complete & Next Lesson"** with live percentage recalculation.
- **Course Cart (`/student/cart`) & Checkout (`/student/courses/{id}/checkout`):** Live cart badge in header/sidebar, resume abandoned payments, Razorpay modal, or Offline Proof upload.
- **Assignments & Portfolio Projects:** Submit GitHub/PR URLs or solution files (up to 10 MB), track mentor grades/feedback, and showcase Capstone Projects (`repo_url`, `live_url`, tech stack, completion %).
- **Materials, Progress Analytics, Certificates & Payment Receipts:** Search/filter enrolled study materials, view score averages & lesson completion metrics, view/print earned certificates, and download/print itemized payment receipts.

### F. Content, Marketing, SEO & Site Settings
- **Blog CMS & Categories (`/admin/blog`, `/blog`):** Dynamic categories, cover artwork upload or URL, Markdown-style article renderer (headings, code blocks, quotes, lists, safe links), featured post highlighting, reading-time calculator, and tag filtering.
- **Branded Student Email Suite (`StudentMailService`):** Automated responsive transactional emails synced to your live Admin brand/color/SMTP settings: Payment Invoice & Receipt (auto-sent on Razorpay verify/webhook, offline approval, manual entry + Admin resend), Abandoned Cart Recovery Reminders, Course Completion & Certificate Awarded emails (+ Admin resend), Branded Forgot Password & Email Verification emails, and Mobile Login OTP notifications.
- **Mobile Number + OTP Student Login (Admin-Togglable):** Optional student-only passwordless login via Mobile + 6-digit OTP (`email`, `sms_webhook`, or `email_and_webhook` channels), configurable 3–30 min expiry, SSRF-guarded webhook delivery, 45-second cooldown, and 5-attempt challenge invalidation.
- **Dynamic White-Label Branding & Auth UX:** Single-source-of-truth `site_name` in Admin Settings updates page titles, Open Graph metadata, public headers/footers, Student & Admin portals, emails, and certificate issuers automatically; login and registration forms include accessible show/hide password toggles, live confirmation matching, and a real-time password strength checklist aligned with server validation.
- **Workshops & Demo Days (`/admin/events`, `/events`):** Schedule events, upload photo/video galleries, collect pass/seat RSVPs into the Inquiries Inbox, and search public listings.
- **Contact Inquiries Inbox & Automated Email Notifications (`/admin/inquiries`):** Inbox workspace with read/unread tracking, direct conversion to student enrollment, and automated SMTP alerts via `InquiryNotificationService`.
- **Media Library (`/admin/media`):** Reusable visual asset picker modal across Settings, Courses, Blog, Events, and Page Builder.
- **Technical SEO & Sitemap Suite (`/admin/seo`):** One-click `sitemap.xml` generation, live `robots.txt` editor, Open Graph/Twitter card tags, canonical URLs, Google Analytics 4 + Search Console/Bing verification, IndexNow ping, and automatic `noindex, nofollow` on admin/student/checkout/auth pages.
- **Global Appearance & System Controls (`/admin/settings`):** 5 one-click color presets (including Red/Black default & Obsidian Dark Mode), custom CSS variables injected runtime via `ThemeProvider` & `app.blade.php`, H1–H6 typography sizes, Maintenance Mode (`503`), open/closed student registration toggle, self-enrollment toggle, and SMTP test mailer.

---

## 3. Security Architecture: What We Built & How We Keep It Secure

| Security Domain | Controls Implemented in CODE2WORK |
| :--- | :--- |
| **Role Separation & Access Control (RBAC)** | Dedicated `AdminMiddleware` on all `/admin/*` routes (`403` for students); separate `/login` (rejects admins) vs `/admin/login` (rejects non-admins); student profile/enrollment/project/checkout routes explicitly reject `is_admin` mutations (`403`). |
| **Stealth Admin Protection (`ProtectAdminUrl`)** | Supports configuring a secret custom admin URL slug (`custom_admin_slug` blocking default `/admin*` with `404` and reserving system paths) plus an optional `admin_login_key` verified using constant-time HMAC-SHA256 (`hash_equals`), stored in an `HttpOnly`, `SameSite=Lax` cookie, with automatic `?secret=` query stripping on GET requests so secrets never leak in referrer headers or browser history. |
| **IDOR (Object-Level Ownership) Protection** | Every student endpoint (`showCourse`, `toggleLesson`, `updateProject`, `downloadAssignment`, `downloadMaterial`, `downloadSubmission`, `downloadStudentProof`, `showCertificate`, `verifyRazorpay`, `markRazorpayFailed`, `StudentCartController::destroy`) strictly checks `user_id === Auth::id()` and/or verified active `Enrollment` on the server—returning `403` or `404` on cross-user IDs. |
| **Server-Authoritative Payments & Webhooks** | Course tuition amounts (`effective_price`) are computed exclusively on the server (never read from client forms). Razorpay orders use `Http::withBasicAuth(...)` to `api.razorpay.com`. Callback verification (`verifyRazorpay`) and webhook reconciliation (`razorpayWebhook`) verify HMAC-SHA256 signatures in constant time (`hash_equals`), check for cross-payment `gateway_payment_id` replay, verify `status === 'captured'`, `currency`, and `amount`, and execute inside `DB::transaction()` with `lockForUpdate()` row locking to prevent race conditions. |
| **Anti-Tampering Academic Progress (`LmsProgressService`)** | Progress percentages and `C2W-...` completion certificates cannot be forged by client payloads: courses with structured lessons recalculate strictly from `LessonProgress` records, returning `422` to legacy manual progress overrides and capping non-lesson legacy updates below 100%. |
| **Private File Vault (`LmsFileService`)** | Downloadable course materials, assignment briefs, student assignment files, and offline payment proofs are stored outside web root on Laravel's private `local` disk (`storage/app/private/lms/*`) with CSPRNG UUID filenames, extension + MIME allowlists (excluding `.svg` everywhere to block embedded script XSS), path traversal normalization guards (`isSafeVaultPath`), `X-Content-Type-Options: nosniff`, `Cache-Control: private, no-store`, and `Content-Disposition: attachment`. |
| **Brute-Force, Bot & Firewall Protection (`LoginRequest`, `AdminSecurityController`)** | Configurable login lockout (`max_login_attempts`, `lockout_duration_minutes`) using Laravel `RateLimiter`; honeypot `website` field placed cleanly for password manager compatibility while trapping bots; `throttle` rate-limiting across login, registration, inquiries, newsletter, RSVP, cart adds, Razorpay orders/webhooks, and downloads; real-time `LoginAttempt` audit logs with GeoIP lookup (restricted to validated public non-private/non-reserved IPs) and persistent IP blocking (`BlockedIp`). |
| **Password Security (`StrongPasswordNotEmail`)** | Custom validation rule enforced across registration, password reset, student creation/update, profile password change, and admin creation/reset: requires ≥8 chars, uppercase + lowercase + number + symbol, rejects common passwords, and rejects passwords equal to or containing the account email or username (`>= 4` chars). Stored via Laravel's bcrypt `hashed` cast. |
| **Secret Isolation & Model Field Hiding** | `HandleInertiaRequests` enforces a strict `PUBLIC_SETTING_ALLOWLIST` so SMTP passwords, `razorpay_key_secret`, `razorpay_webhook_secret`, and `admin_login_key` never enter client bundles or public Inertia JSON. `AdminSettingController` masks saved secrets cleanly in UI responses. `Payment` hides `proof_path`, `gateway_signature`, and `meta`; `LearningMaterial`, `Assignment`, and `AssignmentSubmission` hide private file paths; `User` hides `password` and `remember_token`; `PublicController` never exposes private `LearningMaterial` URLs/content or instructor phone/email addresses. |
| **XSS, Scheme & SQL Injection Prevention** | CMS HTML blocks sanitized with `DOMPurify` (`FORBID_SCRIPTS: true`, `ALLOW_UNKNOWN_PROTOCOLS: false`); `AdminPageController::sanitizeBlocksPayload()` strips `javascript:` / `vbscript:` / `data:text/html` URIs and CSS injection tokens before save; `safeUrl` / `safeHttpUrl` + strict hostname-parsed `safeVideoEmbedUrl` guard all links and video iframes; `SqlHelper::escapeLike()` escapes `%`, `_`, and `\` across search queries; Blade/Twig outputs auto-escape with zero raw `{!! !!}` tags. |
| **HTTP Security Headers & Session Hardening** | `SecurityHeaders` middleware injects `Content-Security-Policy` (`object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'self'`), `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (restricting sensors while allowing Razorpay payment sheets), and `Strict-Transport-Security` over HTTPS. All state-changing routes enforce Laravel CSRF verification (with signed webhook exemption solely on `payments/razorpay/webhook`). |

---

## 4. Why Clients Can Trust This Software

1. **Zero-Trust Server Verification on Money & Credentials:** Prices, payment signatures, webhook amounts, course access, lesson completion, and certificates are **never trusted from browser payloads**. Financial state changes and enrollment unlocks run inside database transactions with pessimistic row locks (`lockForUpdate()`).
2. **Confidential Data Stays Off Public Endpoints:** Payment proofs, starter files, and student submissions sit in a non-public storage directory served only through authenticated ownership checks. Secret keys (`razorpay_key_secret`, `smtp_password`, webhook secrets) are blocked by an explicit server allowlist from ever reaching public browser props.
3. **Auditability & Accountability Out of the Box:** Admins can inspect failed logins, bot traps, IP blocks, payment receipts, offline proof files, student submissions, and abandoned cart journeys—giving operational transparency for both admissions teams and compliance reviews.
4. **Clean, Industry-Standard Stack (No Lock-In or Obfuscation):** Built strictly on official Laravel 13, Inertia.js v2, React 18, Eloquent ORM, and standard relational migrations—making the codebase straightforward for any experienced engineering team to audit, maintain, host, or extend.
5. **Verified by Automated Regression Tests & Continuous Hardening:**
   - **3 Security & Functional Hardening Passes** documented in [SECURITY_AUDIT_AND_HARDENING.md](file:///c:/Ketan/projects/lumira/docs/SECURITY_AUDIT_AND_HARDENING.md), covering custom admin stealth slugs (`/{adminSlug}` & post-logout continuity), transactional email escaping, Mobile OTP hashing/SSRF/rate-limit controls, IDOR boundaries, Razorpay signature/webhook verification, abandoned cart tracking, and dynamic branding/password policy parity.
   - **Zero Known Production JS Vulnerabilities:** Verified cleanly via `npm audit --omit=dev` alongside Vite production bundle compilation (`npm run build`) and automated Laravel PHPUnit feature tests.

---

## 5. Production Deployment & Shared Responsibility Note

Software security is strongest when paired with sound infrastructure hygiene. Before going live with real students and real payments, verify your hosting configuration:
- Set `.env`: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://yourdomain.com`, `SESSION_SECURE_COOKIE=true`, `SESSION_ENCRYPT=true`.
- Rotate any initial seeded administrator credentials and configure a custom `custom_admin_slug` + `admin_login_key` inside **Admin → Settings → Security**.
- Configure live Razorpay keys & Webhook URL (`https://yourdomain.com/payments/razorpay/webhook`) over HTTPS and perform one live end-to-end ₹1 test checkout + refund verification in your production environment.
- Schedule regular server maintenance (`composer update` / dev dependency patching) and automated encrypted off-site backups of your database and `storage/app/private/lms/`.
