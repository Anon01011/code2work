# CODE2WORK Platform Security, Payment Hardening & URL Integrity Audit

**Audit & Remediation Date:** December 18, 2026  
**Scope:** Laravel 13 backend (`routes/`, `app/Http/`, `app/Models/`, `app/Services/`, `app/Rules/`), Inertia/React frontend (`resources/js/`), database seeders (`database/seeders/`), configuration (`config/session.php`, `.env.example`), URL routing audit (`167` unique links), and package dependency advisories (`composer audit`, `npm audit`).

---

## 1. Executive Summary & Audit Scope

A defensive full-stack security, business-logic, data-exposure, payment-gateway, authentication, and link-integrity review was conducted across the **CODE2WORK** CMS + Student LMS + Razorpay/Offline Payment platform.

**Confirmed findings remediated in this cycle:**
- **1 Critical** business-logic certificate forgery flaw (`SEC-01`)
- **5 High** vulnerabilities & functional security bugs (`SEC-02`, `SEC-03`, `SEC-04`, `SEC-05`, `URL-01`)
- **4 Medium** input, upload, password-policy, and admin-URL hardening issues (`SEC-06`, `SEC-07`, `AUTH-01`, `PAY-01`)
- **1 Low** SQL wildcard search issue (`SEC-08`)
- **UI & Page Builder Contrast Fix:** White sticky header & light/white hero overlay luminance engine across all public pages and the Page Editor.

> **Important Scope Disclosure:** All automated checks verify local database state, CSRF/auth middleware, Inertia responses, IDOR isolation, private vault downloads, Razorpay HMAC cryptographic verification, and Razorpay Orders API / Webhook handling using mocked HTTP payloads (`Http::fake()`). Live external Razorpay checkout popups, live webhook TLS termination, and web-server production hardening must still be verified in your target staging/production environment.

---

## 2. Detailed Findings & Remediations Implemented

### [SEC-01] Critical — Certificate Forgery Bypass via Legacy Student Progress Endpoint
- **Affected Files:** `app/Http/Controllers/StudentController.php`, `routes/web.php`
- **Issue:** `PATCH /student/enrollments/{enrollmentId}/progress` (`StudentController::updateCourseProgress()`) previously trusted client-supplied `completed_lessons` integers up to `total_lessons`, allowing any enrolled student with `0` completed lessons to immediately reach `100%` and trigger `Certificate::firstOrCreate(...)`.
- **Fix Applied:**
  - When a course has published structured lessons (`CourseLesson`), `updateCourseProgress()` refuses manual client overrides with `422` and recomputes real progress via `LmsProgressService::syncEnrollment()`.
  - Even on legacy courses without structured lessons yet, client self-updates are capped below `100%` (`min(99, ...)`) and never self-issue certificates; verified credentials can only be minted via real completed lessons (`CoursePlayer` -> `toggleLesson`) or Admin approval.

### [SEC-02] High — Public Data Over-Exposure of Paid LMS Content & Private Disk Paths
- **Affected Files:** `app/Http/Controllers/PublicController.php`
- **Issue:** `PublicController::home()`, `learningResources()`, and `sharedContentProps()` previously serialized full `LearningMaterial` models (including paid `reading_content`, private storage `file_path` such as `lms/materials/<uuid>.pdf`, `file_name`, `mime_type`, and paid `resource_url`s) to unauthenticated homepage visitors via Inertia's embedded JSON props.
- **Fix Applied:**
  - Restricted all public `LearningMaterial` queries to safe catalog display columns: `id`, `course_id`, `title`, `topic`, `type`, `delivery_mode`, `duration_minutes`, `description`, with `course:id,title,slug`. Sensitive fields remain accessible exclusively inside authenticated, enrollment-verified Student & Admin routes.

### [SEC-03] High — Payment Gateway, Webhook Validation & Race-Condition Hardening
- **Affected Files:** `app/Http/Controllers/PaymentController.php`, `app/Services/RazorpayService.php`, `routes/web.php`
- **Issues Found:**
  1. `razorpayWebhook()` verified `X-Razorpay-Signature` & `gateway_order_id` without validating payload `amount`, `currency`, `status === 'captured'`, or locking the `Payment` row inside a DB transaction.
  2. `verifyRazorpay()` inspected payment state prior to locking and needed full transactional `lockForUpdate()`.
  3. Students could open simultaneous Razorpay orders even while an Offline Bank/UPI transfer (`pending_verification`) existed, or leave stale `created` orders open across retries.
  4. Payment initiation, verification, offline submission, proof download, and webhook endpoints lacked route rate-limiting.
