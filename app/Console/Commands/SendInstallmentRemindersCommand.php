<?php

namespace App\Console\Commands;

use App\Services\InstallmentReminderService;
use Illuminate\Console\Command;

class SendInstallmentRemindersCommand extends Command
{
    protected $signature = 'installments:send-reminders';

    protected $description = 'Evaluate upcoming, due-today, and overdue course installments and queue configured reminders.';

    public function handle(InstallmentReminderService $reminderService): int
    {
        $result = $reminderService->processScheduledReminders();

        $this->info(sprintf(
            'Installment reminders processed: evaluated=%d, queued=%d, skipped=%d',
            $result['evaluated'],
            $result['queued'],
            $result['skipped']
        ));

        return self::SUCCESS;
    }
}
