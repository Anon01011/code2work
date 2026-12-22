# CODE2WORK — Feature & Product Improvement Suggestions

**Audit Date:** 2026-12-22  
**Finding ID Convention:** `FEAT-001` through `FEAT-012`  
**Note:** Suggestions below distinguish **enhancements to partially implemented features** from **net-new capabilities**.

---

## 1. Must Have (High Business & Operational Value)

### FEAT-001 — Granular Admin Roles & Permissions (RBAC)
- **Type:** Improvement to incomplete Auth/Profile system (related to `SEC-001`)
- **Problem It Solves:** Currently every admin user (`is_admin = true`) has unrestricted super-admin powers, preventing safe delegation to instructors, admissions counselors, content editors, or finance staff.
- **Business & User Benefit:** Enables multi-staff operations without exposing SMTP/Razorpay keys or admin deletion powers to non-owners.
- **Required Modules & Dependencies:** `users` role/permission table or `spatie/laravel-permission`, Laravel Policies, `AdminMiddleware`, `AdminProfile.jsx`, `AdminLayout.jsx`.
- **Complexity:** Medium | **Priority:** P1
- **Suggested Approach:** Add `role` enum (`super_admin`, `admissions`, `instructor`, `finance`, `editor`) + capability matrix/Laravel Gates checked at controller/middleware level and mirrored in Inertia shared `auth.user.abilities`.

### FEAT-002 — Public Credential / Certificate Verification Portal (`/verify-certificate`)
- **Type:** Completes Certificate Studio (`Certificate` already mints unique `C2W-...` codes)
- **Problem It Solves:** Employers, recruiters, and institutions cannot independently verify a graduate's certificate code without a portal login.
- **Business & User Benefit:** Increases employer trust in graduates and promotes the academy organically.
- **Required Modules & Dependencies:** `PublicController`, `Certificate`, rate-limited route `GET /verify-certificate/{code?}`, new `Public/VerifyCertificate.jsx`.
- **Complexity:** Low | **Priority:** P1
- **Suggested Approach:** Accept `certificate_code`, throttle (`30,1`), and return course title, graduate name (or masked option), issue date, duration, and validity badge without exposing email/phone.

### FEAT-003 — Automated Database-Backed Queue Execution for Emails & GeoIP
- **Type:** Architectural reliability upgrade (`PERF-006`, `BUG-009`)
- **Problem It Solves:** Emails (`PaymentInvoiceMail`, `CourseCompletionCertificateMail`, `MobileOtpMail`, `CourseInquiryAdminMail`) and GeoIP lookups currently block web requests synchronously.
- **Business & User Benefit:** Eliminates checkout/webhook timeouts and cuts login latency by up to 2 seconds.
- **Required Modules & Dependencies:** `config/queue.php` (`database` driver already present), `ShouldQueue` / `DB::afterCommit()`, supervisor worker doc/health indicator in `/admin/security`.
- **Complexity:** Low | **Priority:** P1
- **Suggested Approach:** Keep OTP emails immediate (`sendNow` or fast priority), move invoices/certificates/cart-reminders/inquiry alerts + GeoIP enrichment to queued jobs with `DB::afterCommit()`.

---

## 2. Should Have (LMS, Revenue & Admin Productivity)

### FEAT-004 — Self-Hosted MP4/WebM Video Support & Shared Markdown Renderer in Classroom
- **Type:** Improvement to `CoursePlayer.jsx` & `Materials.jsx` (`UX-005`)
- **Problem It Solves:** Video lessons currently embed only YouTube/Vimeo URLs, falling back to an external link button for uploaded/CDN `.mp4`/`.webm` recordings, and lesson text ignores Markdown formatting.
- **Required Modules & Dependencies:** `CoursePlayer.jsx`, extracted `RichArticleContent.jsx` (from `BlogDetail.jsx`).
- **Complexity:** Low | **Priority:** P2
- **Suggested Approach:** Render `<video controls playsInline preload="metadata">` for validated `.mp4`/`.webm` URLs and parse Markdown cleanly via `RichArticleContent`.

