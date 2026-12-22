<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Assignment extends Model
{
    use HasOpaqueRouteKey;

    public static function opaqueDomain(): string
    {
        return 'assignment';
    }
    protected $fillable = [
        'course_id', 'title', 'module_name', 'delivery_mode',
        'description', 'resource_url', 'reading_content',
        'file_path', 'file_name', 'file_size', 'mime_type',
        'due_date', 'max_score',
    ];

    protected $hidden = ['file_path'];

    protected $appends = ['has_file'];

    protected function casts(): array
    {
        return [
            'due_date' => 'date',
            'max_score' => 'integer',
            'file_size' => 'integer',
        ];
    }

    public function getHasFileAttribute(): bool
    {
        return ! empty($this->attributes['file_path']);
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function submissions(): HasMany
    {
        return $this->hasMany(AssignmentSubmission::class);
    }
}
