# CODE2WORK — Security Audit Report

**Audit Date:** 2026-12-22  
**Framework Baseline:** Laravel `13.21.1` / PHP `8.3.28` / OWASP Top 10 & ASVS-aligned review  
**Finding ID Convention:** `SEC-001` through `SEC-012`  
**Confidentiality Note:** Zero `.env` secrets, credentials, tokens, or API keys are reproduced in this report.

---

## 1. Security Domain Review Summary

### 1.1 Authentication & Session Security
- **Strengths Observed:** Separate student (`/login`, `AuthenticatedSessionController`) and admin (`/admin/login` or `/{custom_admin_slug}/login`, `AdminAuthenticatedSessionController`) login pipelines strictly reject cross-role logins (`is_admin` checked on `web` guard). Passwords enforce `StrongPasswordNotEmail` (`min 8`, 4 character classes, banned list, non-email local-part check) across registration, resets, student/admin creation, and profile changes. Login throttling (`LoginRequest` + `max_login_attempts` / `lockout_duration_minutes`), bot honeypot checks, and IP blocking (`BlockedIp`) are active. `MobileOtpService` enforces CSPRNG `random_int(100000, 999999)`, `Hash::make`, 45s cooldown, max 5 attempts, and SSRF protection on custom SMS webhooks.
- **Weaknesses:** Cleartext HTTP GeoIP lookup (`SEC-004`), hardcoded `APP_KEY` fallback in `OpaqueId` (`SEC-007`), no Admin 2FA (`FEAT-008`), and no automated session-revocation UI on password change for concurrent devices.

### 1.2 Authorization, RBAC & Access Control
- **Strengths Observed:** All `/admin/*` routes enforce `['auth', 'admin']`; `ProtectAdminUrl` runs before `Authenticate` (`bootstrap/app.php:37-40`) so unauthenticated `/admin` probes return `404` when stealth mode is active. Student routes verify ownership (`user_id === Auth::id()`) and active `Enrollment` on lessons, materials, assignments, submissions, projects, payments, proofs, carts, and certificates.
- **Weaknesses:** Purely binary `is_admin` boolean authorization with zero Laravel Policies/Gates or granular permissions (`SEC-001`), and `is_admin` remains in `User::$fillable` (`SEC-005`).

### 1.3 Payments, Files, XSS & Secrets Exposure
- **Strengths Observed:** Server-authoritative pricing (`Course::$effective_price`), HMAC-SHA256 verification with `hash_equals()`, replay blocking (`gateway_payment_id`), `lockForUpdate()` transactions in `PaymentController`, private disk storage (`storage/app/private/lms` & proofs) with `$hidden` path columns, SVG upload blocking, `DOMPurify` + `safeHttpUrl()` in React, `PUBLIC_SETTING_ALLOWLIST` in `HandleInertiaRequests.php`, and masked secrets in `AdminSettingController::index()`.
- **Weaknesses:** Plaintext secrets at rest in `settings` (`SEC-002`), partial audit logging (`SEC-003`), weak SEO input validation (`SEC-006`), split upload directories without EXIF stripping (`SEC-008`), unquoted CSS `url(...)` in `BlockRenderer.jsx` (`SEC-009`), critical PHP/NPM advisories (`SEC-012`), and debug/storage misconfigurations (`SEC-010`, `SEC-011`).

---

## 2. Detailed Security Findings