### FEAT-005 — Automated Abandoned Cart Recovery Drip & Analytics
- **Type:** Improvement to `CartCheckouts` (`AdminCartCheckoutController`, `CartTrackingService`)
- **Problem It Solves:** Admins must manually inspect abandoned carts and click "Send Reminder" one-by-one.
- **Business & User Benefit:** Recovers stalled enrollments automatically at configurable intervals (e.g., 2 hours & 24 hours after `checkout_started` / `payment_abandoned`).
- **Required Modules & Dependencies:** Artisan scheduled command (`carts:send-reminders`), setting toggle in `/admin/settings`, opt-out flag on `course_cart_items`.
- **Complexity:** Medium | **Priority:** P2

### FEAT-006 — Refund Tracking & Razorpay Refund Reconciliation
- **Type:** Completes `payments` table (`status = 'refunded'` enum comment exists in migration `2026_12_18_100001_create_payments_and_course_pricing.php:27`, yet no refund endpoint/UI exists)
- **Problem It Solves:** Admins cannot mark or issue refunds or revoke course access cleanly when a tuition refund occurs.
- **Required Modules & Dependencies:** `AdminPaymentController`, `RazorpayService::refundPayment()`, `Payments.jsx`, `AdminAuditService`.
- **Complexity:** Medium | **Priority:** P2

### FEAT-007 — Admin Newsletter Subscribers Manager & Export
- **Type:** Completes `newsletter_subscribers` (`PublicController::subscribeNewsletter`)
- **Problem It Solves:** Subscribers are saved in DB (`newsletter_subscribers`) with no Admin UI to view, search, unsubscribe, or export emails.
- **Required Modules & Dependencies:** `AdminInquiryController` or dedicated tab in `InquiriesList.jsx` / `Admin/Newsletter.jsx`, CSV export.
- **Complexity:** Low | **Priority:** P2

### FEAT-008 — Admin Two-Factor Authentication (TOTP / Email 2FA) & Active Sessions View
- **Type:** Net-new Security Enhancement
- **Problem It Solves:** Protects privileged admin accounts beyond password + optional custom URL/secret key.
- **Required Modules & Dependencies:** `users.two_factor_secret` / recovery codes or Email 2FA middleware, `AdminProfile.jsx`.
- **Complexity:** Medium | **Priority:** P2

---

## 3. Nice to Have (Engagement & Reporting)

### FEAT-009 — In-Lesson Quizzes & Course Completion Gating
- **Type:** Net-new LMS Pedagogical Feature
- **Problem It Solves:** Students can click "Mark Lesson Complete" on reading/video lessons without demonstrating comprehension.
- **Business & User Benefit:** Raises academic rigor of issued certificates via configurable passing quiz scores or required graded assignments before certificate auto-issuance.
- **Required Modules & Dependencies:** `lesson_quizzes`, `quiz_questions`, `quiz_attempts` migrations/models, `CourseShow.jsx`, `CoursePlayer.jsx`, `LmsProgressService`.
- **Complexity:** High | **Priority:** P3

### FEAT-010 — Paid Workshop/Event Checkout & Capacity Enforcement
- **Type:** Completes `events.price` and `events.capacity` columns (`2026_12_20_100001_add_legal_acceptance_and_event_enhancements.php`)
- **Problem It Solves:** Events define `price` and `capacity`, yet RSVPs bypass capacity limits and ignore paid ticket amounts.
- **Required Modules & Dependencies:** `event_registrations` migration (replacing string-matched `[Workshop RSVP]` subject joins), `PublicController::registerEvent()`, optional Razorpay payment flow.
- **Complexity:** Medium | **Priority:** P3

### FEAT-011 — Coupon / Scholarship Promo Codes at Checkout
- **Type:** Net-new Revenue Feature
- **Problem It Solves:** Scholarship discounts currently require creating a separate course price or manual admin payment entry.
- **Required Modules & Dependencies:** `coupons` table (`code`, `discount_type`, `value`, `max_uses`, `expires_at`), `PaymentController`, `Checkout.jsx`.
- **Complexity:** Medium | **Priority:** P3

### FEAT-012 — CSV / Excel Financial & Enrollment Exports in Admin Dashboard
- **Type:** Net-new Admin Reporting
- **Problem It Solves:** Finance and academic coordinators cannot export filtered payment ledgers, student rosters, or progress sheets from `/admin` or `/admin/lms/*`.
- **Required Modules & Dependencies:** Streamed `Symfony\Component\HttpFoundation\StreamedResponse` CSV export endpoints with formula-injection (`=`, `+`, `-`, `@`) sanitization.
- **Complexity:** Low | **Priority:** P3
