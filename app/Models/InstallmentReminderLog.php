<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use App\Support\OpaqueId;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InstallmentReminderLog extends Model
{
    use HasOpaqueRouteKey {
        toArray as protected opaqueToArray;
    }

    public static function opaqueDomain(): string
    {
        return 'reminder_log';
    }

    public function toArray(): array
    {
        $array = $this->opaqueToArray();
        if (! empty($array['course_id'])) {
            $array['course_route_key'] = OpaqueId::encode('course', (int) $array['course_id']);
        }
        if (! empty($array['user_id'])) {
            $array['user_route_key'] = OpaqueId::encode('user', (int) $array['user_id']);
        }
        if (! empty($array['invoice_id'])) {
            $array['invoice_route_key'] = OpaqueId::encode('invoice', (int) $array['invoice_id']);
        }

        return $array;
    }

    protected $fillable = [
        'event_key',
        'user_id',
        'course_id',
        'enrollment_id',
        'invoice_id',
        'payment_id',
        'installment_number',
        'reminder_type',
        'recipient_email',
        'scheduled_for',
        'sent_at',
        'delivery_status',
        'attempt_count',
        'failure_reason',
        'trigger_source',
        'triggered_by_admin_id',
        'subject',
        'meta',
    ];

    protected function casts(): array
    {
        return [
            'installment_number' => 'integer',
            'attempt_count' => 'integer',
            'scheduled_for' => 'date',
            'sent_at' => 'datetime',
            'meta' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function enrollment(): BelongsTo
    {
        return $this->belongsTo(Enrollment::class);
    }

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }

    public function payment(): BelongsTo
    {
        return $this->belongsTo(Payment::class);
    }

    public function triggeredByAdmin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'triggered_by_admin_id');
    }
}