- **Fixes Applied:**
  - Wrapped both `verifyRazorpay()` and `razorpayWebhook()` end-to-end inside `DB::transaction` + `lockForUpdate()`.
  - Webhook reconciliation (`payment.captured`) now rejects cross-payment `gateway_payment_id` replays and strictly verifies `entity.status === 'captured'`, `strtoupper(entity.currency) === strtoupper(payment.currency)`, and `entity.amount >= (int) round(payment.amount * 100)`.
  - `createRazorpayOrder()` blocks new online orders while a `pending_verification` offline submission is under review and marks superseded abandoned `created` orders as `failed`.
  - Added `throttle` middleware on webhook (`120,1`), Razorpay order/verify (`12,1`), failed mark (`20,1`), offline payment submission (`10,1`), and proof downloads (`30,1`).

### [PAY-01] High — Online Razorpay Toggle Showing Disabled in Checkout
- **Affected Files:** `app/Http/Controllers/AdminSettingController.php`, `app/Services/RazorpayService.php`, `resources/js/Pages/Admin/Settings.jsx`, `resources/js/Pages/Admin/Lms/Payments.jsx`, `resources/js/Pages/Student/Checkout.jsx`
- **Issue:** Enabling `razorpay_enabled = 1` without both trimmed `razorpay_key_id` and `razorpay_key_secret` silently saved Settings while `PaymentController` / `StudentController` treated Razorpay as disabled at runtime, and cross-tab validation errors in `Settings.jsx` only displayed the first error without identifying the failing field.
- **Fixes Applied:**
  - Trimmed `razorpay_key_id`, `razorpay_key_secret`, `razorpay_webhook_secret`, `custom_admin_slug`, and `admin_login_key` before validation/saving.
  - Enforced server validation errors when toggling Razorpay ON without an active `razorpay_key_id` or stored/submitted `razorpay_key_secret`.
  - Exposed explicit `razorpay_toggle_enabled` and `razorpay_configured` diagnostics across Settings, Admin Payments ledger, and Checkout views.

### [SEC-04] High — Secret Over-Exposure in `/admin/seo` & Inertia Prop Allowlisting
- **Affected Files:** `app/Http/Controllers/AdminSeoController.php`, `app/Http/Middleware/HandleInertiaRequests.php`
- **Issue:** `/admin/seo` passed the full unmasked `settings` table (`smtp_password`, `razorpay_key_secret`, `razorpay_webhook_secret`, `admin_login_key`) to browser props; `HandleInertiaRequests` used a denylist for global props and shared full `User` records.
- **Fixes Applied:**
  - `AdminSeoController::index()` now selects only explicit SEO/site configuration keys.
  - `HandleInertiaRequests::share()` now enforces a strict `PUBLIC_SETTING_ALLOWLIST` and scopes shared `auth.user` strictly to `['id', 'name', 'email', 'is_admin', 'cohort', 'target_role', 'phone']`.

### [SEC-05] High — Browser Security Headers & Payment Request API Support
- **Affected Files:** `app/Http/Middleware/SecurityHeaders.php`
- **Issue:** `Permissions-Policy: ..., payment=()` blocked Payment Request APIs required by browser/UPI checkout widgets, and baseline CSP / HSTS headers were missing.
- **Fixes Applied:**
  - Updated header to `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(self "https://checkout.razorpay.com" "https://api.razorpay.com")`.
  - Added baseline `Content-Security-Policy` (`object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'self'`, Razorpay/YouTube/Vimeo allowlists) and `Strict-Transport-Security` on HTTPS requests.

