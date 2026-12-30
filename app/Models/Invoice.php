<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use App\Support\OpaqueId;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Invoice extends Model
{
    use HasOpaqueRouteKey {
        toArray as protected opaqueToArray;
    }

    public const STATUS_DRAFT = 'draft';
    public const STATUS_PENDING = 'pending';
    public const STATUS_PAID = 'paid';
    public const STATUS_PARTIALLY_PAID = 'partially_paid';
    public const STATUS_OVERDUE = 'overdue';
    public const STATUS_CANCELLED = 'cancelled';
    public const STATUS_REFUNDED = 'refunded';
    public const STATUS_PARTIALLY_REFUNDED = 'partially_refunded';

    public static function opaqueDomain(): string
    {
        return 'invoice';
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
        if (! empty($array['payment_id'])) {
            $array['payment_route_key'] = OpaqueId::encode('payment', (int) $array['payment_id']);
        }

        return $array;
    }

    protected $fillable = [
        'invoice_number',
        'user_id',
        'course_id',
        'enrollment_id',
        'payment_id',
        'invoice_type',
        'status',
        'payment_plan',
        'installment_number',
        'total_installments',
        'currency',
        'original_course_fee',
        'previously_paid',
        'current_amount',
        'tax_amount',
        'total_payable',
        'remaining_balance',
        'refunded_amount',
        'due_date',
        'issued_at',
        'paid_at',
        'payment_method',
        'payment_reference',
        'transaction_id',
        'organization_snapshot',
        'student_snapshot',
        'course_snapshot',
        'schedule_snapshot',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'installment_number' => 'integer',
            'total_installments' => 'integer',
            'original_course_fee' => 'float',
            'previously_paid' => 'float',
            'current_amount' => 'float',
            'tax_amount' => 'float',
            'total_payable' => 'float',
            'remaining_balance' => 'float',
            'refunded_amount' => 'float',
            'due_date' => 'date',
            'issued_at' => 'datetime',
            'paid_at' => 'datetime',
            'organization_snapshot' => 'array',
            'student_snapshot' => 'array',
            'course_snapshot' => 'array',
            'schedule_snapshot' => 'array',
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

    public function payment(): BelongsTo
    {
        return $this->belongsTo(Payment::class);
    }
}
