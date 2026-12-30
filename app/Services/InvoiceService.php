<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Setting;
use Illuminate\Support\Facades\DB;

/**
 * Generates and maintains tamper-resistant, uniquely numbered invoices,
 * installment receipts, and refund credit notes backed by verified Payment records.
 */
class InvoiceService
{
    /**
     * Generate a concurrency-safe unique invoice number (e.g. INV-2026-0001).
     */
    public function generateUniqueInvoiceNumber(?string $prefixOverride = null): string
    {
        $rawPrefix = $prefixOverride ?: (string) Setting::getValue('invoice_number_prefix', 'INV');
        $prefix = preg_replace('/[^A-Z0-9-]/', '', strtoupper(trim($rawPrefix)));
        if ($prefix === '' || strlen($prefix) > 12) {
            $prefix = 'INV';
        }

        $year = now()->format('Y');
        $likePattern = "{$prefix}-{$year}-%";

        return DB::transaction(function () use ($prefix, $year, $likePattern) {
            $existingNumbers = Invoice::where('invoice_number', 'like', $likePattern)
                ->lockForUpdate()
                ->pluck('invoice_number');

            $maxSeq = 0;
            foreach ($existingNumbers as $num) {
                $parts = explode('-', (string) $num);
                $tail = (int) end($parts);
                if ($tail > $maxSeq) {
                    $maxSeq = $tail;
                }
            }

            $nextSeq = $maxSeq + 1;
            $candidate = sprintf('%s-%s-%04d', $prefix, $year, $nextSeq);

            while (Invoice::where('invoice_number', $candidate)->exists()) {
                $nextSeq++;
                $candidate = sprintf('%s-%s-%04d', $prefix, $year, $nextSeq);
            }

            return $candidate;
        });
    }

    /**
     * Create or synchronize the authoritative Invoice record for a Payment.
     * Only creates paid receipts when Payment.status === 'paid'.
     */
    public function syncInvoiceForPayment(Payment $payment): ?Invoice
    {
        $payment->loadMissing(['user', 'course', 'enrollment']);

        if (! $payment->user || ! $payment->course) {
            return null;
        }

        return DB::transaction(function () use ($payment) {
            $existing = Invoice::where('payment_id', $payment->id)
                ->where('invoice_type', '!=', 'credit_note')
                ->lockForUpdate()
                ->first();

            if (! $existing && in_array($payment->status, ['created', 'failed'], true)) {
                return null;
            }

            $summary = app(InstallmentPlanService::class)->studentCoursePaymentSummary($payment->user_id, $payment->course);
            $courseFee = (float) ($summary['total_fee'] ?? $payment->course->effective_price);
            $totalPaidAll = (float) ($summary['paid_total'] ?? 0.0);

            if ($payment->status === 'paid') {
                $previouslyPaid = max(0.0, round($totalPaidAll - (float) $payment->amount, 2));
                $remainingBalance = max(0.0, round($courseFee - $totalPaidAll, 2));
                $invoiceStatus = Invoice::STATUS_PAID;
            } elseif ($payment->status === 'pending_verification') {
                $previouslyPaid = round($totalPaidAll, 2);
                $remainingBalance = max(0.0, round($courseFee - $totalPaidAll, 2));
                $invoiceStatus = Invoice::STATUS_PENDING;
            } elseif (in_array($payment->status, ['rejected', 'cancelled', 'failed'], true)) {
                $previouslyPaid = round($totalPaidAll, 2);
                $remainingBalance = max(0.0, round($courseFee - $totalPaidAll, 2));
                $invoiceStatus = Invoice::STATUS_CANCELLED;
            } elseif ($payment->status === 'refunded') {
                $previouslyPaid = round($totalPaidAll, 2);
                $remainingBalance = max(0.0, round($courseFee - $totalPaidAll, 2));
                $invoiceStatus = Invoice::STATUS_REFUNDED;
            } else {
                $previouslyPaid = round($totalPaidAll, 2);
                $remainingBalance = max(0.0, round($courseFee - $totalPaidAll, 2));
                $invoiceStatus = Invoice::STATUS_PENDING;
            }

            $invoiceType = $payment->payment_plan === 'installment' ? 'installment' : 'full';
            $scheduleSnapshot = $summary['tranches'] ?? null;

            $fields = [
                'enrollment_id' => $payment->enrollment_id ?? $existing?->enrollment_id,
                'invoice_type' => $invoiceType,
                'status' => $invoiceStatus,
                'payment_plan' => $payment->payment_plan ?: 'full',
                'installment_number' => $payment->installment_number,
                'total_installments' => $payment->total_installments,
                'currency' => strtoupper($payment->currency ?: 'INR'),
                'original_course_fee' => $courseFee,
                'previously_paid' => $previouslyPaid,
                'current_amount' => (float) $payment->amount,
                'tax_amount' => 0,
                'total_payable' => (float) $payment->amount,
                'remaining_balance' => $remainingBalance,
                'due_date' => $payment->due_date,
                'paid_at' => $payment->status === 'paid' ? ($payment->paid_at ?? now()) : $existing?->paid_at,
                'payment_method' => $payment->payment_method_label ?: strtoupper((string) $payment->gateway),
                'payment_reference' => $payment->receipt_number,
                'transaction_id' => $payment->gateway_payment_id ?: $payment->offline_reference,
                'schedule_snapshot' => $scheduleSnapshot,
            ];

            if ($existing) {
                $existing->update($fields);

                return $existing->fresh();
            }

            return Invoice::create(array_merge($fields, [
                'invoice_number' => $this->generateUniqueInvoiceNumber(),
                'user_id' => $payment->user_id,
                'course_id' => $payment->course_id,
                'payment_id' => $payment->id,
                'issued_at' => now(),
            ]));
        });
    }