### [URL-01] High — Broken `/programs/{slug}` Course URLs (404s)
- **Affected Files:** `app/Http/Controllers/PublicController.php`, `resources/js/Components/BlockRenderer.jsx`
- **Issue:** URL integrity inspection across 167 routes found `/programs/sql-backend-foundations`, `/programs/java-spring-cloud`, and any newly created Admin course returned HTTP `404` when clicked from hero spotlight/course cards because `PublicController::programs()` only checked CMS `Page` rows (`programs/{slug}`).
- **Fixes Applied:**
  - Added clean dynamic `Course` fallback rendering in `PublicController::programs()` whenever a published `Course` slug exists without a dedicated CMS `Page`.
  - Updated `BlockRenderer.jsx` `program_spotlight` to link cleanly to `/programs/${course.slug}` for all published courses.

### [AUTH-01] Medium — Strong Password Policy (`password !== email`), Student Create Form & Login Remember/Autofill UX
- **Affected Files:** `app/Rules/StrongPasswordNotEmail.php`, `app/Http/Controllers/AdminLmsController.php`, `app/Http/Controllers/AdminProfileController.php`, `app/Http/Controllers/StudentController.php`, `app/Http/Controllers/Auth/*`, `resources/js/Pages/Auth/AdminLogin.jsx`, `resources/js/Pages/Auth/Login.jsx`, `resources/js/Pages/Admin/Lms/StudentForm.jsx`, `resources/js/Pages/Auth/Register.jsx`, `resources/js/Pages/Student/Profile.jsx`
- **Issues & Fixes:**
  - Created `App\Rules\StrongPasswordNotEmail`: enforces minimum 8 characters, uppercase + lowercase + digit + symbol, rejects common weak passwords, and rejects any password equal to or containing the account email or email username (`>= 4` chars).
  - Enforced `StrongPasswordNotEmail` globally on Student Create/Update, Public Student Registration, Student Password Update, Admin Create/Password Reset, and Reset Password endpoints.
  - Upgraded `StudentForm.jsx`'s generator to guarantee all 4 character classes using Web Crypto (`crypto.getRandomValues`) with live 5-point requirement feedback including "Not same as Email".
  - Moved the invisible honeypot input after the `email` and `password` fields and added explicit form `method="post"` + `autoComplete="on"` on both `AdminLogin.jsx` and `Login.jsx` so browser password managers reliably recognize credentials and offer "Remember / Save password", alongside verified `remember` recaller cookies.

### [SEC-06 / SEC-07 / SEC-08] Medium & Low — CMS Block Sanitization, MIME-Derived Uploads, Admin `?secret=` Stripping, GeoIP & SQL `LIKE` Escaping
- **CMS XSS & Scheme Guards (`AdminPageController.php`, `BlockRenderer.jsx`, `StudentController.php`):**
  - Added recursive `sanitizeBlocksPayload()` stripping `javascript:`, `vbscript:`, and `data:text/html` links and CSS injection characters before saving blocks.
  - Added `safeUrl()` and `getEmbedUrl()` validation in `BlockRenderer.jsx`, enforced `ALLOW_UNKNOWN_PROTOCOLS: false` in DOMPurify, and restricted Student Project `repo_url`/`live_url` to `https?://`.
- **Upload Integrity (`AdminMediaController.php`, `LmsFileService.php`):**
  - Resolved image extensions via `$file->extension()` (validated MIME) rather than untrusted client extensions, and blocked image extension/MIME mismatches in private payment-proof uploads.
- **Admin URL & GeoIP Hardening (`ProtectAdminUrl.php`, `AdminSettingController.php`, `GeoIPService.php`):**
  - Stripped `?secret=...` from GET URLs after setting the `HttpOnly` HMAC cookie (with request-aware `$request->isSecure()`), blocked reserved system routes from `custom_admin_slug`, and validated non-private public IPs via `FILTER_VALIDATE_IP | FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE` before GeoIP lookup.
