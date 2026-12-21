<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

use Massassi\B2B\Domain\Capabilities;
use Massassi\B2B\Domain\CatalogueGuard;
use Massassi\B2B\Domain\ProductSpec;
use Massassi\B2B\Domain\PublicText;
use Massassi\B2B\Domain\CreationService;
use Massassi\B2B\Domain\IdempotencyConflict;
use Massassi\B2B\Domain\Kind;
use Massassi\B2B\Domain\PersistenceFailed;
use Massassi\B2B\Domain\Redactor;
use Massassi\B2B\Domain\Reference;
use Massassi\B2B\Domain\RequestInProgress;
use Massassi\B2B\Domain\Validator;
use Massassi\B2B\Domain\ValidationException;

/**
 * API privée massassi/v1. Chaque route a un permission_callback explicite (refus par défaut) ; aucune route publique.
 * Les erreurs ne divulguent aucun détail interne. Aucune règle commerciale : voir docs/architecture/api-massassi-v1.md.
 */
final class RestController
{
    public const NS = 'massassi/v1';

    public static function hooks(): void
    {
        add_action('rest_api_init', [self::class, 'routes']);
    }

    public static function routes(): void
    {
        register_rest_route(self::NS, '/health', [
            'methods' => 'GET',
            'callback' => [self::class, 'health'],
            'permission_callback' => fn () => current_user_can(Capabilities::READ_RECORD),
        ]);
        register_rest_route(self::NS, '/catalogue', [
            'methods' => 'GET',
            'callback' => [self::class, 'catalogue'],
            'permission_callback' => fn () => current_user_can(Capabilities::READ_CATALOGUE),
            'args' => [
                'page' => ['default' => 1, 'sanitize_callback' => 'absint'],
                'per_page' => ['default' => 100, 'sanitize_callback' => 'absint'],
            ],
        ]);
        register_rest_route(self::NS, '/catalogue/(?P<code>MA-C-\\d{3})', [
            'methods' => 'GET',
            'callback' => fn (\WP_REST_Request $r) => self::catalogueItem((string) $r['code']),
            'permission_callback' => fn () => current_user_can(Capabilities::READ_CATALOGUE),
        ]);
        foreach ([['orders', Kind::ORDER, Capabilities::CREATE_ORDER], ['quotes', Kind::QUOTE, Capabilities::CREATE_QUOTE]] as [$path, $kind, $cap]) {
            register_rest_route(self::NS, "/{$path}", [
                'methods' => 'POST',
                'callback' => fn (\WP_REST_Request $r) => self::create($kind, $r),
                'permission_callback' => fn () => current_user_can($cap),
            ]);
            register_rest_route(self::NS, "/{$path}/(?P<ref>[CD]-\\d{6}-[0-9A-F]{6})", [
                'methods' => 'GET',
                'callback' => fn (\WP_REST_Request $r) => self::read($kind, (string) $r['ref']),
                'permission_callback' => fn () => current_user_can(Capabilities::READ_RECORD),
                'args' => ['ref' => ['validate_callback' => fn ($v) => is_string($v) && Reference::isValid($v)]],
            ]);
        }
    }

    public static function health(): \WP_REST_Response
    {
        return new \WP_REST_Response([
            'plugin' => MASSASSI_B2B_VERSION,
            'woocommerce' => defined('WC_VERSION') ? WC_VERSION : null,
            'rules' => ['configured' => false],           // W5 : aucune règle commerciale tant que le PO n'a rien validé
            'tiers' => ['enabled' => self::tiersEnabled()],   // paliers : enregistrés, appliqués seulement si activés (W5.2)
            'catalogue' => ['requireCode' => self::requireCode()],
            'time' => gmdate('c'),
        ], 200);
    }

    private static function create(string $kind, \WP_REST_Request $request)
    {
        $body = $request->get_body();
        if (strlen($body) > Validator::MAX_BODY_BYTES) {
            return new \WP_Error('massassi_too_large', 'Requête trop volumineuse.', ['status' => 413]);
        }
        $input = json_decode($body, true);
        if (!is_array($input)) {
            return new \WP_Error('massassi_bad_json', 'Corps JSON attendu.', ['status' => 400]);
        }
        $service = new CreationService(new WpdbIdempotencyRepository(), new RecordRepository(), new WpdbAuditLog(), new EventPublisher(new EmailNotifier()), null, new CatalogueGuard(new ProductStore(), self::requireCode()));
        try {
            $r = $service->create($kind, (string) $request->get_header('idempotency-key'), $input, get_current_user_id());
        } catch (ValidationException $e) {
            return new \WP_Error('massassi_invalid', 'Données invalides.', ['status' => 422, 'fields' => $e->errors]);
        } catch (IdempotencyConflict) {
            return new \WP_Error('massassi_key_reused', 'Clé d\'idempotence déjà utilisée avec un autre contenu.', ['status' => 409]);
        } catch (RequestInProgress) {
            $resp = new \WP_Error('massassi_in_progress', 'Requête identique en cours.', ['status' => 409]);
            return $resp;
        } catch (PersistenceFailed) {
            return new \WP_Error('massassi_unavailable', 'Enregistrement impossible, réessayez.', ['status' => 503]);
        }
        return new \WP_REST_Response(
            ['ref' => $r['ref'], 'status' => $r['status'], 'replayed' => $r['replayed'], 'notified' => $r['notified']],
            $r['replayed'] ? 200 : 201
        );
    }

