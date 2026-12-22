<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use App\Support\OpaqueId;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CourseCartItem extends Model
{
    use HasOpaqueRouteKey {
        toArray as protected opaqueToArray;
    }

    public static function opaqueDomain(): string
    {
        return 'cart';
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
    public const STATUS_IN_CART = 'in_cart';
    public const STATUS_CHECKOUT_STARTED = 'checkout_started';
    public const STATUS_PAYMENT_ABANDONED = 'payment_abandoned';
    public const STATUS_CONVERTED = 'converted';
    public const STATUS_REMOVED = 'removed';

    public const FOLLOW_UP_STATUSES = [
        'pending',
        'contacted',
        'recovered',
        'closed',
    ];

    public const INCOMPLETE_STATUSES = [
        self::STATUS_IN_CART,
        self::STATUS_CHECKOUT_STARTED,
        self::STATUS_PAYMENT_ABANDONED,
    ];

    protected $fillable = [
        'user_id',
        'course_id',
        'payment_id',
        'status',
        'amount',
        'currency',
        'source',
        'abandoned_reason',
        'follow_up_status',
        'admin_notes',
        'added_at',
        'checkout_started_at',
        'abandoned_at',
        'converted_at',
        'followed_up_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'float',
            'added_at' => 'datetime',
            'checkout_started_at' => 'datetime',
            'abandoned_at' => 'datetime',
            'converted_at' => 'datetime',
            'followed_up_at' => 'datetime',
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

    public function payment(): BelongsTo
    {
        return $this->belongsTo(Payment::class);
    }
}
