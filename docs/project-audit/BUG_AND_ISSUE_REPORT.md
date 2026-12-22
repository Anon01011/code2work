# CODE2WORK — Bug and Issue Report

**Audit Date:** 2026-12-22  
**Finding ID Convention:** `BUG-001` through `BUG-012`

---

## 1. Confirmed Bugs

### BUG-001 — Broken `404` URLs in Payment Invoice & Certificate Completion Emails
- **Module:** Transactional Emails / Student Portal
- **Severity:** Critical | **Priority:** P1
- **Files & Lines:**
  - `resources/views/emails/payment-invoice.blade.php:74`
  - `resources/views/emails/course-completed-certificate.blade.php:14`
  - `app/Support/OpaqueId.php:29,56-64`
  - `app/Http/Controllers/StudentController.php:249,911`
- **Description:** Email templates embed raw sequential database primary keys (`$payment->course_id` and `$certificate->id`) in action links instead of each model's 22-character `route_key`.
- **Reproduction Steps:**
  1. Complete a course payment or trigger `AdminPaymentController::sendInvoice()` (`line 204`) or auto-issue a completion certificate.
  2. Inspect the generated HTML email (`payment-invoice.blade.php:74` renders `/student/courses/1`; `course-completed-certificate.blade.php:14` renders `/student/certificates/1`).
  3. Open either link in the browser while authenticated as the student.
- **Expected Behaviour:** Clicking "Open Course Classroom ->" or "View & Print Certificate ->" opens the course player or printable certificate view.
- **Actual Behaviour:** `OpaqueId::decode()` (`line 29`) rejects digit-only tokens (`ctype_digit($token)`), causing `decodeOrFail()` (`line 60`) to abort with **HTTP 404 Not Found**.
- **Root Cause:** Email Blade views were not updated to use `$payment->course?->route_key` and `$certificate->route_key` when opaque route keys were enforced across controllers.
- **Recommended Fix:** Replace `$payment->course_id` with `$payment->course?->route_key` (falling back to `/student/courses` if null) and `$certificate->id` with `$certificate->route_key`. Add regression assertions in `EmailsAndMobileOtpTest.php`.

---

### BUG-002 — Reading Guide Modal "Mark Lesson Complete" Throws HTTP 404
- **Module:** Student Learning Materials
- **Severity:** High | **Priority:** P1
- **Files & Lines:**
  - `resources/js/Pages/Student/Materials.jsx:68` (vs working card button at `:177`)
  - `app/Http/Controllers/StudentController.php:788-790`
- **Description:** Inside the Reading Guide modal (`Materials.jsx:45-82`), the "Mark Lesson Complete" button invokes `toggleComplete(readingItem.id)`, passing the numeric primary key rather than `readingItem.route_key`.
- **Reproduction Steps:**
  1. Log in as an enrolled student with a `reading`-mode `LearningMaterial`.
  2. Navigate to `/student/materials` and click **Read Guide**.
  3. Click **Mark Lesson Complete** inside the modal footer.
- **Expected Behaviour:** Toggles completion state and persists `MaterialProgress`.
- **Actual Behaviour:** Sends `POST /student/materials/{numericId}/toggle`; `LearningMaterial::findByRouteKeyOrFail($id)` aborts with **HTTP 404**. Furthermore, `setReadingItem(...)` on line 69 optimistically toggles UI state even if the request fails.
- **Root Cause:** Line 68 was missed when card actions (line 177) migrated from `.id` to `.route_key`.
- **Recommended Fix:** Change line 68 to `toggleComplete(readingItem.route_key)` and update local modal state inside `router.post(..., { onSuccess: ... })`.

---

### BUG-003 — Maintenance Mode Returns 503 on Razorpay Webhooks & Email Verification Links
- **Module:** Middleware / Payments / Auth
- **Severity:** High | **Priority:** P1
- **Files & Lines:**
  - `app/Http/Middleware/CheckMaintenanceMode.php:36-46`
  - `routes/web.php:86`
- **Description:** When `maintenance_mode === '1'`, `CheckMaintenanceMode` only exempts `admin*`, custom admin slug, `login*`, `logout*`, `register*`, `password*`, `up`, and `_inertia*`. Server-to-server `POST /payments/razorpay/webhook` and `GET /verify-email/{id}/{hash}` are intercepted and rejected with `503`.
- **Reproduction Steps:**
  1. Enable Maintenance Mode in Admin Settings (`/admin/settings`).
  2. Send a signed Razorpay webhook (`POST /payments/razorpay/webhook`) or click a verification link (`/verify-email/...`).
