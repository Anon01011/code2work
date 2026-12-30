<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use App\Support\OpaqueId;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class Payment extends Model
{
    use HasOpaqueRouteKey {
        toArray as protected opaqueToArray;
    }

    public static function opaqueDomain(): string
    {
        return 'payment';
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
        return $array;
    }
    protected $fillable = [
        'receipt_number',
        'user_id',
        'course_id',
        'enrollment_id',
        'gateway',
        'payment_method_label',
        'amount',
        'currency',
        'payment_plan',
        'installment_number',
        'total_installments',
        'due_date',
        'status',
        'gateway_order_id',
        'gateway_payment_id',
        'gateway_signature',
        'offline_reference',
        'offline_notes',
        'proof_path',
        'proof_name',
        'admin_notes',
        'verified_by',
        'verified_at',
        'paid_at',
        'meta',
    ];

    protected $hidden = [
        'proof_path',
        'gateway_signature',
        'meta',
    ];

    protected $appends = [
        'has_proof',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'float',
            'installment_number' => 'integer',
            'total_installments' => 'integer',
            'due_date' => 'date',
            'meta' => 'array',
            'verified_at' => 'datetime',
            'paid_at' => 'datetime',
        ];
    }

    public function getHasProofAttribute(): bool
    {
        return ! empty($this->proof_path);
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

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function invoice(): \Illuminate\Database\Eloquent\Relations\HasOne
    {
        return $this->hasOne(Invoice::class)->where('type', '!=', 'credit_note');
    }

    public function invoices(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    public static function generateReceiptNumber(): string
    {
        do {
            $code = 'C2W-PAY-' . now()->format('Ymd') . '-' . strtoupper(Str::random(6));
        } while (static::where('receipt_number', $code)->exists());

        return $code;
    }
}
