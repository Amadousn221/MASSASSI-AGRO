<?php
declare(strict_types=1);

namespace Massassi\B2B\Domain;

/**
 * Vue publique d'un enregistrement renvoyée à Next.js : liste blanche stricte.
 * Ni coordonnées du client, ni notes internes, ni motifs de revue, ni coût ou marge (qui n'existent d'ailleurs pas en base).
 */
final class Redactor
{
    /** @param array<string,mixed> $payload charge utile normalisée stockée @return array<string,mixed> */
    public static function publicView(string $kind, string $ref, string $status, string $createdAt, array $payload): array
    {
        $lines = [];
        foreach ((array) ($payload['lines'] ?? []) as $l) {
            $lines[] = [
                'name'      => (string) ($l['name'] ?? ''),
                'pack'      => (string) ($l['pack'] ?? ''),
                'qty'       => (int) ($l['qty'] ?? 0),
                'unitPrice' => (int) ($l['unitPrice'] ?? 0),
                'lineTotal' => (int) ($l['lineTotal'] ?? 0),
            ];
        }
        return [
            'ref'       => $ref,
            'kind'      => $kind,
            'status'    => $status,
            'createdAt' => $createdAt,
            'lines'     => $lines,
            'totalFcfa' => (int) ($payload[$kind === Kind::QUOTE ? 'indicativeTotalFcfa' : 'subtotalFcfa'] ?? 0),
            'priceStatus' => 'a_verifier',
        ];
    }
}
