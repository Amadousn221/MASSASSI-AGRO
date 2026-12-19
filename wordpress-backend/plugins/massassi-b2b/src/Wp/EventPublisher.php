<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

use Massassi\B2B\Domain\Events;
use Massassi\B2B\Domain\Notifier;

/**
 * Publie l'événement métier (action WordPress `massassi_b2b_event`) après une création réussie, puis délègue à la notification existante.
 * Aucun abonné n'est installé aujourd'hui : l'action ne fait rien (Brevo n'est pas activé). Un abonné qui échoue ne fait JAMAIS échouer la création.
 */
final class EventPublisher implements Notifier
{
    public function __construct(private Notifier $inner)
    {
    }

    public function created(string $kind, string $ref): bool
    {
        $sent = false;
        try {
            $sent = $this->inner->created($kind, $ref);
        } catch (\Throwable) {
            // la création a réussi : on ne remonte pas l'échec de notification
        }
        try {
            do_action(Events::HOOK, Events::forCreated($kind, $ref));
        } catch (\Throwable) {
            error_log('massassi-b2b: abonné d\'événement en échec');
        }
        return $sent;
    }
}
