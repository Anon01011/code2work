<?php

namespace App\Models\Concerns;

use App\Support\OpaqueId;

trait HasOpaqueRouteKey
{
    abstract public static function opaqueDomain(): string;

    public function getRouteKeyAttribute(): string
    {
        return OpaqueId::encode(static::opaqueDomain(), (int) $this->getKey());
    }

    public function toArray(): array
    {
        $array = parent::toArray();

        if (isset($array['id']) && is_numeric($array['id'])) {
            $array['route_key'] = OpaqueId::encode(static::opaqueDomain(), (int) $array['id']);
        }

        return $array;
    }

    public static function resolveOpaqueId(?string $token): int
    {
        return OpaqueId::decodeOrFail($token, static::opaqueDomain());
    }

    public static function findByRouteKeyOrFail(?string $token): static
    {
        return static::findOrFail(static::resolveOpaqueId($token));
    }
}
