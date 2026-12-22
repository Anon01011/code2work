# CODE2WORK — Database Integrity & Performance Audit

**Audit Date:** 2026-12-22  
**Finding ID Convention:** `PERF-001` through `PERF-008`

---

## 1. Database Schema & Integrity Review

Across **31 migrations** and **24 Eloquent models**, core LMS/Payment tables enforce strong relational constraints (`constrained()->cascadeOnDelete()` or `nullOnDelete()`) and uniqueness rules (`enrollments` unique `[user_id, course_id]`, `assignment_submissions` unique `[assignment_id, user_id]`, `material_progress` unique `[user_id, learning_material_id]`, `lesson_progress` unique `[user_id, course_lesson_id]`, `course_cart_items` unique `[user_id, course_id]`, `payments.receipt_number` & `payments.gateway_payment_id` unique).

### Verified Structural Integrity Gaps
1. **Unnormalized String Denormalization (`courses`, `blog_posts`):**
   - `courses` stores both `course_category_id` + `category` string, and `instructor_id` + `instructor_name` string; `blog_posts` stores `blog_category_id` + `category` string. While controllers synchronize them on save, direct DB updates or category renames without cascading name sync can leave stale display strings unless read consistently via relationships.
2. **Orphan-Prone Soft References:**
   - Event Workshop RSVPs are stored inside `contact_inquiries` (`subject` prefixed with `[Workshop RSVP] {event->title}` in `AdminEventController.php:45-48`, `AdminController.php:180-183`, `EventDetail.jsx`). Renaming an event's `title` silently breaks the `$rsvpCounts[$event->title]` join (`rsvps_count` drops to `0`)! A dedicated `event_registrations` foreign-key table (or `event_id` nullable FK on `contact_inquiries`) is structurally safer.
3. **Plaintext Secrets Column (`settings.value`):** Holds encrypted-less API secrets (`SEC-002`) alongside UI copy.
4. **Admin Progress Dual Source of Truth (`BUG-007`):** `enrollments.completed_lessons` / `progress_percent` can drift from `COUNT(lesson_progress)` if `AdminLmsController::updateEnrollmentProgress()` is used after `CourseLesson` records exist.
5. **Missing Composite Indexes on High-Traffic Query Paths:**
   - `login_attempts`: queries filter `status`, `is_bot_suspected`, and order by `created_at DESC`; composite index `(status, created_at)` would avoid full scans as logs grow.
   - `payments`: `AdminController::dashboard()` filters `status='paid'` + `COALESCE(paid_at, created_at)` range; `AdminPaymentController::index()` sorts `pending_verification` first then `created_at DESC`. Adding `(status, paid_at)` and `(status, created_at)` indexes improves revenue aggregation.
   - `admin_audit_logs`: `action`, `resource_type`, and `created_at` are individually indexed, which is adequate; consider `(action, created_at)` for filtered timelines.
   - `mobile_otp_codes`: indexed on `['phone_normalized', 'consumed_at']`, `channel`, `target_email`, `expires_at` — well-indexed.

---

## 2. Backend Performance & Scalability Findings

### PERF-001 — Repeated Uncached `Setting` & `Schema::hasTable()` Queries on Every Request
- **Severity:** High | **Priority:** P1
- **Files & Lines:**
  - `app/Providers/AppServiceProvider.php:67-88`
  - `app/Models/Setting.php:14-22` (`Setting::getValue()` executes an uncached `SELECT * FROM settings WHERE key = ?` per call)
  - `app/Http/Middleware/ProtectAdminUrl.php`, `CheckMaintenanceMode.php:27-29`, `HandleInertiaRequests.php`, `PublicController.php:583-584`
- **Description:** Every single HTTP request triggers `Schema::hasTable('settings')` and `Setting::pluck(...)` inside `AppServiceProvider::boot()`, followed by individual `Setting::getValue()` queries inside `ProtectAdminUrl`, `CheckMaintenanceMode` (when `maintenance_mode === '1'`), `AdminController`, `PublicController::localizePage()`, and `StudentMailService`.
- **Impact:** Adds 5–12 redundant database queries per page load across SQLite/MySQL before application logic even runs.
- **Recommended Fix:** Introduce a request-memoized & cross-request cached settings repository (`cache()->rememberForever('all_settings_map', ...)` invalidated automatically on `Setting::saved` / `Setting::deleted` model observers) and move SMTP config binding from `AppServiceProvider::boot()` to mail dispatch / lazy config resolver.

### PERF-002 — Unpaginated Collection Loading Across Admin & Public Controllers
- **Severity:** Medium | **Priority:** P2
- **Files & Lines:**
  - `app/Http/Controllers/PublicController.php:48-75,558-571` (loads ALL published `Course`, ALL `Instructor`, and ALL `LearningMaterial` rows on every Home / Dynamic CMS page!)
  - `app/Http/Controllers/AdminPaymentController.php:24-57` (loads ALL `Payment`, ALL students, and ALL courses)
  - `app/Http/Controllers/AdminLmsController.php` (`students`, `courses`, `materials`, `assignments`)
  - `app/Http/Controllers/AdminEventController.php:27-43`, `AdminPageController.php:60-76`, `AdminInquiryController.php`, `AdminCartCheckoutController.php`
- **Description:** Only `AdminSecurityController` (`paginate(15)`), `AdminCertificateController` (`paginate`), and `PublicController::blog`/`events` use pagination. Every other listing loads unbounded tables into memory and Inertia JSON payloads.
- **Impact:** Memory bloat, slow initial page hydration (`>1 MB` JSON props), and client-side lag once records reach hundreds/thousands.
- **Recommended Fix:** Paginate Admin tables (`paginate(20)->withQueryString()`), lazy-load modal select options (students/courses), and in `PublicController::sharedContentProps()` inspect which block types exist on `$page->blocks` before querying `courses`, `instructors`, `materials`, `latestPosts`, or `featuredEvents`.

