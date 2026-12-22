# CODE2WORK — Audit Coverage & Unverified Items Disclosure

**Audit Date:** 2026-12-22  
**Purpose:** Maintain strict accuracy by documenting exactly which files were inspected, which checks were executed, and what could not be verified in the local read-only environment.

---

## 1. Directories & Files Inspected

### Directories Enumerated Completely
- Root workspace (`composer.json`, `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `.env.example`, `phpunit.xml`, plus listing of residual root files)
- `bootstrap/app.php`, `routes/web.php`, `routes/auth.php`
- `app/Http/Controllers/*` (22 controllers including all `Auth/*` controllers)
- `app/Http/Middleware/*` (all 6 middleware classes)
- `app/Http/Requests/*` (`ProfileUpdateRequest.php`, `Auth/LoginRequest.php`)
- `app/Models/*` (all 24 Eloquent models + `Concerns/HasOpaqueRouteKey.php`)
- `app/Services/*` (`AdminAuditService`, `CartTrackingService`, `GeoIPService`, `InquiryNotificationService`, `LmsFileService`, `LmsProgressService`, `MobileOtpService`, `RazorpayService`, `StudentMailService`)
- `app/Support/*` (`LegalPages`, `OpaqueId`, `PhoneHelper`, `SqlHelper`)
- `app/Rules/*` (`StrongPasswordNotEmail`), `app/Providers/*` (`AppServiceProvider`)
- `app/Mail/*` (all 5 mailable classes)
- `config/*` (`app`, `auth`, `cache`, `database`, `filesystems`, `mail`, `queue`, `services`, `session`)
- `resources/views/app.blade.php` & `resources/views/emails/*` (all 7 email templates + `layouts/code2work.blade.php`)
- `database/migrations/*` (31 migrations enumerated; core LMS, settings, pages, events, inquiries, payments, carts, OTP, audit logs read)
- `database/seeders/*` (`DatabaseSeeder.php` read; large content seeders enumerated)
- `resources/js/*` (Layouts, Utils, Lib, Hooks, Errors, key Auth, Admin, Student, and Public pages read; `BlockRenderer.jsx` & `PageEdit.jsx` inspected via targeted reads and cross-file searches)
- Existing project docs (`docs/SECURITY_AUDIT_AND_HARDENING.md`, `docs/PLATFORM_FEATURES_AND_SECURITY_TRUST_GUIDE.md`, `lms_audit_report.md`, `security_audit.md`)

---

## 2. Automated Commands & Verification Runs Executed

| Check | Command | Observed Result |
|---|---|---|
| **PHP Syntax Check** | Recursive `php -l` over `app/`, `routes/`, `config/`, `database/` | **Passed** — `0` syntax errors (`Command exited with code 0`). |
| **Route Table Inspection** | `php artisan route:list --except-vendor` & `--name=dashboard` | **Passed** — Verified all `203` registered routes (`admin`, `student`, `dashboard`, public, auth, webhooks). |
| **Environment & Storage Check** | `php artisan about` | **Observed** — Laravel `13.21.1`, PHP `8.3.28`, local SQLite, `APP_DEBUG` enabled, `public/storage .. NOT LINKED` (`BUG-004`). |
| **Frontend Production Build** | `npm run build` | **Passed** — Vite `8.1.5` transformed `2,814` modules in `10.86s` cleanly; emitted Rollup deprecation warnings from `@vitejs/plugin-react`; verified chunk sizes (`app`: `358.13 kB`, `PageEdit`: `270.47 kB`, `BlockRenderer`: `232.92 kB`). |
| **Composer Security Audit** | `composer audit --format=json` | **Vulnerabilities Found** — `107` advisories across `14` packages (`laravel/framework` Critical `CVE-2026-114509` + High DoS advisories; see `SEC-012`). |
| **NPM Security Audit** | `npm audit --json` | **Vulnerabilities Found** — `11` advisories (`3 Critical`, `4 High`, `4 Moderate`) across `271` total dependencies (see `SEC-012`). |
| **PHPUnit Batch 1** | `php vendor/bin/phpunit tests/Feature/Auth tests/Feature/ExampleTest.php tests/Feature/ProfileTest.php tests/Feature/AuditAndCartCheckoutTest.php tests/Feature/AuthUxAndAdminEnhancementsTest.php tests/Feature/DashboardSettingsSecurityAuditTest.php tests/Feature/DynamicBrandingAndPasswordAuditTest.php tests/Feature/EmailsAndMobileOtpTest.php tests/Unit` | **Passed** — `56 tests, 688 assertions, 0 failures` (`81,986 ms`) using SQLite `:memory:` (`phpunit.xml`). |
| **PHPUnit Batch 2** | `php vendor/bin/phpunit tests/Feature/Code2WorkPlatformTest.php` | **Passed** — `24 tests, 676 assertions, 0 failures` (`84,587 ms`) using SQLite `:memory:`. |
| **Combined PHPUnit Total** | Batch 1 + Batch 2 sequential execution | **80 tests, 1,364 assertions passed, 0 failures, 0 skipped**. |

---

## 3. Code Areas Only Partially Inspected (Line-Scan / Targeted Read Only)

Because of file size or data-seeding volume, the following files were audited via targeted searches/sections rather than full sequential line-by-line review:
1. `resources/js/Pages/Admin/PageEdit.jsx` (`5,638` lines — inspected imports, widget catalog header, and save/draft workflow; not every individual widget inspector form tab).
2. `resources/js/Components/BlockRenderer.jsx` (`5,336` lines — inspected `DOMPurify` sanitizer, `safeHttpUrl`, slider/CTA/hero background CSS handling, and mentor social links; not all 51 switch cases line-by-line).
3. `database/seeders/Code2WorkPagesSeeder.php`, `Code2WorkLmsSeeder.php`, and `CertificateTemplateSeeder.php` (seed arrays not audited individually for copy/placeholder strings).
4. Remainder of `resources/js/Pages/Admin/Lms/*` (`CourseForm.jsx`, `StudentForm.jsx`, `InstructorForm.jsx`, `CertificateTemplateForm.jsx`, `Assignments.jsx`, `Materials.jsx`) beyond route/URL/`AdminBackButton` cross-checks and primary workflows.

---

## 4. Environment Limitations & Items Requiring Manual Staging Verification

| Unverified ID | Area | Reason Not Verified Locally | Recommended Staging Verification |
|---|---|---|---|
| **UNVER-001** | Live Razorpay Checkout Popup, Live UPI/Cards & Webhook TLS Delivery | PHPUnit mocks `api.razorpay.com` with `Http::fake()`, and no live browser/webhook tunnel was executed. | Test end-to-end Razorpay Test Mode checkout (`checkout.razorpay.com`), `payment.captured` webhook delivery (`200`), and `SecurityHeaders` CSP compliance in browser DevTools. |
| **UNVER-002** | Live SMTP TLS/SSL Mail & External SMS OTP Webhook | Local `.env` defaults `MAIL_MAILER=log`; no live SMTP relay or SMS provider configured. | Configure real SMTP credentials in Admin Settings, apply `BUG-010` fix, send test mail, and verify inbox HTML rendering (after fixing `BUG-001`). |
| **UNVER-003** | Production MySQL 8+ Migration, Strict Mode & Concurrency Locks | Local `php artisan about` and `phpunit.xml` run SQLite, not MySQL. | Run migrations & full smoke suite on MySQL 8 (`strict => true`), verifying `COALESCE`, `lockForUpdate()`, and index performance under realistic row counts. |
| **UNVER-004** | Interactive Browser Responsive Layout, Print CSS & Console Checks | No live headless browser suite (Playwright/Cypress) was executed against a running PHP + Vite server. | Perform mobile (`375px`), tablet (`768px`), and desktop (`1440px`) visual QA across Login, Register, Home, Page Builder, Admin Dashboard, and Certificate Print preview. |
| **UNVER-005** | Web Server & Infrastructure Configuration (`.htaccess`, Nginx, PHP-FPM, TLS) | Production Nginx/Apache virtual-host and PHP-FPM `upload_max_filesize` / TLS headers live outside this repository. | Verify HTTPS-only enforcement, `SESSION_SECURE_COOKIE=true`, `APP_DEBUG=false`, `public/storage` symlink, and non-executable permissions on `public/uploads/`. |
