<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

use Massassi\B2B\Domain\Kind;
use Massassi\B2B\Domain\Notifier;

/**
 * Notifications centralisées côté WordPress (décision PO du 19/12/2026) : Next.js n'envoie plus d'e-mail quand le stockage est WordPress.
 * Destinataires : option `massassi_notify_to` (adresses séparées par des virgules), VIDE par défaut = aucun e-mail.
 * Le message ne contient AUCUNE donnée personnelle : référence et lien vers l'écran d'administration.
 */
final class EmailNotifier implements Notifier
{
    public const OPTION_TO = 'massassi_notify_to';

    public function created(string $kind, string $ref): bool
    {
        $to = array_filter(array_map('sanitize_email', array_map('trim', explode(',', (string) get_option(self::OPTION_TO, '')))));
        if (!$to) {
            return false;
        }
        $label = $kind === Kind::QUOTE ? 'Nouvelle demande de devis' : 'Nouvelle commande à confirmer';
        $url = admin_url($kind === Kind::QUOTE ? 'edit.php?post_type=' . QuotePostType::TYPE : 'admin.php?page=wc-orders');
        $body = "{$label}\nRéférence : {$ref}\n\nOuvrir l'administration : {$url}\n\n(Message automatique ; les coordonnées du client sont dans l'administration.)";
        return (bool) wp_mail($to, "[MASSASSI] {$label} {$ref}", $body);
    }
}