- **SQL Wildcard Escaping (`app/Support/SqlHelper.php`):**
  - Escaped `\`, `%`, `_` across Admin/Student/Public `LIKE` search queries.

### [UI-01] Header & White Hero Overlay Alignment
- **Affected Files:** `resources/js/Layouts/PublicLayout.jsx`, `resources/js/Components/BlockRenderer.jsx`, `resources/js/Pages/Admin/PageEdit.jsx`, `database/seeders/Code2WorkPagesSeeder.php`
- **Fixes Applied:**
  - Upgraded the site header & dropdown navigation in `PublicLayout.jsx` to a clean crisp white sticky bar (`#ffffff`, `#0f172a` text, theme accent pills & CTAs).
  - Fixed `BlockRenderer.jsx` background-overlay luminance computation so white/light frosted overlays (`bg_overlay_color: #ffffff`) over hero background photography render dark high-contrast typography automatically across `hero` and `lms_hero_portal` widgets instead of forcing dark backgrounds/white text.
  - Updated all seeded public page hero blocks (`Code2WorkPagesSeeder.php`) and `PageEdit.jsx` default Hero/LMS Hero presets to White Hero with Background Image + White Frost Overlay (`bg_image_opacity: 26-28`, `bg_overlay_color: '#ffffff'`, `bg_overlay_opacity: 84`), plus added **White Frost** / **Dark Overlay** one-click presets inside the Page Editor.

---

## 3. Dependency Advisories (`DEP-01`)
Audited with `composer audit --no-interaction` and `npm audit`:
- **Composer (`composer audit`):** Reported security advisories affecting 14 packages in `composer.lock` (`guzzlehttp/guzzle`, `guzzlehttp/psr7`, `laravel/framework`, `laravel/pint`, `league/commonmark`, `league/flysystem`, `nesbot/carbon`, `symfony/error-handler`, `symfony/http-foundation`, `symfony/http-kernel`, `symfony/mailer`, `symfony/mime`, `symfony/routing`, `vlucas/phpdotenv`).
- **NPM (`npm audit`):** Reported 12 advisories (`4 moderate`, `5 high`, `3 critical`) driven by dev-only build tooling (`vite 8.0.0–8.1.5`, `source-map-js`, `shell-quote`). Compiled production bundles in `public/build/` do not expose the Vite dev server, though upgrading `vite >= 8.1.7` and running `composer update` in a controlled release window is recommended.

---

## 4. Production Deployment Security Checklist
Before deploying to production, verify `.env` and server configuration:
1. `APP_ENV=production` and `APP_DEBUG=false` (never deploy with debug stack traces enabled).
2. `APP_URL=https://yourdomain.com` (HTTPS terminated via TLS 1.2/1.3).
3. `SESSION_SECURE_COOKIE=true`, `SESSION_HTTP_ONLY=true`, `SESSION_SAME_SITE=lax`, `SESSION_ENCRYPT=true`.
4. Store real `razorpay_key_id`, `razorpay_key_secret`, and `razorpay_webhook_secret` only in the server `settings` table via **Admin -> Settings -> Payments**; configure Razorpay Webhook URL to `https://yourdomain.com/payments/razorpay/webhook` subscribed to `payment.captured` and `payment.failed`.
5. Keep `storage/app/private/lms` non-public (never symlink private disk into `public/`).
6. Rotate any default seeded credentials immediately after initial staging/production setup and configure a strong `custom_admin_slug` + `admin_login_key`.

---

## 5. Pass #2 Comprehensive Re-Audit Findings & Cart / Abandoned Checkout Hardening (December 18, 2026)

A follow-up zero-skip inspection audited all remaining models, controllers, Blade views, route parameters, Ziggy references, frontend URL sinks, and production/dev dependency trees.

### Confirmed Pass #2 Findings & Remediations

- **[SEC-09] High — `Payment` Model Internal Field Over-Exposure (`app/Models/Payment.php`):**
  - *Issue:* Unlike `LearningMaterial`, `Assignment`, and `AssignmentSubmission`, `Payment` defined no `$hidden` list, causing `proof_path` (private storage path), `gateway_signature`, and raw webhook `meta` JSON to serialize into browser Inertia props (`Student/Payments`, `Student/Checkout`, `Admin/Lms/Payments`, `Admin/Lms/StudentShow`).
  - *Fix:* Added `protected $hidden = ['proof_path', 'gateway_signature', 'meta'];` while keeping the safe boolean `has_proof` accessor.
