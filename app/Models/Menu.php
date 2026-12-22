<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use Illuminate\Database\Eloquent\Model;

class Menu extends Model
{
    use HasOpaqueRouteKey;

    public static function opaqueDomain(): string
    {
        return 'menu';
    }
    protected $fillable = ['location', 'items'];

    protected function casts(): array
    {
        return [
            'items' => 'array',
        ];
    }
}
