<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

/**
 * Type de contenu dédié « Demande de devis » (décision PO du 19/12/2026). Non public, absent de l'API REST native,
 * géré uniquement par les administrateurs. Conversion en commande WooCommerce : phases 2 et 3, non développées.
 */
final class QuotePostType
{
    public const TYPE = 'massassi_quote';

    public static function hooks(): void
    {
        add_action('init', [self::class, 'register']);
    }

    public static function register(): void
    {
        register_post_type(self::TYPE, [
            'labels' => [
                'name' => 'Demandes de devis', 'singular_name' => 'Demande de devis', 'menu_name' => 'Devis B2B',
                'all_items' => 'Toutes les demandes', 'edit_item' => 'Demande de devis', 'view_item' => 'Voir la demande',
                'search_items' => 'Rechercher une demande', 'not_found' => 'Aucune demande de devis',
                'not_found_in_trash' => 'Aucune demande dans la corbeille', 'item_trashed' => 'Demande placée dans la corbeille.',
                'filter_items_list' => 'Filtrer la liste des demandes', 'items_list' => 'Liste des demandes de devis', 'items_list_navigation' => 'Navigation de la liste des demandes',
            ],
            'public' => false,
            'show_ui' => true,
            'show_in_menu' => true,
            'show_in_rest' => false,
            'publicly_queryable' => false,
            'exclude_from_search' => true,
            'has_archive' => false,
            'rewrite' => false,
            'query_var' => false,
            'menu_icon' => 'dashicons-media-text',
            // Aucun champ éditable : la fiche est en lecture seule (QuoteAdmin). Le titre reste la référence.
            'supports' => false,
            'capability_type' => ['massassi_quote', 'massassi_quotes'],
            'map_meta_cap' => true,
            // Pas de création manuelle depuis l'interface : les demandes arrivent par l'API.
            'capabilities' => ['create_posts' => 'do_not_allow'],
        ]);
    }
}