- **[SEC-10] High — Student Profile URL Validation & Frontend URL/Embed Sinks (`StudentController.php`, `safeUrl.js`, `CoursePlayer.jsx`, `EventDetail.jsx`, `Projects.jsx`, `Admin/Lms/Assignments.jsx`, `BlockRenderer.jsx`):**
  - *Issue:* `StudentController::updateProfile()` validated `github_url`/`linkedin_url` with `url` only (missing `regex:/^https?:\/\//i`); `CoursePlayer.jsx` and `EventDetail.jsx` matched YouTube/Vimeo embeds via `.includes(...)` substring checks instead of strict hostname parsing; `EventDetail.jsx` called `window.open(mediaUrl, '_blank')` without `'noopener,noreferrer'`; several dynamic `<a href={...}>` tags lacked scheme filtering.
  - *Fix:* Added `'regex:/^https?:\/\/[^\s]+$/i'` in `StudentController::updateProfile()`, extracted shared `resources/js/utils/safeUrl.js` (`safeHttpUrl` + strict `new URL(...).hostname` parser `safeVideoEmbedUrl`), added `'noopener,noreferrer'`, and wrapped dynamic hrefs with `safeHttpUrl` / `safeUrl`.
- **[SEC-11] High — Production Dependency Vulnerability (`package.json`, `package-lock.json`):**
  - *Issue:* `npm audit --omit=dev` flagged 7 high-severity XSS advisories in `dompurify <=3.4.18` (installed `3.4.12`).
  - *Fix:* Updated `dompurify` cleanly; `npm audit --omit=dev` now reports **0 vulnerabilities**. (Note: `composer audit` still flags 106 advisories across 14 upstream PHP packages in `composer.lock` and dev-only `npm audit` flags 11 advisories in dev tooling such as `vite` — schedule controlled `composer update` and Vite toolchain upgrades during a planned release window.)
- **[URL-02] Medium — Dead Breeze Profile References Removed (`AuthenticatedLayout.jsx`, `ProfileController.php`, `Pages/Profile/*`):**
  - *Issue:* Static audit caught broken `route('profile.edit')`, `route('profile.update')`, and `route('profile.destroy')` calls in unused Breeze artifacts after `/student/profile` replaced `/profile`.
  - *Fix:* Updated `AuthenticatedLayout.jsx` to point to `student.profile` / `admin.profile.index` and removed dead `ProfileController.php` and `resources/js/Pages/Profile/*`.
- **[SEC-12] & [BUG-01] Medium — Role Guards, Cache Invalidation, `LIKE` Escaping & Upload Hygiene (`StudentController.php`, `AdminInstructorController.php`, `AdminCertificateController.php`, `AdminSeoController.php`, `AdminBlogController.php`, `AdminEventController.php`, `PublicController.php`, `app.blade.php`):**
  - Blocked `is_admin` users from mutating student enrollments/projects/profiles (`403`) while retaining admin certificate preview access.
  - Applied `SqlHelper::escapeLike()` to searches in `AdminInstructorController` and `AdminCertificateController`.
  - Cleared `cache()->forget('public_settings')` alongside `'global_settings'` in `AdminSeoController::updateGlobalSeo()`.
  - Enforced `->where('status', 'published')` on `PublicController::about()`, `contact()`, `events()`, and prioritized published `home`, plus normalized inquiry emails in `registerEvent()`.
  - Prioritized server MIME extension `$file->extension()` in `AdminBlogController::resolveCoverImage()`, guarded `/storage/` deletion in `AdminEventController`, and included `custom_admin_slug` routes in `app.blade.php` `noindex` logic.
- **[UI-02] Medium — Dark-Theme Contrast & Stale Copy (`Student/Profile.jsx`, `Public/EventDetail.jsx`, `BlockRenderer.jsx`):**
  - Replaced hardcoded `#ffffff`/`#e2e8f0` card surfaces in `Student/Profile.jsx` with `var(--bg-card)`/`var(--border-color)`, fixed invisible `color: '#fff'` textarea + stale wording in `EventDetail.jsx`, and replaced hardcoded rust button gradients (`#8f4c33`) in `BlockRenderer.jsx` with `var(--btn-primary-bg)`/`var(--btn-primary-text)`.

