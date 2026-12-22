<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BlogPost extends Model
{
    use HasOpaqueRouteKey;

    public static function opaqueDomain(): string
    {
        return 'blog_post';
    }
    protected $fillable = [
        'title',
        'slug',
        'blog_category_id',
        'category',
        'tags',
        'excerpt',
        'content',
        'author_name',
        'author_role',
        'cover_image',
        'read_time',
        'is_featured',
        'status',
        'published_at',
        'meta_title',
        'meta_description',
    ];

    protected function casts(): array
    {
        return [
            'blog_category_id' => 'integer',
            'published_at' => 'datetime',
            'read_time' => 'integer',
            'is_featured' => 'boolean',
        ];
    }

    public function blogCategory(): BelongsTo
    {
        return $this->belongsTo(BlogCategory::class, 'blog_category_id');
    }
}