- **Expected Behaviour:** Razorpay asynchronous payment reconciliation continues operating silently (`200`), and email verification completes cleanly.
- **Actual Behaviour:** Returns Inertia `Errors/503` with HTTP `503`, risking missed/delayed payment activations during maintenance windows.
- **Root Cause:** Missing path exclusions in `CheckMaintenanceMode::handle()`.
- **Recommended Fix:** Add `$request->is('payments/razorpay/webhook')` and `$request->is('verify-email*')` to the exclusion condition.

---

### BUG-004 — Missing `public/storage` Symbolic Link Breaks Uploaded Public Assets
- **Module:** Filesystem / Media / Branding / Events / Courses
- **Severity:** High | **Priority:** P1
- **Files & Lines:**
  - `config/filesystems.php:41-48,76-78`
  - `app/Http/Controllers/AdminSettingController.php:254-257`
  - `app/Http/Controllers/AdminEventController.php:101-102`
  - CLI verification: `php artisan about` (`C:\Ketan\projects\lumira\public\storage .. NOT LINKED`)
- **Description:** Controllers store uploaded site logos (`logos/...`), favicons, event banners (`events/...`), and course thumbnails on the `public` disk and save `/storage/...` URLs, but the `public/storage` symlink does not exist in the workspace.
- **Reproduction Steps:** Upload a site logo in `/admin/settings` or event cover in `/admin/events/create`, then load `/` or inspect `<img src="/storage/...">`.
- **Expected Behaviour:** Uploaded images resolve over HTTP `200`.
- **Actual Behaviour:** Requests to `/storage/*` fall through to Laravel's catch-all `/{slug}` route (`routes/web.php:334`) and return HTTP `404` because `public/storage` is not linked.
- **Root Cause:** `php artisan storage:link` has not been executed or committed as part of deployment/setup instructions, while uploads are split between `public/uploads/*` (`AdminMediaController`, `AdminBlogController`) and `storage/app/public/*` (`AdminSettingController`, `AdminEventController`).
- **Recommended Fix:** Standardize setup documentation/health checks to require `php artisan storage:link`, or route all public CMS images consistently through one verified disk/helper with a runtime storage-link health alert in `/admin`.

---

### BUG-005 — Undefined CSS Variable `--accent-soft-bg` Degrades Active Highlights
- **Module:** Frontend Styling / Design System
- **Severity:** High | **Priority:** P2
- **Files & Lines:**
  - `resources/js/Pages/Admin/Settings.jsx:276`
  - `resources/js/Pages/Student/Dashboard.jsx:92`
  - `resources/js/Layouts/GuestLayout.jsx:451,501`
  - `resources/css/app.css:12` & `resources/js/Components/ThemeProvider.jsx:46` (defines `--accent-gold-subtle`, NOT `--accent-soft-bg`)
- **Description:** Active settings tabs (`Settings.jsx:276`), the Student Dashboard workspace badge (`Dashboard.jsx:92`), and GuestLayout icon/badge chips reference `var(--accent-soft-bg)`, which is never defined anywhere in `:root` CSS or `ThemeProvider`.
- **Expected Behaviour:** Active tabs and accent badges display a subtle translucent brand-tinted background matching the active theme color.
- **Actual Behaviour:** Browsers compute `background: var(--accent-soft-bg)` to invalid/transparent, making active tab backgrounds visually flat.
- **Root Cause:** Naming mismatch (`--accent-soft-bg` vs `--accent-gold-subtle`).
- **Recommended Fix:** Replace `--accent-soft-bg` with `var(--accent-gold-subtle)` (or alias `--accent-soft-bg: var(--accent-gold-subtle);` in `ThemeProvider.jsx` and `app.css`).

---

