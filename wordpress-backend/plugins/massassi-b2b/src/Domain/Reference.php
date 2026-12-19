<?php
declare(strict_types=1);

namespace Massassi\B2B\Domain;

/** Références publiques : C-AAMMJJ-XXXXXX (commande), D-AAMMJJ-XXXXXX (demande de devis). Générées côté WordPress, jamais par le navigateur. */
final class Reference
{
    public const PATTERN = '/^[CD]-\d{6}-[0-9A-F]{6}$/';

    public static function generate(string $kind, ?\DateTimeImmutable $now = null): string
    {
        $now ??= new \DateTimeImmutable('now', new \DateTimeZone('UTC'));
        $prefix = $kind === Kind::QUOTE ? 'D' : 'C';
        return sprintf('%s-%s-%s', $prefix, $now->format('ymd'), strtoupper(bin2hex(random_bytes(3))));
    }

    public static function isValid(string $ref, ?string $kind = null): bool
    {
        if (preg_match(self::PATTERN, $ref) !== 1) {
            return false;
        }
        return $kind === null || ($kind === Kind::QUOTE ? $ref[0] === 'D' : $ref[0] === 'C');
    }
}
