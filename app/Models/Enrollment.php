<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use App\Support\OpaqueId;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Enrollment extends Model
{
    use HasOpaqueRouteKey {
        toArray as protected opaqueToArray;
    }

    public static function opaqueDomain(): string
    {
        return 'enrollment';
    }

    public function toArray(): array
    {
        $array = $this->opaqueToArray();
        if (! empty($array['course_id'])) {
            $array['course_route_key'] = OpaqueId::encode('course', (int) $array['course_id']);
        }
        return $array;
    }
    protected $fillable = [
        'user_id', 'course_id', 'progress_percent',
        'completed_lessons', 'current_lesson_id', 'status',
        'agreed_fee', 'agreed_currency', 'agreed_installment_count', 'agreed_schedule_json',
        'enrolled_at', 'completed_at', 'last_accessed_at',
    ];

    protected function casts(): array
    {
        return [
            'progress_percent' => 'integer',
            'completed_lessons' => 'integer',
            'current_lesson_id' => 'integer',
            'agreed_fee' => 'float',
            'agreed_installment_count' => 'integer',
            'agreed_schedule_json' => 'array',
            'enrolled_at' => 'datetime',
            'completed_at' => 'datetime',
            'last_accessed_at' => 'datetime',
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

    public function currentLesson(): BelongsTo
    {
        return $this->belongsTo(CourseLesson::class, 'current_lesson_id');
    }
}
