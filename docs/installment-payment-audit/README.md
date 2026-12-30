# Installment Invoices, Automated Reminders & Follow-Up System — Overview

## Architecture Summary
The installment invoicing, automated reminder, and admin notification workflows integrate directly into the existing Laravel 13 + Inertia/React LMS payment architecture without duplicating payment tables or mail transports.

### Core Components
1. **Invoicing (`App\Services\InvoiceService`, `App\Models\Invoice`, `resources/views/invoices/show.blade.php`):**
   - Generates unique sequential invoice numbers (`INV-YYYY-XXXX` and `CN-YYYY-XXXX` for credit notes) inside a database transaction with `lockForUpdate()`.
   - Synchronizes `invoices` records from verified `payments` records (`pending` on offline submission, `paid` receipt on Razorpay/offline verification, `refunded`/`partially_refunded` + Credit Note on admin refund).
   - Preserves historical invoice numbers and snapshots course fee, previously paid amount, current installment amount, remaining balance, and installment schedule.
2. **Automated & Manual Reminders (`App\Services\InstallmentReminderService`, `App\Jobs\SendInstallmentReminderJob`, `App\Console\Commands\SendInstallmentRemindersCommand`):**
   - Scheduled hourly in `routes/console.php` via `Schedule::command('installments:send-reminders')->hourly()->withoutOverlapping()`.
   - Evaluates configurable offsets (`reminder_days_before` default `7,3,1`, `reminder_send_due_today`, `auto_overdue_reminders_enabled`, `reminder_days_after` default `1,3,7`, `reminder_max_count`, `reminder_timezone`).
   - Enforces a unique database `event_key` in `installment_reminder_logs` to prevent duplicate reminders across retries or scheduler restarts.
   - Revalidates live payment status immediately inside `InstallmentReminderService::deliverReminderLog()` before calling `Mail::to(...)->send(...)`, skipping automatically if the installment or full course balance was paid.
3. **Branded Email Templates (`App\Mail\InstallmentLifecycleMail`, `resources/views/emails/installment-lifecycle.blade.php`):**
   - Covers `plan_created`, `upcoming_reminder`, `due_today`, `overdue_reminder`, `payment_success`, `payment_failed`, `plan_completed`, `offline_submitted`, `offline_approved`, and `offline_rejected`.
4. **Admin Notification Centre (`App\Services\AdminNotificationService`, `App\Models\AdminNotification`, `resources/js/Layouts/AdminLayout.jsx`):**
   - Records actionable alerts for installment enrollment, payments paid/failed, offline submissions/approvals/rejections, overdue installments, failed reminder deliveries, refunds, and completed plans.
5. **Student & Admin Portals:**
   - **Student Dashboard (`resources/js/Pages/Student/Dashboard.jsx`) & Student Payments (`resources/js/Pages/Student/Payments.jsx`)**: Installment Reminder & Invoice Centre with upcoming/due/overdue items, Pay Now action, and authenticated View/Print/Download Invoice links.
   - **Admin Installments (`resources/js/Pages/Admin/Lms/Installments.jsx`) & Payments (`resources/js/Pages/Admin/Lms/Payments.jsx`) & Settings (`resources/js/Pages/Admin/Settings.jsx`)**: Reminder delivery logs with Retry action, Refund & Credit Note modal, and configurable reminder/invoice settings.
