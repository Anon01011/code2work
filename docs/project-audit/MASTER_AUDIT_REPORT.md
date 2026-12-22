# CODE2WORK — Master Application Audit Report

**Audit Date:** 2026-12-22  
**Workspace:** `c:\Ketan\projects\lumira`  
**Latest Inspected Commit:** `8328fe8` (`feat: add SEO manager controller, layout, and UI components`)  
**Audit Mode:** Read-only code review, architectural mapping, dependency & build inspection, and non-destructive PHPUnit test verification (no application source files modified).

---

## 1. Executive Summary

CODE2WORK is a unified **Content Management System (CMS)**, **Learning Management System (LMS)**, **Student Learning Portal**, **Payment & Abandoned Cart Recovery Engine**, and **Certificate Credential Platform**. Built on **Laravel 13 (`13.21.1`) / PHP `8.3.28`** with **Inertia.js v2** and **React 18**, the application exhibits mature domain functionality across visual page building (51 widgets across 12 categories), structured lesson delivery, dual payment gateways (Razorpay + Offline Bank/UPI), dynamic site branding, and multi-channel OTP authentication.

All **80 PHPUnit tests (1,364 assertions)** passed across two sequential execution batches, all PHP source files passed `php -l` syntax checks cleanly, and `npm run build` produced a clean Vite `8.1.5` production client bundle.

However, deep code inspection uncovered **12 confirmed bugs (`BUG-001`–`BUG-012`) + 1 suspected issue (`SUSP-001`)**, **12 security findings (`SEC-001`–`SEC-012`)**, **8 performance & database issues (`PERF-001`–`PERF-008`)**, and **8 UI/UX defects (`UX-001`–`UX-008`)**—including **two Critical/High runtime breaks (`BUG-001`, `BUG-002`)** where transactional student emails and the in-app Reading Guide modal send numeric IDs to opaque-key endpoints, resulting in guaranteed `404` errors, plus **critical outdated framework/NPM advisories (`SEC-012`)**, plaintext third-party secret storage (`SEC-002`), unlinked `public/storage` in the inspected workspace (`BUG-004`), and missing Razorpay webhook exemption during Maintenance Mode (`BUG-003`).

---

## 2. Verified Technology Stack

| Layer | Declared Constraint (`composer.json` / `package.json`) | Verified Runtime / Installed (`php artisan about` / CLI) |
|---|---|---|
| **Language / Runtime** | PHP `^8.3` | PHP `8.3.28` |
| **Backend Framework** | `laravel/framework` `^13.8`, `laravel/breeze` `^2.4`, `laravel/sanctum` `^4.0`, `tightenco/ziggy` `^2.0` | Laravel `13.21.1` |
| **SSR / SPA Bridge** | `inertiajs/inertia-laravel` `^2.0`, `@inertiajs/react` `^2.0.0` | Inertia v2 protocol (`HandleInertiaRequests`) |
| **Frontend Framework** | `react` `^18.2.0`, `react-dom` `^18.2.0`, `lucide-react` `^1.26.0`, `dompurify` `^3.4.12`, `@headlessui/react` `^2.0.0` | React `18.x` |
| **Build Tool & Styling** | `vite` `^8.0.0`, `@vitejs/plugin-react` `^6.0.0`, `tailwindcss` `^3.2.1`, `@tailwindcss/vite` `^4.0.0` | Vite `8.1.5` (custom CSS in `resources/css/app.css` + runtime CSS vars in `ThemeProvider.jsx`) |
| **Database** | Configured for SQLite (local/test) & MySQL (`config/database.php`) | Active local connection: `sqlite` (`phpunit.xml` uses `:memory:`) |
| **Testing** | `phpunit/phpunit` `^12.5.12` | PHPUnit 12 (`80 tests / 1,364 assertions` passing) |

---

## 3. Application Architecture Overview

### 3.1 Request Flow Pattern
`Browser / React Page -> Inertia / Axios Request -> Laravel Middleware Stack -> Route -> Controller -> Service / Support Class -> Eloquent Model -> SQLite/MySQL -> Inertia Props / JSON / Binary Stream`

- **Middleware Stack (`bootstrap/app.php`):** Global `SecurityHeaders`, `CheckMaintenanceMode`, `HandleInertiaRequests` (sets `$middleware->priority` so `ProtectAdminUrl` runs before `Authenticate`). Route aliases: `admin` (`AdminMiddleware`), `email.verified.optional` (`EnsureEmailVerifiedWhenEnabled`). CSRF verification is exempted solely for `payments/razorpay/webhook`.
- **Route Topology (`routes/web.php`, `routes/auth.php`, `203` total routes):**
  - **Public CMS & Catalog:** `/`, `/programs/{slug?}`, `/learning-experience/{slug?}`, `/career-support/{slug?}`, `/learning-resources/{slug?}`, `/pricing-scholarships`, `/about`, `/blog/{slug?}`, `/events/{slug?}`, `/contact`, `/robots.txt`, `/sitemap.xml`, plus catch-all `/{slug}` (`PublicController::dynamicPage`).
  - **Student Portal (`/student/*`):** Dashboard, courses catalog, interactive `CoursePlayer`, course cart & recovery, Razorpay & offline checkout, payment receipts, assignments/submissions, capstone projects, materials library, progress analytics, certificate viewer, profile/password.
  - **Admin Panel (`/admin/*` or `/{custom_admin_slug}/*`):** Analytics dashboard, students CRUD & inquiry conversion, courses/lessons/categories/instructors/materials/assignments/projects, payment ledger & manual verification, abandoned cart recovery, 100+ template certificate studio, CMS page builder, drag-and-drop menus, blog & categories, workshops/events, inquiries inbox, media library, technical SEO, security/login/audit logs, admin profiles, and global settings.