| ID | Severity | Title | Affected File(s) & Lines | Priority |
|---|---|---|---|---|
| **SEC-012** | Critical | Known Critical & High Vulnerabilities in PHP & NPM Dependencies | `composer.lock`, `package-lock.json`, `composer.json`, `package.json` | Immediate |
| **SEC-001** | High | Lack of Granular RBAC / Policies & Unverified Peer Admin Password/Account Actions | `app/Http/Controllers/AdminProfileController.php:110-148`, `app/Http/Middleware/AdminMiddleware.php` | P1 |
| **SEC-002** | High | Third-Party Secrets & Admin Login Key Stored Plaintext in Database | `app/Http/Controllers/AdminSettingController.php:220-232`, `app/Providers/AppServiceProvider.php:70-82` | P1 |
| **SEC-003** | High | Incomplete Administrative Audit Logging Across 10 Admin Controllers | `app/Services/AdminAuditService.php`, `AdminLmsController`, `AdminProfileController`, `AdminBlogController`, etc. | P1 |
| **SEC-004** | High | Cleartext HTTP Request to GeoIP Provider (`ip-api.com`) Exposes User IPs in Transit | `app/Services/GeoIPService.php:37` | P1 |
| **SEC-005** | High | `is_admin` Included in `User::$fillable` (Mass-Assignment Privilege Escalation Risk) | `app/Models/User.php:30` | P1 |
| **SEC-006** | Medium | Weak Input Validation in Global SEO Settings (`og_image`, `google_analytics_id`) | `app/Http/Controllers/AdminSeoController.php:172-187` (vs `AdminSettingController.php:83`) | P2 |
| **SEC-007** | Medium | Static Default Key Fallback in `OpaqueId::deriveDomainKey()` Instead of Fail-Closed | `app/Support/OpaqueId.php:68` | P2 |
| **SEC-008** | Medium | Public Uploads Split Across `public/uploads/*` Without Image Re-Encoding / EXIF Strip | `app/Http/Controllers/AdminMediaController.php:68-83`, `AdminBlogController.php:320-341` | P2 |
| **SEC-009** | Medium | Unquoted Dynamic `url(${...})` CSS Background Interpolation in `BlockRenderer` | `resources/js/Components/BlockRenderer.jsx:1958,5262,5281` | P2 |
| **SEC-010** | Medium | `AdminSettingController::index()` Secret Masking vs Raw Read Paths & Boot DB Access | `app/Providers/AppServiceProvider.php:70`, `config/app.php:42` (`APP_DEBUG` in local) | P2 |
| **SEC-011** | Low | `AdminController::dashboard()` Exposes `route_key` & Raw Admin Audit IP Logs Without Role Scoping | `app/Http/Controllers/AdminController.php:268-279`, `AdminProfileController.php:40` | P3 |

---

### SEC-012 — Known Critical & High Vulnerabilities in Composer & NPM Dependencies (Confirmed via `composer audit` & `npm audit`)
- **Evidence:**
  - `composer audit --format=json` identified **107 advisories across 14 packages**:
    - `laravel/framework` (35 advisories; installed `13.21.1`): **Critical** `PKSA-b41t-wbzk-9q51` / `CVE-2026-114509` (*Token-based API guard Auth Bypass*, fixed `>=13.27.0`); **High** `CVE-2026-142610` (*Numeric validation resource exhaustion*, fixed `>=13.44.1`); **High** `CVE-2026-142612` (*DoS via crafted JSON request body*, fixed `>=13.38.0`).
    - `symfony/http-foundation` (14 advisories: 4 high, 8 medium, 2 low), `league/commonmark` (16 advisories: 9 high, 6 medium, 1 low), `symfony/http-kernel` (8 advisories: 2 high), `symfony/mime` (6 advisories: 3 high), `guzzlehttp/guzzle` (8 advisories: 2 high), `symfony/routing` (6), `symfony/mailer` (4), `vlucas/phpdotenv` (4), `nesbot/carbon` (2), `guzzlehttp/psr7` (1), `symfony/error-handler` (1), `laravel/pint` (1), `league/flysystem` (1).
  - `npm audit --json` identified **11 vulnerabilities** across 271 packages (**3 Critical, 4 High, 4 Moderate**): `vite` `8.0.0–8.1.6` (Critical RCE on network-exposed dev server `GHSA-p4f5-76q4-ffq7` + path bypass + launch-editor command injection), `concurrently` (Critical), `shell-quote` (Critical), `axios` (`1.0.0–1.19.0`, High), `follow-redirects` (High), `nanoid` (High), `source-map-js` (High).
- **Impact:** Production exposure to framework DoS/JSON parsing attacks and API guard bypass if Sanctum/token guards are enabled; developer machine RCE if Vite dev server is exposed (`--host`).
- **Remediation:** Run `composer update laravel/framework guzzlehttp/guzzle symfony/* league/commonmark` and `npm audit fix` / upgrade Vite (`>=8.1.7`), `axios`, and `concurrently`, then re-run full PHPUnit & `npm run build`.

