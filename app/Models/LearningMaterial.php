<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LearningMaterial extends Model
{
    use HasOpaqueRouteKey;

    public static function opaqueDomain(): string
    {
        return 'material';
    }
    protected $fillable = [
        'course_id', 'title', 'topic', 'type', 'delivery_mode',
        'resource_url', 'reading_content', 'file_path', 'file_name',
        'file_size', 'mime_type', 'duration_minutes', 'description',
    ];

    protected $hidden = ['file_path'];

    protected $appends = ['has_file'];

    protected function casts(): array
    {
        return [
            'duration_minutes' => 'integer',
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

    public function progress(): HasMany
    {
        return $this->hasMany(MaterialProgress::class);
    }
}