- **Opaque Identifier Layer (`app/Support/OpaqueId.php`, `app/Models/Concerns/HasOpaqueRouteKey.php`):** Most URL parameters (`user`, `course`, `lesson`, `material`, `assignment`, `submission`, `project`, `certificate`, `certificate_template`, `payment`, `cart`, `page`, `event`, `blog_post`, `blog_category`, `instructor`, `course_category`, `menu`, `inquiry`) use 22-character HMAC-SHA256 + XOR-obfuscated `route_key` tokens instead of raw sequential primary keys.
- **Absence of Policies/Repositories/Queues:** No `app/Policies/`, `app/Repositories/`, `app/Events/`, `app/Jobs/`, or `app/Console/Commands/` directories exist. Authorization lives inline in middleware and controllers; emails and external GeoIP calls execute synchronously during web requests.

---

## 4. Workspace Inspection Coverage Summary

- **Inspected Completely / Substantially:** `bootstrap/app.php`, `routes/web.php`, `routes/auth.php`, `config/*`, `app/Http/Middleware/*`, `app/Http/Controllers/*` (all 22 Admin/Student/Public/Payment controllers + Auth controllers), `app/Services/*`, `app/Support/*`, `app/Rules/*`, `app/Mail/*`, `app/Models/*`, `app/Providers/AppServiceProvider.php`, `resources/views/app.blade.php`, `resources/views/emails/*`, core `database/migrations/*`, `database/seeders/DatabaseSeeder.php`, key frontend layouts & pages (`AdminLayout.jsx`, `StudentLayout.jsx`, `PublicLayout.jsx`, `GuestLayout.jsx`, `Admin/Dashboard.jsx`, `Admin/Settings.jsx`, `Admin/SeoManager.jsx`, `Admin/PagesList.jsx`, `Admin/PageEdit.jsx`, `Admin/BlogForm.jsx`, `Admin/InquiriesList.jsx`, `Admin/AdminProfile.jsx`, `Admin/Lms/*`, `Student/*`, `Auth/*`, `Public/*`, `Errors/*`), prior audit docs (`docs/*`, `lms_audit_report.md`, `security_audit.md`).
- **Automated Checks Executed:** `php -l` (0 syntax errors), `php artisan route:list`, `php artisan about`, `npm run build` (clean build in 10.86s), `composer audit --format=json` (107 advisories across 14 packages), `npm audit --json` (11 advisories across 271 packages), and full PHPUnit suite (`80 tests, 1,364 assertions` passing across Batch 1 & Batch 2).
- **Partially / Scan-Only Areas:** Line-by-line inspection of all 5,638 lines of `PageEdit.jsx`, all 5,336 lines of `BlockRenderer.jsx`, seed data arrays in `Code2WorkPagesSeeder.php` / `CertificateTemplateSeeder.php` / `Code2WorkLmsSeeder.php`, and live MySQL/Razorpay/SMTP runtime execution (see [AUDIT_COVERAGE_AND_UNVERIFIED_ITEMS.md](./AUDIT_COVERAGE_AND_UNVERIFIED_ITEMS.md)).

---

## 5. Summary of Findings by Severity

