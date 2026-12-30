# Installment System & Settings — Code Audit, Bug Report & Improvement Roadmap

**Audit Date:** 2026-12-22  
**Scope:** Installment plan calculation, checkout/payment processing, course completion/certificate gating, automated/manual reminders, invoicing, and admin installment settings.  
**Methodology:** Static source inspection across Laravel services, controllers, middleware, and React/Inertia pages. No application source files were modified during this audit.

---

## 1. Executive Summary

The core installment engine (`InstallmentPlanService`, `RazorpayService`, `InvoiceService`, `InstallmentReminderService`, `AdminSettingController`) enforces server-side pricing, HMAC signature verification, atomic enrollment transactions, unique invoice numbering, and duplicate-safe reminder scheduling.  

However, **9 concrete bugs, gaps, and hardening opportunities** were identified across course completion/certificate gating, mid-plan price/schedule drift, settings validation, currency consistency, overdue access policy, frontend formatting, and query scalability.

---

## 2. Confirmed Bugs & Configuration Gaps

### FINDING-01 (High) — Certificates Auto-Issued Even When Installment Balance Is Unpaid
- **Severity:** High | **Confidence:** Confirmed  
- **Affected Files:**
  - `app/Services/LmsProgressService.php` (Lines 61–76)
  - `app/Http/Controllers/StudentController.php` (Lines 422–434, 1006–1025)
- **Evidence:**  
  When `installment_unlock_policy` is `on_first_payment` (default), a student unlocks the classroom after paying Installment #1. Upon completing 100% of published lessons, `LmsProgressService::syncEnrollment()` immediately executes `Certificate::firstOrCreate(...)` and emails the verified certificate (`sendCourseCompletionCertificate($cert)`) without verifying whether tuition has been paid in full (`InstallmentPlanService::studentCoursePaymentSummary()['is_fully_paid']`).
- **Realistic Impact:** Students on a 4-installment plan can pay 25% of the fee, finish the lessons within the first billing cycle, receive an official verified certificate, and abandon remaining installments.
- **Safe Reproduction / Regression Test:**
  1. Set `installment_unlock_policy = 'on_first_payment'`.
  2. Pay only Installment #1 of a 4-installment course with 1 published lesson.
  3. Toggle the lesson as completed (`POST /student/courses/{course}/lessons/{lesson}/toggle`).
  4. Observe a `Certificate` row is created despite `remaining_balance > 0`.
- **Recommended Remediation:**
  - Add an admin setting `installment_certificate_policy` (`require_full_payment` default vs `allow_with_balance`).
  - Gate `Certificate::firstOrCreate()` in `LmsProgressService::syncEnrollment()` (and display a clear "Complete remaining balance to unlock certificate" banner in `CoursePlayer.jsx` and `Student/Certificates.jsx`).

---

### FINDING-02 (Medium) — Mid-Plan Price & Schedule Drift When Course Details Are Edited
- **Severity:** Medium | **Confidence:** Confirmed  
- **Affected Files:**
  - `app/Services/InstallmentPlanService.php` (Lines 140–238)
  - `app/Http/Controllers/AdminLmsController.php` (Lines 1085–1122)
- **Evidence:**  
  `InstallmentPlanService::studentCoursePaymentSummary()` reads `$course->effective_price`, `$course->installment_count`, `$course->installment_frequency`, and `$course->installment_plan_json` directly from the live `courses` record on every call. No immutable agreed fee or schedule snapshot is locked onto the student's `Enrollment` or first `Payment` when Installment #1 is paid.
- **Realistic Impact:** If an admin increases/decreases course tuition, changes `installment_count`, or edits custom tranches after a student has already paid Installment #1, the student's remaining balance, due dates, and subsequent checkout charges change retroactively.
- **Safe Reproduction:**
  1. Student pays Installment #1 of a 4-installment ₹40,000 course (₹10,000 paid).
  2. Admin edits course price to ₹50,000 and `installment_count` to 2.
  3. Student checkout now computes remaining balance as ₹40,000 instead of the originally agreed ₹30,000.
- **Recommended Remediation:**
  - Persist `agreed_fee`, `agreed_installment_count`, `agreed_currency`, and `agreed_schedule_json` on the `enrollments` table (or first `Payment.meta`) upon Installment #1 confirmation, and prefer that frozen snapshot inside `studentCoursePaymentSummary()`.

