<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

use Massassi\B2B\Domain\Kind;
use Massassi\B2B\Domain\PersistenceFailed;
use Massassi\B2B\Domain\QuoteView;
use Massassi\B2B\Domain\RecordWriter;

/**
 * Écriture et lecture des enregistrements.
 *  - commande : vraie commande WooCommerce (HPOS), statut « À confirmer », lignes libres SANS produit lié
 *    (le catalogue n'est pas importé : prix non validés) -> aucune réduction de stock possible ;
 *  - devis : type de contenu `massassi_quote`, statut métier en méta.
 * La charge utile normalisée est conservée en méta privée (préfixe « _ »), jamais exposée par l'API publique.
 */
final class RecordRepository implements RecordWriter
{
    public const META_REF = '_massassi_ref';
    public const META_PAYLOAD = '_massassi_payload';
    public const META_STATUS = '_massassi_status';

    public function write(string $kind, string $ref, array $payload): void
    {
        try {
            $kind === Kind::QUOTE ? $this->writeQuote($ref, $payload) : $this->writeOrder($ref, $payload);
        } catch (\Throwable $e) {
            error_log('massassi-b2b: écriture impossible (' . get_class($e) . ')');
            throw new PersistenceFailed('write_failed', 0, $e);
        }
    }

    public function exists(string $kind, string $ref): bool
    {
        return $this->find($kind, $ref) !== null;
    }

    /** @return null|array{status:string,createdAt:string,payload:array<string,mixed>} */
    public function find(string $kind, string $ref): ?array
    {
        if ($kind === Kind::QUOTE) {
            $ids = get_posts([
                'post_type' => QuotePostType::TYPE, 'post_status' => 'any', 'numberposts' => 1, 'fields' => 'ids',
                'meta_key' => self::META_REF, 'meta_value' => $ref, 'no_found_rows' => true,
            ]);
            if (!$ids) {
                return null;
            }
            $id = (int) $ids[0];
            return [
                'status' => (string) get_post_meta($id, self::META_STATUS, true),
                'createdAt' => get_post_time('c', true, $id) ?: '',
                'payload' => $this->decode((string) get_post_meta($id, self::META_PAYLOAD, true)),
            ];
        }
        $orders = wc_get_orders(['limit' => 1, 'meta_key' => self::META_REF, 'meta_value' => $ref, 'type' => 'shop_order', 'status' => array_keys(wc_get_order_statuses())]);
        $o = $orders[0] ?? null;
        if (!$o instanceof \WC_Order) {
            return null;
        }
        return [
            'status' => $this->publicOrderStatus($o->get_status()),
            'createdAt' => $o->get_date_created() ? $o->get_date_created()->format('c') : '',
            'payload' => $this->decode((string) $o->get_meta(self::META_PAYLOAD)),
        ];
    }

    private function writeQuote(string $ref, array $p): void
    {
        $id = wp_insert_post([
            'post_type' => QuotePostType::TYPE,
            'post_status' => 'private',
            'post_title' => $ref,
            'post_author' => 0,
        ], true);
        if (is_wp_error($id)) {
            throw new \RuntimeException('insert_post');
        }
        $stored = $p;
        unset($stored['status']);
        update_post_meta($id, self::META_REF, $ref);
        update_post_meta($id, self::META_STATUS, (string) $p['status']);
        update_post_meta($id, self::META_PAYLOAD, wp_slash(wp_json_encode($stored, JSON_UNESCAPED_UNICODE)));
        // Index de tri, de filtre et de recherche pour la liste d'administration (v0.1.1) ; la source de vérité reste la charge utile.
        foreach (QuoteView::indexMeta($ref, $stored) as $k => $v) {
            update_post_meta($id, $k, is_string($v) ? wp_slash($v) : $v);
        }
    }

    private function writeOrder(string $ref, array $p): void
    {
        $c = $p['customer'];
        $order = new \WC_Order();
        $order->set_created_via('massassi-api');
        $order->set_currency('XOF');
        $order->set_prices_include_tax(false);
        $order->set_billing_first_name($c['firstName']);
        $order->set_billing_last_name($c['lastName']);
        $order->set_billing_company($c['company']);
        $order->set_billing_phone($c['phone']);
        $order->set_billing_email($c['email']);
        $order->set_billing_country('SN');
        if ($p['fulfilment'] === 'transport') {
            $order->set_shipping_address_1($p['deliveryPlace']);
            $order->set_shipping_country('SN');
        }
        $order->set_customer_note($p['notes']);

        foreach ($p['lines'] as $l) {
            $item = new \WC_Order_Item_Product(); // sans product_id : ligne libre, hors stock
            $item->set_name($l['name'] . ($l['pack'] !== '' ? ' — ' . $l['pack'] : ''));
            $item->set_quantity($l['qty']);
            $item->set_subtotal((string) $l['lineTotal']);
            $item->set_total((string) $l['lineTotal']);
            $item->add_meta_data('_massassi_sku', $l['sku'], true);
            $item->add_meta_data('_massassi_variant', $l['variantId'], true);
            $item->add_meta_data('_massassi_unit_price', $l['unitPrice'], true);
            $order->add_item($item);
        }
        $order->set_total((string) $p['subtotalFcfa']);

        $stored = $p;
        unset($stored['status']);
        $stored['termsAcceptedAt'] = gmdate('c');
        $stored['priceStatus'] = 'a_verifier';
        $order->update_meta_data(self::META_REF, $ref);
        $order->update_meta_data(self::META_PAYLOAD, wp_json_encode($stored, JSON_UNESCAPED_UNICODE));
        $order->set_status(OrderStatus::SLUG, 'Commande reçue par l\'API Massassi.', false);
        if (!$order->save()) {
            throw new \RuntimeException('order_save');
        }
    }

    private function publicOrderStatus(string $wc): string
    {
        return match ($wc) {
            OrderStatus::SLUG => 'a_confirmer',
            'processing' => 'en_cours',
            'completed' => 'terminee',
            'cancelled' => 'annulee',
            default => $wc,
        };
    }

    /** @return array<string,mixed> */
    private function decode(string $json): array
    {
        $d = json_decode($json, true);
        return is_array($d) ? $d : [];
    }
}