### BUG-006 — IndexNow Sitemap Ping Passes Invalid `keyLocation` (`/sitemap.xml`)
- **Module:** SEO & Sitemap Manager
- **Severity:** Medium | **Priority:** P2
- **Files & Lines:** `app/Http/Controllers/AdminSeoController.php:222-234`
- **Description:** `pingSitemap()` sends `['url' => $sitemapUrl, 'key' => md5($baseUrl), 'keyLocation' => $baseUrl . '/sitemap.xml']` to `https://api.indexnow.org/indexnow`, and ignores `$indexNowSuccess` entirely when returning success.
- **Expected Behaviour:** Per IndexNow specification, `keyLocation` must point to a plain-text file (`/{key}.txt`) containing only the key string, and UI feedback should report actual IndexNow acceptance vs failure.
- **Actual Behaviour:** IndexNow rejects XML files as `keyLocation`, while Admin receives an unconditional success message.
- **Root Cause:** Placeholder/incomplete IndexNow implementation.
- **Recommended Fix:** Serve or generate a configured IndexNow key text route (`/{key}.txt`), validate host accessibility, and report `$indexNowSuccess` accurately in the flash message.

---

### BUG-007 — Admin Manual Progress Override Conflicts With `LmsProgressService`
- **Module:** Admin LMS / Student Progress & Certificates
- **Severity:** Medium | **Priority:** P2
- **Files & Lines:**
  - `app/Http/Controllers/AdminLmsController.php:532-561`
  - `app/Services/LmsProgressService.php`
  - `app/Http/Controllers/StudentController.php:458-464`
- **Description:** In `StudentShow.jsx`, an admin updating `completed_lessons` or marking `status = 'completed'` calls `AdminLmsController::updateEnrollmentProgress()`, which updates `enrollments` directly against `course->total_lessons` without creating `LessonProgress` rows or invoking `LmsProgressService` to issue a certificate.
- **Expected Behaviour:** Marking lessons complete or marking a course completed as Admin remains consistent with `lesson_progress` and issues eligible certificates.
- **Actual Behaviour:** On courses with `CourseLesson` records, the next time the student toggles any lesson in `CoursePlayer`, `LmsProgressService::syncEnrollment()` recalculates strictly from `LessonProgress` and silently overwrites/reduces the Admin's manual progress value.
- **Root Cause:** Direct column write bypassing `LmsProgressService`.
- **Recommended Fix:** Reconcile sequential `LessonProgress` records when an admin adjusts progress on lesson-enabled courses, and trigger `LmsProgressService::syncEnrollment()` so status and certificates stay authoritative.

---

### BUG-008 — Tailwind CSS Version Conflict & Uncompiled Utility Classes
- **Module:** Frontend Build & CSS
- **Severity:** Medium | **Priority:** P2
- **Files & Lines:**
  - `package.json` (`"tailwindcss": "^3.2.1"`, `"@tailwindcss/vite": "^4.0.0"`)
  - `vite.config.js:1-13`
  - `resources/css/app.css:1-100`
  - `resources/js/Components/PasswordField.jsx:32,67` (`className="block w-full"`, `className="mt-2"`)
- **Description:** `package.json` lists conflicting Tailwind v3 + v4 devDependencies, `postcss.config.js` enables `tailwindcss: {}`, yet `resources/css/app.css` does not include `@tailwind base/components/utilities` (or `@import "tailwindcss"`), and `vite.config.js` does not include `@tailwindcss/vite`.
- **Expected Behaviour:** Clean single-version styling pipeline where every referenced utility class (`mt-1`, `mt-2`, `block`, `w-full`) has defined styles.
- **Actual Behaviour:** Tailwind utility classes like `mt-2` in `PasswordField.jsx:67` and `Login.jsx` are no-ops unless manually styled inline or in `app.css`.
- **Root Cause:** Project transitioned from Breeze/Tailwind to custom CSS variables without cleaning `package.json`/`postcss.config.js` or completing Tailwind integration.
- **Recommended Fix:** Remove unused Tailwind packages (`@tailwindcss/vite`, `@tailwindcss/forms`, `tailwindcss`) and replace residual Tailwind classes with explicit CSS classes/styles, or properly import Tailwind CSS.

---

### BUG-009 — Synchronous SMTP Network Call Held Inside Razorpay Verification DB Transaction
- **Module:** Payments / Email Dispatch
- **Severity:** Medium | **Priority:** P2
- **Files & Lines:**
  - `app/Http/Controllers/PaymentController.php` (`verifyRazorpay` / `razorpayWebhook`)
  - `app/Services/RazorpayService.php` (`activateEnrollmentForPayment`)
  - `app/Services/StudentMailService.php:84-106`