---

### FINDING-03 (Medium) — Unvalidated Reminder Offset Strings & Unused `reminder_frequency_hours` Setting
- **Severity:** Medium | **Confidence:** Confirmed  
- **Affected Files:**
  - `app/Http/Controllers/AdminSettingController.php` (Lines 181, 184, 186)
  - `app/Services/InstallmentReminderService.php` (Lines 39–70)
  - `resources/js/Pages/Admin/Settings.jsx` (Lines 660–710)
- **Evidence:**
  1. `AdminSettingController` validates `reminder_days_before` and `reminder_days_after` only as `nullable|string|max:40`. Invalid input like `"abc, -2, 999"` saves cleanly to `settings`, and `InstallmentReminderService::parseIntList()` silently falls back to `[7, 3, 1]` / `[1, 3, 7]` without informing the admin.
  2. `reminder_frequency_hours` (`nullable|integer|min:1|max:168`) is validated in `AdminSettingController` (Line 186) and read in `InstallmentReminderService::config()` (Line 50), but has **no input control** in `Settings.jsx` and is **never enforced** inside `processScheduledReminders()`.
- **Recommended Remediation:**
  - Validate `reminder_days_before` and `reminder_days_after` with a strict regex (`^(\d{1,3})(\s*,\s*\d{1,3})*$`) and bounds check (`1..180`).
  - Either expose `reminder_frequency_hours` in `Settings.jsx` and enforce minimum spacing between reminder sends per student/course, or remove the dead setting key.

---

### FINDING-04 (Medium) — Currency List Mismatch & Cross-Currency Balance Distortion
- **Severity:** Medium | **Confidence:** Confirmed  
- **Affected Files:**
  - `app/Http/Controllers/AdminSettingController.php` (Line 162)
  - `app/Services/InstallmentPlanService.php` (Lines 234–238, 382)
- **Evidence:**
  - `AdminSettingController` restricts `payment_currency` to `INR,USD,EUR,GBP,AUD,CAD,SGD,AED` (excluding currencies such as `LKR`, which appears in platform billing examples and tests).
  - `studentCoursePaymentSummary()` sums `Payment.amount` across all `paid` rows without verifying `Payment.currency === current payment_currency`. If an admin changes `payment_currency` from `INR` to `USD`, prior `INR` payments (e.g., `15000`) are treated as `USD 15,000` against `course->effective_price`.
- **Recommended Remediation:**
  - Expand supported ISO-4217 currencies (including `LKR`, `MYR`, etc., or validate against a currency config list).
  - Lock each student-course installment plan to the currency of its first verified payment, and block mid-plan currency mismatches on subsequent checkouts.

---

### FINDING-05 (Medium) — No Automatic Course Access Suspension for Severely Overdue Installments
- **Severity:** Medium | **Confidence:** Confirmed  
- **Affected Files:**
  - `app/Services/RazorpayService.php` (Lines 147–178)
  - `app/Http/Controllers/StudentController.php` (Lines 350–435)
- **Evidence:**  
  `installment_unlock_policy` only checks `on_first_payment` vs `on_full_payment` at the moment a payment is verified. Once an `Enrollment` is created as `active`, there is no optional setting or check to pause classroom access (`StudentController::showCourse()`) when an installment exceeds `due_date + installment_grace_days`, nor automatic access restoration alerts when the overdue tranche is paid.
- **Recommended Remediation:**
  - Add an optional `installment_suspend_overdue_access` (`0`/`1`) setting in `Admin/Settings`.
  - When enabled, show an "Installment Overdue — Pay to Resume Learning" gate in `StudentController::showCourse()` if `due_status === 'overdue_past_grace'`, and restore access + send the `access_restored` email immediately upon payment verification.

---

### FINDING-06 (Low) — Frontend `formatMoney()` Hardcodes `'en-IN'` Number Grouping
- **Severity:** Low | **Confidence:** Confirmed  
- **Affected Files:**
  - `resources/js/Pages/Student/Checkout.jsx` (Lines 10–21)
  - `resources/js/Pages/Student/Payments.jsx` (Lines 10–21)
  - `resources/js/Pages/Admin/Lms/Installments.jsx` (Lines 11–22)