### PERF-003 — Full-Table Duplicate Query in `AdminPaymentController::index()`
- **Severity:** Medium | **Priority:** P2
- **File & Line:** `app/Http/Controllers/AdminPaymentController.php:24-48`
- **Description:** Executes `$payments = Payment::with(...)->get()`, then immediately executes `$allPayments = Payment::all(['id', 'status', 'gateway', 'amount'])` on line 47 to compute KPI totals in PHP memory rather than using a single SQL `SELECT status, gateway, COUNT(*), SUM(amount) GROUP BY status, gateway` aggregate query.
- **Recommended Fix:** Replace `Payment::all(...)` with SQL `groupBy('status', 'gateway')` aggregation.

### PERF-004 — `AdminController::dashboard()` Loads Full Rows to Count Pending Certificates & Build Time Series
- **Severity:** Medium | **Priority:** P2
- **File & Lines:** `app/Http/Controllers/AdminController.php:65-71,415-453`
- **Description:** `dashboard()` loads all `Certificate` `(user_id, course_id)` pairs and all completed `Enrollment` pairs into PHP memory to diff pending certificates (`lines 65-71`), and fetches every `User`, `Enrollment`, `ContactInquiry`, and `Payment` timestamp row within the date window to bucket in PHP (`lines 415-453`). Note `admin_dashboard_stats` cache key is forgotten in `AdminSettingController.php:285`, yet `AdminController::dashboard()` doesn't actually use that cache key!
- **Recommended Fix:** Compute pending certificates via SQL `WHERE NOT EXISTS` subquery and aggregate time-series buckets in SQL (`DATE()` / `DATE_FORMAT()` / `strftime()`) where supported, or keep bounded window counts via `COUNT(*)` / `SUM()` grouped by day.

### PERF-005 — `CourseLesson` & `Course` N+1 / Repeated Lookups During Dashboard & Student Views
- **Severity:** Low | **Priority:** P3
- **Files & Lines:** `app/Http/Controllers/AdminLmsController.php`, `app/Models/Course.php:43-54`
- **Description:** Appending `effective_price` on every serialized `Course` runs lightweight math cleanly, while `PublicController::programs()` (`line 84-87`) loads ALL published courses on `/programs/{slug}` even when viewing a single course page. Also `Setting::siteName()` is called per block/section in multiple places when cache misses.
- **Recommended Fix:** Scope `/programs/{slug}` queries to the requested course unless the page contains a `lms_courses_grid` / `program_tracks` block.

### PERF-006 — Synchronous External Network Calls & Email I/O During Web Requests
- **Severity:** Medium | **Priority:** P2
- **Files & Lines:** `app/Services/GeoIPService.php:37` (2s HTTP timeout on login), `app/Services/StudentMailService.php` (synchronous SMTP on checkout/verify/cart-reminder/inquiry), `app/Services/InquiryNotificationService.php:34`
- **Description:** Even though `config/queue.php` sets `QUEUE_CONNECTION=database` and the `jobs` table exists, zero Mailables implement `ShouldQueue` and GeoIP runs synchronously inside login requests (`LoginRequest.php`).
- **Recommended Fix:** Move GeoIP enrichment and transactional emails (using `Mail::queue(...)` with a `sync` fallback when no queue worker is enabled via setting) off the critical request thread.

---

## 3. Frontend & Asset Bundle Findings

### PERF-007 — Monolithic Page Builder & Renderer Chunks (`PageEdit.jsx` & `BlockRenderer.jsx`)
- **Severity:** Medium | **Priority:** P2
- **Evidence (from `npm run build` output):**
  - `public/build/assets/app-JOQsAMHh.js`: `358.13 kB` (`117.05 kB` gzip)
  - `public/build/assets/PageEdit-682Ks_7x.js`: `270.47 kB` (`52.55 kB` gzip) — single `5,638`-line file
  - `public/build/assets/BlockRenderer-CB5pUDKM.js`: `232.92 kB` (`44.14 kB` gzip) — single `5,336`-line file
  - `public/build/assets/Settings-Cnn0eygB.js`: `58.19 kB` (`13.61 kB` gzip)
  - Total CSS (`app-CiH_88rg.css`): `45.28 kB` (`8.70 kB` gzip)
- **Description:** All 51 widget definitions, inspector forms, and renderers live inside two 5,300+ line monolithic JSX files (`BlockRenderer.jsx` & `PageEdit.jsx`), eagerly downloaded by every public visitor viewing even a single simple landing or legal page!
- **Recommended Fix:** Split `BlockRenderer.jsx` widgets into category chunks loaded lazily (`React.lazy` / dynamic `import()`) per block type present on the page, and split `PageEdit.jsx` inspector panels/preview modals into modular subcomponents.

### PERF-008 — Unbounded Growth Tables (`login_attempts`, `admin_audit_logs`, `laravel.log`)
- **Severity:** Low | **Priority:** P3
- **Evidence:** `storage/logs/laravel.log` is `1.64 MB` (`1,639,580` bytes) locally; `login_attempts`, `mobile_otp_codes`, and `admin_audit_logs` have no scheduled pruning command (`model:prune` / artisan cleanup).
- **Recommended Fix:** Add scheduled retention pruning (`mobile_otp_codes` > 7 days, `login_attempts` > 90 days) and daily log rotation (`LOG_CHANNEL=daily`) in production.
