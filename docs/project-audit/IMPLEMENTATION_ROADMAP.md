# CODE2WORK — Implementation Roadmap

**Audit Date:** 2026-12-22  
**Guiding Principle:** Fix confirmed broken user workflows and critical security/dependency risks before optimizing performance or building new product capabilities.

---

## Phase 1: Critical Security, Dependency & Data Integrity (Immediate — Target Week 1)

| Task | Linked IDs | Priority | Complexity | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|
| 1.1 Fix broken raw-ID URLs in Payment Invoice & Certificate emails (`route_key` instead of `course_id`/`id`) | `BUG-001` | P1 | Low | None | Invoice & Certificate emails render valid 22-char `route_key` URLs; PHPUnit asserts clicking emailed links returns HTTP `200` for owner and `403` for other students. |
| 1.2 Upgrade vulnerable Composer & NPM packages (`laravel/framework >=13.44.1`, `symfony/*`, `guzzlehttp/guzzle`, `league/commonmark`, `vite >=8.1.7`, `axios`, `concurrently`) | `SEC-012` | P1 | Medium | Regression test pass | `composer audit` reports 0 Critical/High advisories; `npm audit` reports 0 Critical/High advisories; all 80+ PHPUnit tests & `npm run build` succeed. |
| 1.3 Encrypt sensitive `settings` secrets at rest (`Crypt::encryptString` via `Setting::getSecret`/`setSecret`) | `SEC-002` | P1 | Medium | Existing `APP_KEY` verified | `smtp_password`, `razorpay_key_secret`, `razorpay_webhook_secret`, `otp_webhook_secret`, `admin_login_key` stored encrypted in DB; existing plain values migrate safely without breaking login/payments. |
| 1.4 Remove `'is_admin'` from `User::$fillable`; fail-closed `OpaqueId` on missing `APP_KEY` | `SEC-005`, `SEC-007` | P1 | Low | Audit all `User::create/update` paths | Mass-assigning `is_admin` via `fill()`/`update()` has zero effect; `OpaqueId` throws exception if `APP_KEY` is blank. |
| 1.5 Add `current_password` requirement for peer admin actions & add `AdminAuditService::log()` across all 10 unaudited admin controllers | `SEC-001`, `SEC-003` | P1 | Medium | None | Peer admin password reset/delete prompts & verifies `current_password`; all student, course, grade, certificate, blog, menu, SEO, and admin account changes write audit logs. |
| 1.6 Switch `GeoIPService` from HTTP to HTTPS or offline MaxMind DB | `SEC-004` | P1 | Low | HTTPS provider or GeoLite2 DB | Zero cleartext HTTP external calls during authentication attempts. |

---

## Phase 2: Critical Bugs & Operational Fixes (Target Week 1–2)

| Task | Linked IDs | Priority | Complexity | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|
| 2.1 Fix `Materials.jsx` Reading Modal "Mark Lesson Complete" (`readingItem.route_key`) | `BUG-002` | P1 | Low | None | Modal completion button toggles `MaterialProgress` via `POST /student/materials/{route_key}/toggle` returning HTTP `200`/redirect without `404`. |
| 2.2 Exempt `payments/razorpay/webhook` and `verify-email*` in `CheckMaintenanceMode` | `BUG-003` | P1 | Low | None | Signed Razorpay webhook returns `200` and activates enrollment even while `maintenance_mode === '1'`. |
| 2.3 Link `public/storage` & add Admin Storage/Health check banner; fix `testSmtp()` to force `'smtp'` mailer | `BUG-004`, `BUG-010` | P1 | Low | None | `php artisan storage:link` verified; `/admin` warns if `public/storage` missing; `testSmtp()` genuinely tests SMTP transport regardless of `MAIL_MAILER=log`. |
| 2.4 Define `--accent-soft-bg` / switch to `--accent-gold-subtle`; clean Tailwind v3/v4 mismatch | `BUG-005`, `BUG-008` | P2 | Low | `npm run build` | Active Settings tabs, Student workspace pill, and Guest badges render live theme tint cleanly; `package.json` has zero unused conflicting Tailwind packages. |
| 2.5 Reconcile `AdminLmsController::updateEnrollmentProgress()` with `LessonProgress` & `LmsProgressService`; fix SEO validation & IndexNow `keyLocation` | `BUG-006`, `BUG-007`, `SEC-006` | P2 | Medium | None | Admin progress override updates sequential `LessonProgress` rows and triggers certificate issuance; `og_image` and GA ID share strict validation rules. |
| 2.6 Quote CSS `url("${...}")` in `BlockRenderer.jsx`; unify upload storage + EXIF strip | `SEC-008`, `SEC-009` | P2 | Medium | `php artisan storage:link` | All images use unified Storage + MIME re-encoding; CSS URLs safely quoted. |

---

## Phase 3: Incomplete Features & Code Hygiene (Target Week 2–3)