- **Evidence:** `new Intl.NumberFormat('en-IN', { style: 'currency', currency })` formats `USD 100000` as `$1,00,000` (Indian numbering system) instead of `$100,000`.
- **Recommended Remediation:** Extract a shared `formatMoney(amount, currency)` helper in `resources/js/lib/currency.js` that maps `INR` → `'en-IN'` and other currencies (`USD`, `EUR`, `GBP`, `LKR`, etc.) → `'en-US'` (or configured locale).

---

### FINDING-07 (Low) — N+1 Query Pattern in `InstallmentPlanService::collectInstallmentReceivables()`
- **Severity:** Low | **Confidence:** Confirmed  
- **Affected Files:** `app/Services/InstallmentPlanService.php` (Lines 385–420)
- **Evidence:** `collectInstallmentReceivables()` loads all non-admin `Payment` rows, groups them by `user_id-course_id`, and then calls `$this->studentCoursePaymentSummary($student->id, $course)` inside the `foreach` loop — which re-queries `Payment::where('user_id', ...)->where('course_id', ...)->get()` for every student-course pair.
- **Recommended Remediation:** Pass the already-fetched `$pairPayments` collection as an optional 3rd parameter to `studentCoursePaymentSummary(int $userId, Course $course, ?Collection $prefetchedPayments = null)` to eliminate N+1 queries.

---

### FINDING-08 (Low) — Global Installment Flags Missing from `HandleInertiaRequests::PUBLIC_SETTING_ALLOWLIST`
- **Severity:** Low | **Confidence:** Confirmed  
- **Affected Files:** `app/Http/Middleware/HandleInertiaRequests.php` (Lines 27–50)
- **Evidence:** `allow_installment_payments`, `installment_default_interval`, `installment_unlock_policy`, and `installment_grace_days` are not in `PUBLIC_SETTING_ALLOWLIST`, forcing controllers to pass them ad-hoc.
- **Recommended Remediation:** Add non-secret installment policy keys (`allow_installment_payments`, `installment_unlock_policy`, `installment_grace_days`) to `PUBLIC_SETTING_ALLOWLIST` so public course cards and checkout pages always see consistent global policy state.

---

### FINDING-09 (Low) — Granular `admin_notify_*` Settings Have Backend Support Without Settings UI
- **Severity:** Low | **Confidence:** Confirmed  
- **Affected Files:**
  - `app/Services/AdminNotificationService.php` (Lines 31–33)
  - `resources/js/Pages/Admin/Settings.jsx` (Lines 672–678)
- **Evidence:** `AdminNotificationService::notify()` checks `admin_notify_{$type}` (e.g. `admin_notify_installment_overdue`, `admin_notify_payment_failed`), but `AdminSettingController` and `Settings.jsx` only persist the master `admin_notifications_enabled` toggle.
- **Recommended Remediation:** Add validation rules in `AdminSettingController` and toggle checkboxes in `Settings.jsx` so admins can selectively mute noisy alerts (such as `payment_paid`) while keeping critical alerts (`offline_submitted`, `installment_overdue`, `reminder_failed`) enabled.

---

## 3. Prioritized Improvement Roadmap

| Priority | Area | Suggested Enhancement |
|---|---|---|
| **P0** | Revenue & Academic Integrity | Gate auto-issued certificates in `LmsProgressService` behind full payment (configurable via `installment_certificate_policy`). |
| **P1** | Contract Stability | Freeze `agreed_fee`, `agreed_currency`, and `agreed_schedule_json` on Installment #1 so course edits never alter active plans. |
| **P1** | Settings Reliability | Add regex/range validation for `reminder_days_before` / `reminder_days_after` and wire `reminder_frequency_hours` into UI + scheduler. |
| **P1** | Overdue Enforcement | Optional `installment_suspend_overdue_access` policy with automatic classroom restoration upon payment. |
| **P2** | Multi-Currency & UX | Support `LKR` & additional currencies in `AdminSettingController`, lock plan currency, and unify `formatMoney()` locale handling. |
| **P2** | Performance | Eliminate N+1 queries in `collectInstallmentReceivables()` by reusing prefetched payment collections. |
