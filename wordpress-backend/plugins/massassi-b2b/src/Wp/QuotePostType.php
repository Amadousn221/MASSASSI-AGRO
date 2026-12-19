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
            'labels' => ['name' => 'Demandes de devis', 'singular_name' => 'Demande de devis', 'menu_name' => 'Devis B2B', 'not_found' => 'Aucune demande de devis'],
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
            'supports' => ['title'],
            'capability_type' => ['massassi_quote', 'massassi_quotes'],
            'map_meta_cap' => true,
            // Pas de création manuelle depuis l'interface : les demandes arrivent par l'API.
            'capabilities' => ['create_posts' => 'do_not_allow'],
        ]);
    }
}
