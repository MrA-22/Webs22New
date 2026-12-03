<?php

namespace App\Support;

/**
 * Token bearer tanpa-state (HMAC-SHA256) yang ditandatangani dengan APP_KEY.
 * Tidak butuh tabel/paket tambahan. Format: base64url(payload).base64url(signature)
 */
class ApiToken
{
    public const TTL = 60 * 60 * 12; // 12 jam

    public static function issue(string $role, int|string $id): string
    {
        $payload = self::b64(json_encode([
            'role' => $role,
            'id'   => $id,
            'exp'  => time() + self::TTL,
        ]));

        return $payload . '.' . self::b64(self::sign($payload));
    }

    /** @return array{role:string,id:int|string,exp:int}|null */
    public static function verify(?string $token): ?array
    {
        if (!$token || substr_count($token, '.') !== 1) {
            return null;
        }

        [$payload, $signature] = explode('.', $token, 2);

        if (!hash_equals(self::b64(self::sign($payload)), $signature)) {
            return null;
        }

        $data = json_decode(self::unb64($payload), true);

        if (!is_array($data) || ($data['exp'] ?? 0) < time() || empty($data['role'])) {
            return null;
        }

        return $data;
    }

    private static function sign(string $payload): string
    {
        return hash_hmac('sha256', $payload, (string) config('app.key'), true);
    }

    private static function b64(string $raw): string
    {
        return rtrim(strtr(base64_encode($raw), '+/', '-_'), '=');
    }

    private static function unb64(string $text): string
    {
        return (string) base64_decode(strtr($text, '-_', '+/'));
    }
}
