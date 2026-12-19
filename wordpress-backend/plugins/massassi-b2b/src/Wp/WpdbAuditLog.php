<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

use Massassi\B2B\Domain\AuditLog;

/** Journal d'audit : qui, quand, quoi, quelle référence. Aucune donnée personnelle, aucun secret, aucune adresse IP. */
final class WpdbAuditLog implements AuditLog
{
    public function record(string $action, string $kind, string $ref, int $actor, string $result): void
    {
        global $wpdb;
        // Un échec d'audit ne doit jamais faire échouer une commande, mais il est signalé au journal d'erreurs PHP.
        $ok = $wpdb->insert($wpdb->prefix . 'massassi_audit', [
            'created_at' => gmdate('Y-m-d H:i:s'),
            'actor' => max(0, $actor),
            'action' => substr($action, 0, 40),
            'kind' => substr($kind, 0, 10),
            'ref' => substr($ref, 0, 32),
            'result' => substr($result, 0, 20),
        ]);
        if ($ok === false) {
            error_log('massassi-b2b: écriture du journal d\'audit impossible');
        }
    }
}
