<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

use Massassi\B2B\Domain\CatalogueLookup;
use Massassi\B2B\Domain\ProductRepository;
use Massassi\B2B\Domain\ProductSpec;

/**
 * Stockage des fiches commerciales dans les métadonnées privées (préfixe « _ ») des produits WooCommerce.
 * Une valeur illisible ou corrompue est lue comme « vide » : un prix invalide ne rend jamais un produit achetable.
 */
final class ProductStore implements ProductRepository, CatalogueLookup
{
    public const CODE = '_massassi_code';
    public const PREFIX = '_massassi_';

    public static function idForCode(string $code): int
    {
        if (preg_match('/^MA-C-\d{3}$/', $code) !== 1) {
            return 0;
        }
        $ids = get_posts(['post_type' => 'product', 'post_status' => 'any', 'numberposts' => 1, 'fields' => 'ids', 'meta_key' => self::CODE, 'meta_value' => $code, 'suppress_filters' => true]);
        return $ids ? (int) $ids[0] : 0;
    }

    /** @return array<string,mixed> */
    public static function read(int $id): array
    {
        $values = ProductSpec::defaults();
        foreach (array_keys(ProductSpec::FIELDS) as $field) {
            $raw = get_post_meta($id, self::PREFIX . $field, true);
            if ($field === 'tiers') {
                $raw = is_string($raw) && $raw !== '' ? (json_decode($raw, true) ?: []) : [];
            } elseif ($field === 'name_check') {
                $raw = $raw === '' && get_post_meta($id, self::PREFIX . 'name_check', false) === []
                    ? (string) get_post_meta($id, self::PREFIX . 'to_verify', true) !== ''   // compatibilité avec l'import W5.1 (note seule)
                    : $raw;
            }
            if ($raw === '' || $raw === null || $raw === []) {
                continue;
            }
            if ($field === 'commercial_status') {
                // Lu tel quel : la cohérence avec les autres champs est contrôlée plus bas (apply() isolé la ramènerait toujours à « sur demande »).
                if (is_string($raw) && isset(ProductSpec::STATUSES[$raw])) {
                    $values[$field] = $raw;
                }
                continue;
            }
            $r = ProductSpec::apply([], [$field => $raw]);
            if (!$r['errors']) {
                $values[$field] = $r['values'][$field];
            }
        }
        // Cohérence : une fiche « directe » dont les données sont incomplètes ne peut pas rester « directe » à la lecture.
        if ($values['commercial_status'] === ProductSpec::STATUS_DIRECT && ProductSpec::missingForDirect($values)) {
            $values['commercial_status'] = ProductSpec::STATUS_QUOTE;
        }
        return $values;
    }

    /** @param array<string,mixed> $fields champ => valeur (déjà validée) */
    public static function write(int $id, array $fields): void
    {
        foreach ($fields as $field => $value) {
            if (!isset(ProductSpec::FIELDS[$field])) {
                continue;
            }
            $key = self::PREFIX . $field;
            if ($value === '' || $value === [] || $value === false) {
                if ($field === 'name_check') {
                    update_post_meta($id, $key, '0');
                    continue;
                }
                delete_post_meta($id, $key);
                continue;
            }
            update_post_meta($id, $key, match (true) {
                $field === 'tiers' => wp_json_encode($value),
                $value === true => '1',
                default => (string) $value,
            });
        }
    }

    // ---- ProductRepository / CatalogueLookup

    public function values(string $code): ?array
    {
        $id = self::idForCode($code);
        return $id ? self::read($id) : null;
    }

    public function name(string $code): string
    {
        $id = self::idForCode($code);
        return $id ? html_entity_decode(wp_strip_all_tags((string) get_the_title($id)), ENT_QUOTES | ENT_HTML5, 'UTF-8') : '';
    }

    public function save(string $code, array $fields): void
    {
        $id = self::idForCode($code);
        if (!$id) {
            throw new \RuntimeException('unknown_code');
        }
        self::write($id, $fields);
    }

    public function findByCode(string $code): ?array
    {
        $id = self::idForCode($code);
        if (!$id) {
            return null;
        }
        return ['published' => get_post_status($id) === 'publish', 'name' => (string) get_the_title($id), 'values' => self::read($id)];
    }
}