    /**
     * Issue a Credit Note / Refund invoice and update payment + original invoice safely.
     */
    public function refundPayment(Payment $payment, float $refundAmount, string $reason, int $adminId): Invoice
    {
        return DB::transaction(function () use ($payment, $refundAmount, $reason, $adminId) {
            $lockedPayment = Payment::lockForUpdate()->findOrFail($payment->id);

            if ($lockedPayment->status !== 'paid') {
                throw new \RuntimeException('Only paid transactions can be refunded.');
            }

            $refundAmount = round($refundAmount, 2);
            if ($refundAmount <= 0 || $refundAmount > round((float) $lockedPayment->amount, 2) + 0.01) {
                throw new \RuntimeException('Refund amount must be between 0.01 and the paid transaction amount.');
            }

            $isFullRefund = $refundAmount >= (float) $lockedPayment->amount - 0.01;
            $meta = is_array($lockedPayment->meta) ? $lockedPayment->meta : [];
            $existingRefunded = (float) ($meta['refunded_amount'] ?? 0);
            $newTotalRefunded = min((float) $lockedPayment->amount, round($existingRefunded + $refundAmount, 2));
            $meta['refunded_amount'] = $newTotalRefunded;
            $meta['refund_reason'] = $reason;
            $meta['refunded_by'] = $adminId;
            $meta['refunded_at'] = now()->toIso8601String();

            $lockedPayment->update([
                'status' => $newTotalRefunded >= (float) $lockedPayment->amount - 0.01 ? 'refunded' : 'paid',
                'admin_notes' => trim(($lockedPayment->admin_notes ? $lockedPayment->admin_notes . ' | ' : '') . "Refunded {$lockedPayment->currency} {$refundAmount}: {$reason}"),
                'meta' => $meta,
            ]);

            $origInvoice = $this->syncInvoiceForPayment($lockedPayment);
            if ($origInvoice) {
                $origInvoice->update([
                    'status' => $isFullRefund ? Invoice::STATUS_REFUNDED : Invoice::STATUS_PARTIALLY_REFUNDED,
                    'refunded_amount' => $newTotalRefunded,
                    'notes' => "Refund issued: {$reason}",
                ]);
            }

            $creditNumber = $this->generateUniqueInvoiceNumber('CN');

            return Invoice::create([
                'invoice_number' => $creditNumber,
                'user_id' => $lockedPayment->user_id,
                'course_id' => $lockedPayment->course_id,
                'enrollment_id' => $lockedPayment->enrollment_id,
                'payment_id' => $lockedPayment->id,
                'invoice_type' => 'credit_note',
                'status' => Invoice::STATUS_REFUNDED,
                'payment_plan' => $lockedPayment->payment_plan ?: 'full',
                'installment_number' => $lockedPayment->installment_number,
                'total_installments' => $lockedPayment->total_installments,
                'currency' => strtoupper($lockedPayment->currency ?: 'INR'),
                'original_course_fee' => (float) ($origInvoice?->original_course_fee ?? $lockedPayment->course?->effective_price ?? $lockedPayment->amount),
                'previously_paid' => (float) ($origInvoice?->previously_paid ?? 0),
                'current_amount' => -$refundAmount,
                'tax_amount' => 0,
                'total_payable' => -$refundAmount,
                'remaining_balance' => (float) ($origInvoice?->remaining_balance ?? 0),
                'refunded_amount' => $refundAmount,
                'issued_at' => now(),
                'paid_at' => now(),
                'payment_reference' => $lockedPayment->receipt_number,
                'notes' => $reason,
            ]);
        });
    }

