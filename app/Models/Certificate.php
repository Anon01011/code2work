<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use App\Support\OpaqueId;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Certificate extends Model
{
    use HasOpaqueRouteKey {
        toArray as protected opaqueToArray;
    }

    public static function opaqueDomain(): string
    {
        return 'certificate';
    }

    public function toArray(): array
    {
        $array = $this->opaqueToArray();
        if (! empty($array['user_id'])) {
            $array['user_route_key'] = OpaqueId::encode('user', (int) $array['user_id']);
        }
        return $array;
    }
    protected $fillable = [
        'user_id',
        'course_id',
        'certificate_template_id',
        'certificate_code',
        'title',
        'custom_data',
        'issued_at',
    ];

    protected function casts(): array
    {
        return [
            'issued_at' => 'datetime',
            'custom_data' => 'array',
            'certificate_template_id' => 'integer',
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

    public function template(): BelongsTo
    {
        return $this->belongsTo(CertificateTemplate::class, 'certificate_template_id');
    }
}