- **Description:** `activateEnrollmentForPayment()` triggers synchronous `StudentMailService::sendPaymentInvoice()` while executing inside `verifyRazorpay()` / `razorpayWebhook()` `DB::transaction(...)` blocks (`PaymentController` opens an outer transaction holding `lockForUpdate()`).
- **Expected Behaviour:** Database transactions commit immediately after updating `payments`, `enrollments`, and `course_cart_items`; email delivery executes asynchronously or via `DB::afterCommit()`.
- **Actual Behaviour:** Slow or unresponsive SMTP servers hold SQLite/MySQL row locks throughout network handshake timeouts, risking lock contention or webhook timeouts (`>5s`).
- **Root Cause:** `sendPaymentInvoice()` is called synchronously inside the enrollment helper rather than queued or wrapped in `DB::afterCommit()`.
- **Recommended Fix:** Wrap outbound mail dispatches in `DB::afterCommit(fn () => ...)` and queue mailables (`ShouldQueue` / database queue already configured in `config/queue.php:16`).

---

### BUG-010 — `AdminSettingController::testSmtp()` Does Not Switch `mail.default` to `smtp`
- **Module:** Admin Settings / Email Diagnostics
- **Severity:** Medium | **Priority:** P2
- **Files & Lines:**
  - `app/Http/Controllers/AdminSettingController.php:310-341`
  - `config/mail.php:17` (`'default' => env('MAIL_MAILER', 'log')`)
- **Description:** `testSmtp()` calls `Config::set('mail.mailers.smtp.*', ...)` (`lines 320-324`) but never calls `Config::set('mail.default', 'smtp')` (unlike `StudentMailService::applyDynamicMailerConfig()` at `StudentMailService.php:63`).
- **Reproduction Steps:** Keep `MAIL_MAILER=log` in `.env`, enter invalid SMTP credentials in `/admin/settings`, click **Send Test Email**.
- **Expected Behaviour:** Laravel attempts an actual SMTP connection and reports authentication/host errors if misconfigured.
- **Actual Behaviour:** Uses the default `'log'` mailer, writes the raw test email to `storage/logs/laravel.log`, and falsely reports *"Test email sent successfully"*.
- **Root Cause:** Missing `Config::set('mail.default', 'smtp')` in `AdminSettingController::testSmtp()`.
- **Recommended Fix:** Explicitly force `Mail::mailer('smtp')->raw(...)` or set `Config::set('mail.default', 'smtp')` in `testSmtp()`.

---

## 2. Low-Severity Bugs & Suspected Issues

### BUG-011 — Unused Breeze Scaffolding (`route('dashboard')` Dependency) & Root Repo Clutter
- **Module:** Codebase Hygiene
- **Severity:** Low | **Priority:** P3
- **Files & Lines:**
  - `resources/js/Pages/Dashboard.jsx:1-24`, `resources/js/Pages/Welcome.jsx`, `resources/js/Layouts/AuthenticatedLayout.jsx:132`
  - Root workspace files: `index.html` (`46.6 KB`), `logo.png`, `CODE2WORK_PLAN.md`, `lms_audit_report.md`, `page_builder_features.md`, `security_audit.md`
- **Description:** Residual Breeze components remain unreferenced by any active Inertia route, and temporary/legacy planning files remain in the project root alongside `docs/`.
- **Recommended Fix:** Archive or remove dead Breeze files and move active planning/audit artifacts solely under `docs/`.

### BUG-012 — Missing Validation Error Display on Student Profile Fields
- **Module:** Student Portal Profile
- **Severity:** Low | **Priority:** P3
- **Files & Lines:** `resources/js/Pages/Student/Profile.jsx:58-92`
- **Description:** `Profile.jsx` renders validation error messages only for `name` and `email` (`lines 49, 55`), omitting error rendering for `phone`, `target_role`, `cohort`, `bio`, `github_url`, and `linkedin_url`—so server validation failures (e.g., invalid URL or duplicate phone) fail silently with no field-level message.
- **Recommended Fix:** Render `InputError` beneath every validated field in `Student/Profile.jsx`.

### Suspected Issue (Requires Runtime Browser/MySQL Verification)
- **SUSP-001 — Razorpay Checkout Browser Theme Color Hardcoded & CSP Compatibility:** `resources/js/Pages/Student/Checkout.jsx:97` hardcodes `theme: { color: '#ff0000' }` instead of `settings?.primary_color`, and `SecurityHeaders.php` CSP `script-src` / `frame-src` interaction with third-party UPI QR / bank sub-frames in Razorpay Live mode could not be tested against live `checkout.razorpay.com` locally (`UNVER-001`).
