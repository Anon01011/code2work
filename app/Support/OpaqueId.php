<?php

namespace App\Support;

/**
 * Cryptographically bound, URL-safe, non-enumerable opaque route identifiers.
 * Prevents sequential primary-key ID enumeration across Public, Student, and Admin URLs.
 */
final class OpaqueId
{
    public static function encode(string $domain, int $id): string
    {
        $key = self::deriveDomainKey($domain);
        $packedId = pack('J', max(0, $id));
        $mac = substr(hash_hmac('sha256', "tag:{$domain}:{$id}", $key, true), 0, 8);
        $pad = substr(hash_hmac('sha256', "pad:{$domain}:" . $mac, $key, true), 0, 8);
        $obfuscated = $packedId ^ $pad;

        return self::base64UrlEncode($mac . $obfuscated);
    }

    public static function decode(?string $token, string $domain): ?int
    {
        if (! is_string($token)) {
            return null;
        }

        $token = trim($token);
        if ($token === '' || ctype_digit($token) || ! preg_match('/^[A-Za-z0-9\-_]{22}$/', $token)) {
            return null;
        }

        $raw = self::base64UrlDecode($token);
        if ($raw === null || strlen($raw) !== 16) {
            return null;
        }

        $mac = substr($raw, 0, 8);
        $obfuscated = substr($raw, 8, 8);

        $key = self::deriveDomainKey($domain);
        $pad = substr(hash_hmac('sha256', "pad:{$domain}:" . $mac, $key, true), 0, 8);
        $packedId = $obfuscated ^ $pad;
        $unpacked = unpack('Jid', $packedId);
        $id = isset($unpacked['id']) ? (int) $unpacked['id'] : 0;

        if ($id <= 0) {
            return null;
        }

        $expectedMac = substr(hash_hmac('sha256', "tag:{$domain}:{$id}", $key, true), 0, 8);

        return hash_equals($expectedMac, $mac) ? $id : null;
    }

    public static function decodeOrFail(?string $token, string $domain): int
    {
        $id = self::decode($token, $domain);
        if ($id === null) {
            abort(404);
        }

        return $id;
    }

    private static function deriveDomainKey(string $domain): string
    {
        $appKey = trim((string) config('app.key', ''));
        if ($appKey === '') {
            throw new \RuntimeException('Application APP_KEY must be configured for OpaqueId.');
        }

        if (str_starts_with($appKey, 'base64:')) {
            $decoded = base64_decode(substr($appKey, 7), true);
            if ($decoded !== false) {
                $appKey = $decoded;
            }
        }

        return hash_hmac('sha256', "opaque-domain:{$domain}", $appKey, true);
    }

    private static function base64UrlEncode(string $binary): string
    {
        return rtrim(strtr(base64_encode($binary), '+/', '-_'), '=');
    }

    private static function base64UrlDecode(string $encoded): ?string
    {
        $padded = strtr($encoded, '-_', '+/');
        $mod = strlen($padded) % 4;
        if ($mod !== 0) {
            $padded .= str_repeat('=', 4 - $mod);
        }
        $decoded = base64_decode($padded, true);

        return $decoded === false ? null : $decoded;
    }
}