| Task | Linked IDs | Priority | Complexity | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|
| 3.1 Implement Granular Admin RBAC Roles & Laravel Policies (`super_admin`, `admissions`, `instructor`, `finance`, `editor`) | `FEAT-001`, `SEC-001` | P1 | Medium | Phase 1 audit complete | Unauthorized staff roles receive `403` on out-of-scope routes (e.g., instructors cannot edit Razorpay/SMTP keys). |
| 3.2 Launch Public Certificate Verification Route (`/verify-certificate/{code?}`) | `FEAT-002` | P1 | Low | None | Rate-limited public page validates `C2W-...` codes accurately without exposing student PII. |
| 3.3 Move transactional emails & GeoIP to `DB::afterCommit()` + database queue jobs | `BUG-009`, `FEAT-003`, `PERF-006` | P1 | Medium | Queue worker setup | Checkout/webhook & inquiry controllers commit DB first and dispatch mail outside row locks. |
| 3.4 Implement Newsletter Admin list/export, Paid Event checkout/capacity check, and Refund workflow | `FEAT-006`, `FEAT-007`, `FEAT-010` | P2 | Medium | Dedicated `event_registrations` migration | Subscribers viewable/exportable; events enforce capacity & optional checkout; payments support admin refund + access revocation. |
| 3.5 Remove residual Breeze scaffolding (`Dashboard.jsx`, `Welcome.jsx`, `AuthenticatedLayout.jsx`) & clean root clutter; remove unused `laravel/sanctum` if unneeded | `BUG-011` | P3 | Low | Confirm no external links depend on files | Zero dead JSX layouts/pages; root contains only standard project manifests + `README.md`. |

---

## Phase 4: Admin, Student & Auth UI/UX Polish (Target Week 3–4)

| Task | Linked IDs | Priority | Complexity | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|
| 4.1 Upgrade `Student/Profile.jsx` password fields to `PasswordField` + strength meter + full field `InputError`s | `UX-002`, `BUG-012` | P2 | Low | None | Profile password UX matches `Register.jsx`; all profile fields display server validation errors. |
| 4.2 Extract shared `RichArticleContent.jsx` Markdown component for `CoursePlayer`, `Materials`, and `Assignments` | `UX-005`, `FEAT-004` | P2 | Low | None | Lesson guides & `.mp4`/`.webm` video URLs render formatted headings, lists, code blocks, and inline HTML5 video safely. |
| 4.3 Add sticky save bar in `Settings.jsx`, accessible `<ConfirmModal />`, material usage count badge, and consistent light hero styling on `Blog.jsx` | `UX-001`, `UX-003`, `UX-004`, `UX-007`, `UX-008` | P3 | Medium | None | Zero blocking browser `confirm()` calls on primary admin LMS flows; sticky unsaved indicator & save bar in Settings. |

---

## Phase 5: Performance, Caching & Scalability (Target Week 4–5)

| Task | Linked IDs | Priority | Complexity | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|
| 5.1 Implement centralized cached `Setting::allCached()` repository with model observer invalidation; remove per-request boot DB queries | `PERF-001` | P1 | Medium | Cache driver (`database`/`redis`) | HTTP requests drop redundant `settings` & `Schema::hasTable()` queries from 5–12 to 0–1 (cached). |
| 5.2 Add pagination & SQL aggregations across Admin tables & `AdminController::dashboard()` / `AdminPaymentController::index()`; lazy-load `PublicController` block props | `PERF-002`, `PERF-003`, `PERF-004`, `PERF-005` | P2 | Medium | Updated frontend pagination controls | No unbounded `::all()` or full-table `::get()` on large Admin/Public routes; `AdminPaymentController` runs 1 SQL aggregate query. |
| 5.3 Code-split `BlockRenderer.jsx` (`232.9 kB`) & `PageEdit.jsx` (`270.5 kB`) by widget category + add DB composite indexes & log pruning | `PERF-007`, `PERF-008` | P2 | Medium | Vite build verification | Public initial JS payload shrinks by eliminating unused Page Builder widget code on simple pages; `login_attempts` / `mobile_otp_codes` auto-prune. |

---

## Phase 6 & Phase 7: New LMS Products & Final QA Verification (Target Week 5–6+)

| Task | Linked IDs | Priority | Complexity | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|
| 6.1 Optional Automated Abandoned Cart Drip, Quizzes/Assessments, Promo Coupons & Admin CSV Exports | `FEAT-005`, `FEAT-008`, `FEAT-009`, `FEAT-011`, `FEAT-012` | P3 | Medium–High | Queue worker + Phase 3–5 | Feature-flagged settings in Admin Panel with full IDOR & validation tests. |
| 7.1 Final End-to-End Staging QA (MySQL 8, Live/Sandbox Razorpay, SMTP TLS, Browser Console & Responsive Audit) | `UNVER-001`–`UNVER-004` | P1 | Medium | Staging server | Full Playwright/manual browser walkthrough + PHPUnit suite + zero console errors + clean `composer audit`/`npm audit`. |
