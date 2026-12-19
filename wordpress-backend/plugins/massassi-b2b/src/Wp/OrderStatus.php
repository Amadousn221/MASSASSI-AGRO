<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

/**
 * Statut de commande « À confirmer » (slug `wc-a-confirmer`, 14 caractères : sous la limite de 20 de WooCommerce).
 * Il ne figure dans aucune liste de statuts qui réduisent le stock : à VÉRIFIER sur l'instance (scénario S1, S7).
 */
final class OrderStatus
{
    public const SLUG = 'a-confirmer';          // sans préfixe, pour WC_Order::set_status()
    public const KEY  = 'wc-a-confirmer';

    public static function hooks(): void
    {
        add_action('init', [self::class, 'register']);
        add_filter('wc_order_statuses', [self::class, 'addToList']);
        add_filter('woocommerce_register_shop_order_post_statuses', [self::class, 'addToRegistry']);
    }

    public static function register(): void
    {
        register_post_status(self::KEY, self::definition());
    }

    /** @param array<string,string> $statuses @return array<string,string> */
    public static function addToList(array $statuses): array
    {
        $out = [];
        foreach ($statuses as $k => $label) {
            $out[$k] = $label;
            if ($k === 'wc-pending') { // juste après « En attente de paiement »
                $out[self::KEY] = 'À confirmer';
            }
        }
        return isset($out[self::KEY]) ? $out : $statuses + [self::KEY => 'À confirmer'];
    }

    /** @param array<string,array<string,mixed>> $statuses @return array<string,array<string,mixed>> */
    public static function addToRegistry(array $statuses): array
    {
        $statuses[self::KEY] = self::definition();
        return $statuses;
    }

    /** @return array<string,mixed> */
    private static function definition(): array
    {
        return [
            'label' => 'À confirmer',
            'public' => false,
            'exclude_from_search' => false,
            'show_in_admin_all_list' => true,
            'show_in_admin_status_list' => true,
            /* translators: %s: nombre de commandes */
            'label_count' => _n_noop('À confirmer <span class="count">(%s)</span>', 'À confirmer <span class="count">(%s)</span>'),
        ];
    }
}
