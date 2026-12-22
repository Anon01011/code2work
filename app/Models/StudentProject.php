<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentProject extends Model
{
    use HasOpaqueRouteKey;

    public static function opaqueDomain(): string
    {
        return 'project';
    }
    protected $fillable = [
        'user_id', 'course_id', 'title', 'summary', 'tech_stack',
        'repo_url', 'live_url', 'status', 'progress_percent', 'mentor_feedback',
    ];

    protected function casts(): array
    {
        return [
            'tech_stack' => 'array',
            'progress_percent' => 'integer',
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
}
