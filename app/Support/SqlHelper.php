<?php

namespace App\Support;

class SqlHelper
{
    /**
     * Escape SQL LIKE wildcard characters so user search input stays literal.
     */
    public static function escapeLike(string $value): string
    {
        return addcslashes($value, '\\%_');
    }
}
