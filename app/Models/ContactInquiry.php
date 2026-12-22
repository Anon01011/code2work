<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use App\Support\OpaqueId;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContactInquiry extends Model
{
    use HasOpaqueRouteKey {
        toArray as protected opaqueToArray;
    }

    public static function opaqueDomain(): string
    {
        return 'inquiry';
    }

    public function toArray(): array
    {
        $array = $this->opaqueToArray();
        if (! empty($array['converted_user_id'])) {
            $array['converted_user_route_key'] = OpaqueId::encode('user', (int) $array['converted_user_id']);
        }
        return $array;
    }
    protected $fillable = [
        'name',
        'email',
        'phone',
        'course_id',
        'subject',
        'message',
        'status',
        'converted_user_id',
        'converted_at',
    ];

    protected function casts(): array
    {
        return [
            'converted_at' => 'datetime',
        ];
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function convertedUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'converted_user_id');
    }
}
