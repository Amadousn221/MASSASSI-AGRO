<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

use Massassi\B2B\Domain\IdempotencyRepository;

/** Réservation atomique par INSERT IGNORE sur clé primaire : deux requêtes simultanées ne peuvent pas toutes deux réussir. */
final class WpdbIdempotencyRepository implements IdempotencyRepository
{
    private function table(): string
    {
        global $wpdb;
        return $wpdb->prefix . 'massassi_idempotency';
    }

    public function reserve(string $keyHash, string $requestHash, string $kind, string $ref): array
    {
        global $wpdb;
        $t = $this->table();
        $wpdb->query($wpdb->prepare(
            "INSERT IGNORE INTO {$t} (key_hash, request_hash, kind, ref, state, created_at) VALUES (%s, %s, %s, %s, 'pending', %s)",
            $keyHash, $requestHash, $kind, $ref, gmdate('Y-m-d H:i:s')
        ));
        if ($wpdb->rows_affected === 1) {
            return ['outcome' => 'reserved'];
        }
        $row = $wpdb->get_row($wpdb->prepare(
            "SELECT request_hash, ref, state, TIMESTAMPDIFF(SECOND, created_at, UTC_TIMESTAMP()) AS age FROM {$t} WHERE key_hash = %s",
            $keyHash
        ), ARRAY_A);
        if (!$row) {
            return ['outcome' => 'ref_taken']; // conflit sur la référence, pas sur la clé
        }
        return [
            'outcome' => 'existing',
            'ref' => (string) $row['ref'],
            'request_hash' => (string) $row['request_hash'],
            'state' => $row['state'] === 'done' ? 'done' : 'pending',
            'age_seconds' => max(0, (int) $row['age']),
        ];
    }

    public function complete(string $keyHash): void
    {
        global $wpdb;
        $wpdb->update($this->table(), ['state' => 'done'], ['key_hash' => $keyHash]);
    }

    public function release(string $keyHash): void
    {
        global $wpdb;
        $t = $this->table();
        $wpdb->query($wpdb->prepare("DELETE FROM {$t} WHERE key_hash = %s AND state = 'pending'", $keyHash));
    }
}
