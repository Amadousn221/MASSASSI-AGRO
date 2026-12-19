<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

use Massassi\B2B\Domain\QuoteView;

/**
 * Lisibilité des commandes reçues par l'API dans l'écran de commande WooCommerce (v0.1.1) :
 *  - libellés français pour les métadonnées de ligne (au lieu de « _massassi_sku ») ;
 *  - boîte en lecture seule « Commande MASSASSI » : référence, retrait/livraison, statut des prix.
 * N'ajoute aucune action, ne modifie aucune commande.
 */
final class OrderAdmin
{
    private const ITEM_LABELS = [
        '_massassi_sku' => 'Référence produit',
        '_massassi_variant' => 'Variante',
        '_massassi_unit_price' => 'Prix unitaire du site (à vérifier)',
    ];

    public static function hooks(): void
    {
        add_filter('woocommerce_order_item_display_meta_key', [self::class, 'itemKey'], 10, 1);
        add_action('add_meta_boxes', [self::class, 'metaBox']);
    }

    public static function itemKey(string $key): string
    {
        return self::ITEM_LABELS[$key] ?? $key;
    }

    public static function metaBox(): void
    {
        if (!function_exists('wc_get_page_screen_id')) {
            return;
        }
        add_meta_box('massassi_order', 'Commande MASSASSI', [self::class, 'render'], wc_get_page_screen_id('shop-order'), 'side', 'high');
    }

    /** @param \WP_Post|\WC_Order $postOrOrder */
    public static function render($postOrOrder): void
    {
        $order = $postOrOrder instanceof \WC_Order ? $postOrOrder : wc_get_order($postOrOrder->ID);
        if (!$order instanceof \WC_Order || $order->get_created_via() !== 'massassi-api') {
            echo '<p class="description">Commande non reçue par l’API MASSASSI.</p>';
            return;
        }
        $p = json_decode((string) $order->get_meta(RecordRepository::META_PAYLOAD), true);
        $p = is_array($p) ? $p : [];
        $c = is_array($p['customer'] ?? null) ? $p['customer'] : [];
        echo '<p><strong style="font-size:15px">' . esc_html((string) $order->get_meta(RecordRepository::META_REF)) . '</strong></p>';
        echo '<p>Retrait ou livraison : <strong>' . esc_html(QuoteView::fulfilmentLabel((string) ($p['fulfilment'] ?? ''))) . '</strong>';
        if (!empty($p['deliveryPlace'])) {
            echo '<br>Lieu : ' . esc_html((string) $p['deliveryPlace']);
        }
        echo '</p>';
        echo '<p>Profil client : ' . esc_html(QuoteView::profileLabel((string) ($c['profile'] ?? ''))) . '</p>';
        echo '<p>Prix : <strong>à vérifier</strong></p>';
        echo '<p class="description">Les prix sont ceux du catalogue du site au moment de la commande. Les lignes ne sont pas rattachées à des produits WooCommerce : le stock n’est pas modifié. Confirmez la commande avec le client avant toute préparation.</p>';
    }
}