    private static function tiersEnabled(): bool
    {
        return get_option('massassi_tiers_enabled', '0') === '1';
    }

    /** Option « code catalogue obligatoire sur les lignes de commande » : désactivée tant que la bascule du catalogue n'est pas validée. */
    private static function requireCode(): bool
    {
        return get_option('massassi_require_catalogue_code', '0') === '1';
    }

    /** Catalogue public : produits PUBLIÉS uniquement, liste blanche de champs (voir ProductSpec::publicView). */
    public static function catalogue(\WP_REST_Request $request): \WP_REST_Response
    {
        $perPage = max(1, min(100, (int) $request['per_page']));
        $page = max(1, (int) $request['page']);
        $q = new \WP_Query([
            'post_type' => 'product', 'post_status' => 'publish', 'posts_per_page' => $perPage, 'paged' => $page,
            'orderby' => 'title', 'order' => 'ASC', 'no_found_rows' => false, 'fields' => 'ids',
            'meta_query' => [['key' => ProductStore::CODE, 'compare' => 'EXISTS']],
        ]);
        $items = [];
        foreach ($q->posts as $id) {
            $items[] = self::publicItem((int) $id);
        }
        $cats = [];
        $terms = get_terms(['taxonomy' => 'product_cat', 'hide_empty' => true]);
        if (is_array($terms)) {
            foreach ($terms as $t) {
                $cats[] = ['id' => (int) $t->term_id, 'name' => $t->name, 'slug' => $t->slug, 'parent' => (int) $t->parent, 'count' => (int) $t->count];
            }
        }
        return new \WP_REST_Response(['items' => $items, 'total' => (int) $q->found_posts, 'page' => $page, 'perPage' => $perPage, 'categories' => $cats, 'tiersEnabled' => self::tiersEnabled()], 200);
    }

    private static function catalogueItem(string $code)
    {
        $id = ProductStore::idForCode($code);
        if (!$id || get_post_status($id) !== 'publish') {
            return new \WP_Error('massassi_not_found', 'Introuvable.', ['status' => 404]);
        }
        return new \WP_REST_Response(self::publicItem($id), 200);
    }

    /** @return array<string,mixed> */
    private static function publicItem(int $id): array
    {
        $values = ProductStore::read($id);
        $view = ProductSpec::publicView((string) get_post_meta($id, ProductStore::CODE, true), PublicText::plain((string) get_the_title($id), 200), $values, get_post_status($id) === 'publish', self::tiersEnabled());
        $view['listPrice'] = PublicText::listPrice($values, (string) $view['route']);
        $cats = [];
        $terms = get_the_terms($id, 'product_cat');
        if (is_array($terms)) {
            foreach ($terms as $t) {
                $parent = $t->parent ? get_term($t->parent, 'product_cat') : null;
                $cats[] = ['slug' => $t->slug, 'name' => $t->name, 'family' => $parent && !is_wp_error($parent) ? $parent->name : $t->name];
            }
        }
        $view['categories'] = $cats;
        // Contenu éditorial (texte brut) et image principale : champs publics, jamais de HTML.
        $view['summary'] = PublicText::plain((string) get_post_field('post_excerpt', $id), 300);
        $view['description'] = PublicText::plain((string) get_post_field('post_content', $id), 3000);
        $view['indicativePrice'] = PublicText::indicative(ReferencePriceAdmin::read($id));
        $view['image'] = null;
        $thumb = (int) get_post_thumbnail_id($id);
        if ($thumb) {
            $src = wp_get_attachment_image_src($thumb, 'large');
            if (is_array($src)) {
                $view['image'] = PublicText::image((string) $src[0], (string) get_post_meta($thumb, '_wp_attachment_image_alt', true), (int) $src[1], (int) $src[2], (string) wp_get_attachment_caption($thumb));
            }
        }
        return $view;
    }

    private static function read(string $kind, string $ref)
    {
        if (!Reference::isValid($ref, $kind)) {
            return new \WP_Error('massassi_not_found', 'Introuvable.', ['status' => 404]);
        }
        $found = (new RecordRepository())->find($kind, $ref);
        if (!$found) {
            return new \WP_Error('massassi_not_found', 'Introuvable.', ['status' => 404]);
        }
        return new \WP_REST_Response(Redactor::publicView($kind, $ref, $found['status'], $found['createdAt'], $found['payload']), 200);
    }
}
