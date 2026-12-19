<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

use Massassi\B2B\Domain\Capabilities;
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
            'tiers' => ['enabled' => false],              // paliers dégressifs désactivés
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
        $service = new CreationService(new WpdbIdempotencyRepository(), new RecordRepository(), new WpdbAuditLog(), new EventPublisher(new EmailNotifier()));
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
