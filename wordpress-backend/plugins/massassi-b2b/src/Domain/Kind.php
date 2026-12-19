<?php
declare(strict_types=1);

namespace Massassi\B2B\Domain;

final class Kind
{
    public const ORDER = 'order';
    public const QUOTE = 'quote';

    public static function isValid(string $kind): bool
    {
        return $kind === self::ORDER || $kind === self::QUOTE;
    }
}
