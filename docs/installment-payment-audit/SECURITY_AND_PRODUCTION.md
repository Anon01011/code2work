# Security Audit & Production Scheduler Requirements

## Security Controls Implemented
- **Invoice Ownership & IDOR Prevention:**
  - Student routes `/student/invoices/{invoiceId}` and `/student/invoices/{invoiceId}/download` resolve opaque route keys via `Invoice::resolveOpaqueId()` and enforce `where('user_id', $request->user()->id)->firstOrFail()`.
  - Download responses set `X-Content-Type-Options: nosniff` and `Content-Disposition: attachment` with sanitized filenames.
  - Invoices are rendered dynamically from database records on authenticated endpoints rather than stored in public storage directories.
- **Payment State Integrity:**
  - Invoices only transition to `paid` / `is_receipt = true` after server-side Razorpay HMAC verification, verified webhook capture, or authorized admin approval.
  - Students cannot mark invoices paid or issue refunds; refund routes (`/admin/lms/payments/{id}/refund`) and reminder retry/manual endpoints are restricted behind `admin` middleware and recorded in `admin_audit_logs`.
- **Reminder Deduplication & Pre-Send Revalidation:**
  - `installment_reminder_logs.event_key` carries a database `UNIQUE` constraint.
  - Manual reminders enforce a 5-minute cooldown per student/course/installment.
  - `SendInstallmentReminderJob` and `deliverReminderLog()` re-query `InstallmentPlanService::studentCoursePaymentSummary()` immediately before sending email and mark the log `skipped` if paid.
  - SMTP/DSN credentials and tokens are stripped in `InstallmentReminderService::sanitizeErrorMessage()` before saving `failure_reason`.
- **Secrets Protection:**
  - Admin notification and reminder settings never serialize SMTP passwords or Razorpay secrets into Inertia shared props (`HandleInertiaRequests::PUBLIC_SETTING_ALLOWLIST`).

## Production Cron & Queue Worker Requirements
1. Configure a system cron entry running every minute:
   ```cron
   * * * * * cd /path/to/app && php artisan schedule:run >> /dev/null 2>&1
   ```
2. Run a persistent queue worker (e.g., via Supervisor) to process `SendInstallmentReminderJob`:
   ```bash
   php artisan queue:work --tries=3 --backoff=60,300
   ```
