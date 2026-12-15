# CODE2WORK Security Audit & System Resilience Report

## Executive Summary
This document summarizes the defensive security audit and remediation work performed across **CODE2WORK** (Career-Focused Engineering & Data Science Academy, CMS, and Student LMS). Inspections covered authentication, authorization, private file uploads/downloads, database access, caching, headers, and frontend XSS safety.

---

## 1. Authentication, Authorization & Role Isolation
- **Separated Auth Portals**:
  - Student `/login` and `/register` reject administrator accounts (`is_admin === true`).
  - Admin `/admin/login` and optional `/{custom_admin_slug}/login` (`AdminAuthenticatedSessionController`) reject non-admin student accounts.
- **Strict Role & Course Ownership**:
  - Admin routes (`/admin/*`) enforce `auth` and `admin` middleware (`AdminMiddleware`).
  - `AdminProfileController` scopes user password resets and deletion (`updateAdminPassword`, `deleteAdmin`) strictly to `is_admin = true` accounts.
  - Student Portal routes (`/student/*`) verify `auth`, enrollment in the specific `course_id`, and resource ownership (`user_id === Auth::id()`) across enrollments, assignments, materials, downloads, submissions, projects, and certificates.
- **Admin URL Gate & Maintenance Bypass (`ProtectAdminUrl`, `CheckMaintenanceMode`)**:
  - `ProtectAdminUrl` is prioritized ahead of `AuthenticatesRequests` in `bootstrap/app.php`, returning `404` on `/admin` and `/admin/login` when `custom_admin_slug` or `admin_login_key` is active.
  - Secret key tokens use `hash_hmac('sha256', ...)` + `hash_equals(...)` and `HttpOnly` cookie flags (`c2w_admin_secret_auth`).
  - `CheckMaintenanceMode` excludes custom admin slugs alongside `/admin*`.

---

## 2. Private LMS File Uploads & Authorized Downloads
- **Private Storage Vault (`App\Services\LmsFileService`)**:
  - Course materials, assignment starter packs, and student assignment submissions are stored on Laravel's private `local` disk (`storage/app/private/lms/...`) outside the public web root using randomized UUID filenames.
  - Internal `file_path` and `submission_file_path` columns are `$hidden` on Eloquent models and excluded from unauthenticated public queries.
  - Strict extension/MIME allowlists (`pdf, doc, docx, ppt, pptx, xls, xlsx, csv, txt, md, zip, json, ipynb`; max 15 MB admin assets, 10 MB student submissions) reject executable/script uploads (`php`, `svg`, `html`, etc.).
  - Authorized download routes (`/student/materials/{id}/download`, `/student/assignments/{id}/download`, `/student/submissions/{submissionId}/download`, and `/admin/lms/*`) verify enrollment or ownership and respond with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`.
- **Event & Media Upload Validation**:
  - `AdminMediaController` and `AdminEventController` enforce `image|mimes:jpeg,png,jpg,gif,webp|max:5120` (no SVG) and delete stale files cleanly.

---

## 3. Secrets Isolation, Validation & XSS Hygiene
- **Zero Public Secrets Leak**:
  - `HandleInertiaRequests` strips `SENSITIVE_SETTING_KEYS` (SMTP credentials, `admin_login_key`, `custom_admin_slug`) prior to caching and sharing props.
  - Google Analytics IDs and theme hex color values are strictly regex-validated in `AdminSettingController` and sanitized before SSR injection in `app.blade.php`.
- **URL & CMS Safety**:
  - `AdminMenuController` validates navigation URLs with `regex:/^(#|\/[^\s]*|https?:\/\/[^\s]+)$/i`, blocking `javascript:`, `data:`, and `vbscript:` links.
  - `AdminPageController` protects core sitemap pages (`home`, `about`, `blog`, `contact`, `events`, `pricing-scholarships`, `programs`, `learning-experience`, `career-support`, `learning-resources`) against deletion and preserves live `blocks` when saving drafts.
  - Reading-mode materials & assignments render as plain escaped text in React JSX (and pagination labels pass through `DOMPurify.sanitize`), preventing stored XSS.

---

## 4. Verification Scope & Residual Risks
- Verified via PHPUnit feature/security test suite (`php artisan test`), static hex audits, and `npm run build` in the local SQLite environment.
- Production deployment still requires TLS/HTTPS enforcement, strong unique `APP_KEY` and admin credentials (rotating seeded demo credentials), regular `composer audit` / `npm audit` dependency checks, and antivirus scanning if untrusted external user file sharing expands beyond enrolled cohorts.
