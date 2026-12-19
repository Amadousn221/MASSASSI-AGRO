<?php
declare(strict_types=1);

namespace Massassi\B2B\Domain;

/**
 * Événements métier publiés APRÈS l'enregistrement réussi d'une commande ou d'une demande de devis.
 * Ils ne contiennent AUCUNE donnée personnelle : type, référence, horodatage. Un abonné (futur connecteur Brevo, W4.1)
 * relit l'enregistrement par sa référence. L'identifiant `id` est déterministe (type:référence) : il sert de clé
 * de déduplication pour ne jamais envoyer deux fois la même notification.
 */
final class Events
{
    public const ORDER_RECEIVED = 'order.received';
    public const QUOTE_REQUESTED = 'quote.requested';
    public const HOOK = 'massassi_b2b_event';

    /** @return array{id:string,type:string,kind:string,ref:string,occurredAt:string} */
    public static function forCreated(string $kind, string $ref, ?string $now = null): array
    {
        if (!Kind::isValid($kind)) {
            throw new \InvalidArgumentException('kind');
        }
        $type = $kind === Kind::QUOTE ? self::QUOTE_REQUESTED : self::ORDER_RECEIVED;
        return ['id' => $type . ':' . $ref, 'type' => $type, 'kind' => $kind, 'ref' => $ref, 'occurredAt' => $now ?? gmdate('c')];
    }
}