---

### SEC-001 — Binary `is_admin` Model & Unprotected Peer Admin Mutations
- **Affected Files:** `app/Http/Controllers/AdminProfileController.php:110-148`, `app/Http/Middleware/AdminMiddleware.php:18-28`, `app/Models/User.php:30`
- **Evidence:** Any account with `is_admin = true` possesses identical unrestricted privileges across settings, payment approvals, student data, and admin account lifecycle. In `AdminProfileController::updateAdminPassword()` (`:110-124`) and `deleteAdmin()` (`:129-148`), any admin can reset another admin's password or delete any peer admin account **without supplying their own `current_password`**, and without creating an audit log entry.
- **Impact:** Compromise of a single low-privilege staff/instructor admin session allows full horizontal takeover or deletion of primary administrator accounts without forensic trace.
- **Remediation:** Introduce role tiers (`super_admin`, `lms_manager`, `finance_admin`, `content_editor`) via Laravel Policies/Gates, require `current_password` verification for peer admin password resets/deletions, and log all admin account mutations in `AdminAuditService`.

---

### SEC-002 — Plaintext Secret Storage in `settings` Table
- **Affected Files:** `app/Http/Controllers/AdminSettingController.php:220-232`, `app/Providers/AppServiceProvider.php:70-82`, `app/Services/RazorpayService.php`, `app/Services/MobileOtpService.php`
- **Evidence:** `smtp_password`, `razorpay_key_secret`, `razorpay_webhook_secret`, `otp_webhook_secret`, and `admin_login_key` are persisted verbatim in `settings.value` as plaintext `TEXT` columns (`2026_07_23_102209_create_settings_table.php:17`).
- **Impact:** Any SQL injection, backup leak, or read-only database compromise immediately exposes live payment gateway secrets, webhook signing keys, SMTP passwords, and the stealth admin login bypass key.
- **Remediation:** Encrypt sensitive keys at rest using `Crypt::encryptString()` via a centralized `Setting::getSecret()` / `Setting::setSecret()` helper, decrypting gracefully with backward compatibility during migration.

---

### SEC-003 — Audit Logging Coverage Gaps Across 10 Admin Controllers
- **Affected Files:** Verified via repo-wide search of `AdminAuditService::log`: present ONLY in `AdminEventController`, `AdminPageController`, `AdminPaymentController`, `AdminSecurityController`, `AdminSettingController`.
- **Missing Coverage:** `AdminLmsController` (student deletion, enrollment changes, assignment grading, certificate revocation), `AdminProfileController` (admin creation, password reset, admin deletion), `AdminCertificateController`, `AdminInstructorController`, `AdminBlogController`, `AdminMenuController`, `AdminInquiryController`, `AdminCartCheckoutController`, `AdminSeoController`, `AdminMediaController`, and `AdminAuthenticatedSessionController` (admin login/logout events in `admin_audit_logs`).
- **Impact:** Sensitive financial, academic credential, and account-takeover operations leave incomplete administrative accountability.
- **Remediation:** Add `AdminAuditService::log()` calls to all remaining administrative state mutations and auth events.

---

### SEC-004 — Cleartext HTTP External GeoIP Requests
- **Affected File:** `app/Services/GeoIPService.php:37`
- **Evidence:** `Http::timeout(2)->get("http://ip-api.com/json/{$ip}?fields=...")` transmits user/admin client IP addresses over unencrypted HTTP during login tracking (`LoginRequest.php`).
- **Impact:** Passive network observers can inspect authentication activity metadata or tamper with stored geolocation fields (`country`, `isp`, coordinates) in `login_attempts`.
- **Remediation:** Switch to an HTTPS-capable GeoIP endpoint or local MaxMind GeoLite2 `.mmdb` database (zero external network latency or leak).

---

