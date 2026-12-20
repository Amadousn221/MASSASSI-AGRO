<?php
declare(strict_types=1);

namespace Massassi\B2B\Domain;

/**
 * Capacités du plugin. Principe : refus par défaut. Le compte technique de Next.js n'obtient QUE ce dont il a besoin
 * (créer une commande ou une demande de devis, relire un enregistrement par sa référence).
 * Il ne peut ni lister, ni modifier, ni supprimer, ni lire les clients, le journal d'audit ou les réglages.
 */
final class Capabilities
{
    public const CREATE_ORDER  = 'massassi_create_order';
    public const CREATE_QUOTE  = 'massassi_create_quote';
    public const READ_RECORD   = 'massassi_read_record';
    public const MANAGE_QUOTES = 'massassi_manage_quotes';
    public const VIEW_AUDIT    = 'massassi_view_audit';
    /** Catalogue (0.2.0) : fiches commerciales, lecture des coûts, import CSV, lecture publique du catalogue par l'API. */
    public const MANAGE_CATALOGUE = 'massassi_manage_catalogue';
    public const VIEW_COSTS       = 'massassi_view_costs';
    public const IMPORT_CATALOGUE = 'massassi_import_catalogue';
    public const READ_CATALOGUE   = 'massassi_read_catalogue';

    public const ROLE_API = 'massassi_api';

    /** Capacités du type de contenu « demande de devis » (réservées à l'administration). */
    public const QUOTE_CPT_CAPS = [
        'edit_massassi_quote', 'read_massassi_quote', 'delete_massassi_quote',
        'edit_massassi_quotes', 'edit_others_massassi_quotes', 'publish_massassi_quotes',
        'read_private_massassi_quotes', 'delete_massassi_quotes', 'delete_private_massassi_quotes',
        'delete_published_massassi_quotes', 'delete_others_massassi_quotes',
        'edit_private_massassi_quotes', 'edit_published_massassi_quotes',
    ];

    /** @return array<string, list<string>> rôle => capacités ajoutées par le plugin */
    public static function roleMap(): array
    {
        return [
            self::ROLE_API => ['read', self::CREATE_ORDER, self::CREATE_QUOTE, self::READ_RECORD, self::READ_CATALOGUE],
            'administrator' => array_merge(
                [self::CREATE_ORDER, self::CREATE_QUOTE, self::READ_RECORD, self::MANAGE_QUOTES, self::VIEW_AUDIT, self::MANAGE_CATALOGUE, self::VIEW_COSTS, self::IMPORT_CATALOGUE, self::READ_CATALOGUE],
                self::QUOTE_CPT_CAPS
            ),
        ];
    }

    /** Refus par défaut : vrai seulement si le rôle figure explicitement dans la table. */
    public static function allows(string $role, string $cap): bool
    {
        $map = self::roleMap();
        return isset($map[$role]) && in_array($cap, $map[$role], true);
    }

    /** @return list<string> toutes les capacités propres au plugin */
    public static function all(): array
    {
        return array_merge(
            [self::CREATE_ORDER, self::CREATE_QUOTE, self::READ_RECORD, self::MANAGE_QUOTES, self::VIEW_AUDIT, self::MANAGE_CATALOGUE, self::VIEW_COSTS, self::IMPORT_CATALOGUE, self::READ_CATALOGUE],
            self::QUOTE_CPT_CAPS
        );
    }
}