### Course Cart & Abandoned Checkout Tracking Security Model (`CartTrackingService`)
- **Database Persistence (`course_cart_items` & `CourseCartItem`):** Uniquely indexed per `(user_id, course_id)` tracking `in_cart` → `checkout_started` → `payment_abandoned` | `converted` | `removed` with price/currency snapshot, gateway `payment_id`, abandonment reason, and admissions `follow_up_status`.
- **Guest-to-Student Handoff:** `POST /cart/add/{courseId}` stores `pending_cart_course_id` in session for guests and materializes the cart item immediately after student authentication (`AuthenticatedSessionController::store` / `RegisteredUserController::store`).
- **IDOR & RBAC Enforcement:** `/student/cart*` routes scope every lookup to `$request->user()->id` (`404` on cross-student access) and block admins; `/admin/lms/cart-checkouts*` routes require `['auth', 'admin']` (`403` for students).

---

## 6. Pass #3 Email Suite, Mobile OTP Login, Custom Admin Logout & Dynamic Branding Audit

### Added Security & Reliability Controls
- **Transactional Student Email Suite (`StudentMailService`, `App\Mail\*`, `AppServiceProvider`):** Branded HTML emails (`PaymentInvoiceMail`, `CartReminderMail`, `CourseCompletionCertificateMail`, `MobileOtpMail`, plus custom `ResetPassword` and `VerifyEmail` notifications) dynamically read Admin branding (`site_name`, `primary_color`, `contact_email`, `site_url`, SMTP settings) and render user-supplied values safely via auto-escaped Blade `{{ }}` expressions without unescaped `{!! !!}` output.
- **Hardened Mobile Number + OTP Student Login (`MobileOtpService`, `MobileOtpAuthController`, `PhoneHelper`, `MobileOtpCode`):**
  - Controlled via Admin Settings (`enable_mobile_otp_login`, `otp_delivery_channel`, `otp_expiry_minutes`, `otp_webhook_url`, masked `otp_webhook_secret`). Returns `403` when disabled.
  - CSPRNG 6-digit OTPs (`random_int(100000, 999999)`) stored exclusively as bcrypt hashes (`code_hash` hidden on `MobileOtpCode`), invalidated after 5 wrong guesses inside `DB::transaction()` + `lockForUpdate()`, rate-limited + 45-second per-account resend cooldown, honeypot + `BlockedIp` enforced, enumeration-safe responses, admin accounts strictly excluded, and SMS/WhatsApp webhooks validated against HTTPS + non-private/non-reserved IPs (SSRF protection).
- **Custom Admin URL Post-Logout & Routing Fix (`ProtectAdminUrl`, `AuthenticatedSessionController`, `AdminAuthenticatedSessionController`, `routes/web.php`):**
  - Added `GET /{adminSlug}` (`admin.custom.root`) with public CMS page fallback, normalized lowercase slug matching, HMAC secret proof refresh during admin authentication/settings save, and admin-aware `logout` redirect back to `/{custom_admin_slug}/login` so revisiting the custom portal URL after logging out never triggers a `404`.
- **Single-Source-of-Truth Dynamic Branding & Auth Password UX (`Setting::siteName()`, `HandleInertiaRequests`, `PublicController::localizePage`, `resources/js/lib/branding.js`, `PasswordField.jsx`, `passwordStrength.js`):**
  - Replaced hardcoded brand titles, headers, footers, email subjects, and fallback copy across Laravel, Blade SEO/OG meta tags, and React layouts/pages with live `site_name` (falling back neutrally to `Application` when unset) and localized `{site_name}`/`{contact_email}`/`{year}` tokens.
  - Upgraded Student Login, Admin Login, Reset Password, and Student Registration with accessible `Eye`/`EyeOff` password visibility toggles, live confirmation match checks (blocking mismatched form submission), and a 4-tier strength indicator (`Weak`, `Fair`, `Good`, `Strong`) synchronized with backend `StrongPasswordNotEmail` rules (always enforced authoritatively on the server).

---

## 7. Latest Verification Results
- Verified via `npm run build`, `php artisan route:list`, and the full `php vendor/bin/phpunit --testdox` suite (including `EmailsAndMobileOtpTest`, `AuthenticationTest`, and `DynamicBrandingAndPasswordAuditTest`).
- **Remaining Limitations:** Live Razorpay gateway callbacks, live SMTP/SMS webhook endpoints, browser visual/console inspection in a running Chromium session, and staging web server headers remain out of scope for offline PHPUnit tests and must be smoke-tested in staging. Upstream `composer audit` advisories and dev-only Vite `npm audit` advisories require a separate dependency-upgrade cycle.