    /**
     * Build complete structured view data for HTML/PDF invoice rendering.
     *
     * @return array<string, mixed>
     */
    public function buildInvoiceViewData(Invoice $invoice): array
    {
        $invoice->loadMissing(['user', 'course', 'enrollment', 'payment']);

        $siteName = trim((string) Setting::getValue('site_name', '')) ?: 'Application';
        $tagline = trim((string) Setting::getValue('site_tagline', ''));
        $rawLogo = trim((string) Setting::getValue('header_logo', ''));
        $address = trim((string) Setting::getValue('address', ''));
        $contactEmail = trim((string) Setting::getValue('contact_email', ''));
        $contactPhone = trim((string) Setting::getValue('contact_phone', ''));
        $taxId = trim((string) Setting::getValue('invoice_tax_id', ''));
        $footerNote = trim((string) Setting::getValue('invoice_footer_note', ''));
        $primaryColor = trim((string) Setting::getValue('primary_color', '#ff0000')) ?: '#ff0000';
        $buttonTextColor = trim((string) Setting::getValue('global_button_text', '#ffffff')) ?: '#ffffff';

        $logoUrl = $rawLogo;
        if ($rawLogo !== '' && str_starts_with($rawLogo, '/')) {
            $logoUrl = url($rawLogo);
        }

        $logoDataUri = '';
        if ($rawLogo !== '' && str_starts_with($rawLogo, '/')) {
            $candidatePath = public_path(ltrim($rawLogo, '/'));
            if (! is_file($candidatePath) && str_starts_with($rawLogo, '/storage/')) {
                $candidatePath = storage_path('app/public/' . substr($rawLogo, strlen('/storage/')));
            }
            if (is_file($candidatePath) && is_readable($candidatePath) && filesize($candidatePath) <= 1048576) {
                $mime = mime_content_type($candidatePath) ?: 'image/png';
                if (str_starts_with($mime, 'image/') && $mime !== 'image/svg+xml') {
                    $logoDataUri = 'data:' . $mime . ';base64,' . base64_encode((string) file_get_contents($candidatePath));
                }
            }
        }

        $summary = ($invoice->user_id && $invoice->course)
            ? app(InstallmentPlanService::class)->studentCoursePaymentSummary($invoice->user_id, $invoice->course)
            : null;

        return [
            'invoice' => $invoice,
            'payment' => $invoice->payment,
            'student' => $invoice->user,
            'course' => $invoice->course,
            'enrollment' => $invoice->enrollment,
            'summary' => $summary,
            'organization' => [
                'name' => $siteName,
                'tagline' => $tagline,
                'logo' => $logoUrl,
                'logo_data_uri' => $logoDataUri,
                'address' => $address,
                'email' => $contactEmail,
                'phone' => $contactPhone,
                'tax_id' => $taxId,
                'footer_note' => $footerNote ?: "Thank you for learning with {$siteName}.",
                'primary_color' => $primaryColor,
                'button_text_color' => $buttonTextColor,
            ],
        ];
    }
}
