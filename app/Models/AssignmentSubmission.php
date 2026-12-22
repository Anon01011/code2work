<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AssignmentSubmission extends Model
{
    use HasOpaqueRouteKey;

    public static function opaqueDomain(): string
    {
        return 'submission';
    }
    protected $fillable = [
        'assignment_id', 'user_id', 'submission_url',
        'submission_file_path', 'submission_file_name', 'submission_file_size',
        'notes', 'status', 'score', 'feedback', 'submitted_at',
    ];

    protected $hidden = ['submission_file_path'];

    protected $appends = ['has_file'];

    protected function casts(): array
    {
        return [
            'score' => 'integer',
            'submission_file_size' => 'integer',
            'submitted_at' => 'datetime',
        ];
    }

    public function getHasFileAttribute(): bool
    {
        return ! empty($this->attributes['submission_file_path']);
    }

    public function assignment(): BelongsTo
    {
        return $this->belongsTo(Assignment::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