### Critical Findings
1. **[BUG-001] Broken Links in Payment Invoice & Certificate Completion Emails:** [payment-invoice.blade.php](file:///c:/Ketan/projects/lumira/resources/views/emails/payment-invoice.blade.php#L74) links to `/student/courses/{$payment->course_id}` and [course-completed-certificate.blade.php](file:///c:/Ketan/projects/lumira/resources/views/emails/course-completed-certificate.blade.php#L14) links to `/student/certificates/{$certificate->id}` using raw integers, which trigger guaranteed `404` errors against `OpaqueId::decode()` ([OpaqueId.php](file:///c:/Ketan/projects/lumira/app/Support/OpaqueId.php#L29)).
2. **[SEC-012] Outdated Dependencies with Critical/High Advisories:** `composer audit` reports **107 advisories across 14 PHP packages**, including a Critical auth bypass (`CVE-2026-114509` on `laravel/framework <13.27.0`; installed `13.21.1`) and High DoS advisories (`CVE-2026-142610`, `CVE-2026-142612`). `npm audit` reports **11 vulnerabilities** (3 Critical: `vite` `8.0.0-8.1.6`, `concurrently`, `shell-quote`; 4 High: `axios`, `follow-redirects`, `nanoid`, `source-map-js`).

### High-Priority Findings
- **[BUG-002]** Student Reading Guide modal in [Materials.jsx](file:///c:/Ketan/projects/lumira/resources/js/Pages/Student/Materials.jsx#L68) calls `/student/materials/${readingItem.id}/toggle` with raw `.id` instead of `.route_key`, causing `404`.
- **[BUG-003]** [CheckMaintenanceMode.php](file:///c:/Ketan/projects/lumira/app/Http/Middleware/CheckMaintenanceMode.php#L36-L45) does not exempt `payments/razorpay/webhook` or `verify-email*`, causing incoming Razorpay webhooks to fail with HTTP `503` while maintenance mode is active.
- **[BUG-004]** Missing `public/storage` symlink (`php artisan about` -> `NOT LINKED`) breaks public disk images (`/storage/logos/*`, `/storage/events/*`, course thumbnails).
- **[BUG-005]** Undefined CSS variable `--accent-soft-bg` in [Settings.jsx](file:///c:/Ketan/projects/lumira/resources/js/Pages/Admin/Settings.jsx#L276), [Student/Dashboard.jsx](file:///c:/Ketan/projects/lumira/resources/js/Pages/Student/Dashboard.jsx#L92), and [GuestLayout.jsx](file:///c:/Ketan/projects/lumira/resources/js/Layouts/GuestLayout.jsx#L451) degrades active highlight styling across portals.
- **[SEC-001]** No granular Role-Based Access Control (RBAC) / Policies (`User::$is_admin` is a single boolean). Any admin can reset another admin's password ([AdminProfileController.php](file:///c:/Ketan/projects/lumira/app/Http/Controllers/AdminProfileController.php#L110-L124)) or delete another admin without `current_password` re-verification.
- **[SEC-002]** Sensitive third-party credentials (`smtp_password`, `razorpay_key_secret`, `razorpay_webhook_secret`, `otp_webhook_secret`, `admin_login_key`) are stored in plaintext in the `settings` table rather than Laravel `Crypt` encrypted-at-rest.
- **[SEC-003]** Incomplete Admin Audit Trail: `AdminAuditService::log()` is only integrated in 6 of 16 admin controllers, omitting student/course/grade/certificate/admin-account/SEO/blog/inquiry mutations.
- **[SEC-004]** Cleartext HTTP call to `http://ip-api.com/json/{ip}` in [GeoIPService.php](file:///c:/Ketan/projects/lumira/app/Services/GeoIPService.php#L37) leaks client IP addresses in transit on authentication events.
- **[SEC-005]** `User::$fillable` includes `'is_admin'` ([User.php](file:///c:/Ketan/projects/lumira/app/Models/User.php#L30)), creating a defense-in-depth privilege escalation mass-assignment risk.

### Medium & Low Highlights
- **[BUG-006 / BUG-007 / BUG-009 / BUG-010]** IndexNow ping points `keyLocation` to `/sitemap.xml`; manual admin progress override bypasses `LessonProgress` & `Certificate` sync; synchronous SMTP I/O runs inside Razorpay verification DB transactions; `AdminSettingController::testSmtp()` omits `Config::set('mail.default', 'smtp')`.
- **[SEC-006 / SEC-007 / SEC-008]** Weak validation in `AdminSeoController::updateGlobalSeo()` (`og_image`, `google_analytics_id`); `OpaqueId::deriveDomainKey()` falls back to static string `'fallback-key-change-me'` if `APP_KEY` is missing; split upload directories (`public/uploads/media`, `public/uploads/blog` vs `storage/app/public`).
- **[PERF-001 .. PERF-008]** Uncached `Setting::pluck()` + `Schema::hasTable()` executed on every HTTP request in [AppServiceProvider.php](file:///c:/Ketan/projects/lumira/app/Providers/AppServiceProvider.php#L67-L88) and repeated `Setting::getValue()` queries; unpaginated admin/public collection queries; duplicate full-table query in `AdminPaymentController::index()`; synchronous GeoIP/SMTP blocking login & checkout latency.

---

## 6. Overall Conclusion & Readiness Assessment

CODE2WORK has a strong functional foundation, clean Inertia SPA separation, robust Razorpay HMAC & replay protection, private storage isolation for LMS documents (`storage/app/private/lms`), and good test discipline around core security boundaries. However, it is **not production-ready in its current state** until:
1. Broken email & material modal `404` links (`BUG-001`, `BUG-002`) and webhook maintenance exemption (`BUG-003`) are repaired.
2. Vulnerable PHP/NPM dependencies (`SEC-012`), plaintext secret storage (`SEC-002`), missing `public/storage` link (`BUG-004`), and admin account/audit hardening (`SEC-001`, `SEC-003`) are addressed.
3. Uncached per-request `settings` queries (`PERF-001`) and large unpaginated lists (`PERF-002`) are optimized.

Detailed evidence, file paths, line numbers, reproduction paths, and phased remediation plans appear in the companion documents in `docs/project-audit/`.
