<?php

namespace App\Jobs;

use App\Models\InstallmentReminderLog;
use App\Services\InstallmentReminderService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

/**
 * Queued worker job that revalidates live installment payment status immediately
 * prior to sending an installment reminder email.
 */
class SendInstallmentReminderJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    /**
     * @var array<int, int>
     */
    public array $backoff = [60, 300];

    public function __construct(public int $reminderLogId)
    {
    }

    public function handle(InstallmentReminderService $reminderService): void
    {
        $log = InstallmentReminderLog::find($this->reminderLogId);
        if (! $log || in_array($log->delivery_status, ['sent', 'skipped'], true)) {
            return;
        }

        $customNote = is_array($log->meta) ? ($log->meta['custom_note'] ?? null) : null;
        $reminderService->deliverReminderLog($log, $customNote);
    }
}
