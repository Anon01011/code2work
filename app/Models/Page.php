<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Page extends Model
{
    use SoftDeletes, HasOpaqueRouteKey;

    public static function opaqueDomain(): string
    {
        return 'page';
    }

    protected $fillable = [
        'title', 'slug', 'meta_title', 'meta_description', 'meta_keywords',
        'blocks', 'draft_blocks', 'status', 'hide_header', 'hide_footer',
        'layout_mode', 'theme_accent', 'theme_text_color', 'wrapper_styles',
    ];

    protected function casts(): array
    {
        return [
            'blocks' => 'array',
            'draft_blocks' => 'array',
            'wrapper_styles' => 'array',
        ];
    }

}