### SEC-005 — Mass-Assignment Exposure of `is_admin` on `User` Model
- **Affected File:** `app/Models/User.php:30`
- **Evidence:** `'is_admin'` is listed inside `$fillable`. Although current controllers construct explicit validated payloads, `$fillable` exposes privilege flags to any future `$user->update($request->all())` or overly broad FormRequest bug.
- **Remediation:** Remove `'is_admin'` from `User::$fillable`; set `$user->is_admin = ...; $user->save();` explicitly in `AdminProfileController::storeAdmin()` and seeders.

---

### SEC-006 — Weak SEO Input Validation vs `AdminSettingController`
- **Affected File:** `app/Http/Controllers/AdminSeoController.php:172-187`
- **Evidence:** `updateGlobalSeo()` validates `'og_image' => 'nullable|string|max:1000'` (no URL/path regex — permits `javascript:` URIs into `<meta property="og:image">` in `app.blade.php`), and `'google_analytics_id' => 'nullable|string|max:50'` (whereas `AdminSettingController.php:83` validates `regex:/^(G-[A-Z0-9]+|UA-\d+-\d+)$/i`; `app.blade.php:136` mitigates script execution via runtime regex, leaving invalid data persisted). `'robots_content'` (`AdminSeoController`) accepts arbitrary text up to `10000` chars.
- **Remediation:** Reuse shared FormRequest/regex rules between `AdminSeoController` and `AdminSettingController` for `og_image`, `google_analytics_id`, and `twitter_site`.

---

### SEC-007 — Predictable Fallback Secret in `OpaqueId::deriveDomainKey()`
- **Affected File:** `app/Support/OpaqueId.php:68`
- **Evidence:** `$appKey = (string) config('app.key', 'fallback-key-change-me');`
- **Impact:** If `APP_KEY` is ever unset in an environment, HMAC tags silently compute against a publicly known string instead of failing closed.
- **Remediation:** Throw a `\RuntimeException('Application APP_KEY must be configured for OpaqueId.')` if `empty(config('app.key'))`.

---

### SEC-008 — Split Public Upload Handling & Lack of Image Re-Encoding
- **Affected Files:** `app/Http/Controllers/AdminMediaController.php:68-83`, `app/Http/Controllers/AdminBlogController.php:320-341`
- **Evidence:** Direct file moves into `public/uploads/media` and `public/uploads/blog` rely on Laravel `image|mimes:...` validation and derived extension, without stripping EXIF metadata (GPS, camera metadata) or re-encoding uploaded raster images via GD/Imagick, and inconsistently bypass `Storage::disk('public')` used by Settings/Events/Courses.
- **Remediation:** Unify media uploads onto a single storage strategy and re-encode uploaded raster images (stripping EXIF/embedded polyglot payloads) before saving.

---

### SEC-009 — Unquoted Dynamic CSS `url(${...})` in `BlockRenderer.jsx`
- **Affected File:** `resources/js/Components/BlockRenderer.jsx:1958,5262,5281`
- **Evidence:** Line `1958` interpolates `backgroundImage: slide.bg_image ? 'url(' + slide.bg_image + ')' : 'none'` without `safeUrl()`, and lines `5262` and `5281` interpolate `url(${safeSectionBgImage})` unquoted (parentheses inside query strings/filenames can break out of CSS `url(...)` even when `"`/`<`/`>` are stripped).
- **Remediation:** Pass `slide.bg_image` through `safeUrl()` and quote all CSS `url("${...}")` wrappers alongside strict URL encoding (`encodeURI`).

---

### SEC-010 & SEC-011 — Operational Hardening Notes
- **SEC-010 (Production Config Check Required):** Workspace `.env` currently runs local debug (`Debug Mode .. ENABLED` in `php artisan about`). Production deployments must enforce `APP_DEBUG=false`, `APP_ENV=production`, `SESSION_SECURE_COOKIE=true`, `SESSION_HTTP_ONLY=true`, and `QUEUE_CONNECTION` worker supervision.
- **SEC-011 (Honeypot & Bot Verification):** `CheckMaintenanceMode` and `SecurityHeaders` operate cleanly, though `SecurityHeaders.php` CSP allows `'unsafe-inline'` for Vite/ThemeProvider `<style>` injection and Razorpay widgets (acceptable baseline, worth tightening with nonces long-term).
