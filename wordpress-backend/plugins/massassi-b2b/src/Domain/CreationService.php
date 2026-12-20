<?php
declare(strict_types=1);

namespace Massassi\B2B\Domain;

/**
 * Création idempotente d'une commande « À confirmer » ou d'une demande de devis « demande_recue ».
 *
 *  - même clé + même contenu  -> même référence, rien n'est écrit une seconde fois (replayed = true)
 *  - même clé + autre contenu -> IdempotencyConflict
 *  - même clé pendant la première requête -> RequestInProgress (le client réessaie)
 *  - échec d'écriture -> la réservation est libérée, rien n'est conservé
 */
final class CreationService
{
    /** Au-delà, une réservation « pending » est considérée abandonnée (processus interrompu). */
    public const STALE_AFTER_SECONDS = 120;
    private const MAX_REF_ATTEMPTS = 5;

    /** @param null|\Closure(string):string $refFactory pour les tests */
    public function __construct(
        private IdempotencyRepository $idem,
        private RecordWriter $writer,
        private AuditLog $audit,
        private Notifier $notifier,
        private ?\Closure $refFactory = null,
        private ?CatalogueGuard $guard = null,
    ) {
    }

    /**
     * @param array<mixed> $input charge utile brute du client
     * @return array{ref:string,status:string,replayed:bool,notified:bool}
     */
    public function create(string $kind, string $idempotencyKey, array $input, int $actor): array
    {
        if (!Kind::isValid($kind)) {
            throw new \InvalidArgumentException('kind');
        }
        if (preg_match('/^[A-Za-z0-9-]{16,64}$/', $idempotencyKey) !== 1) {
            throw new ValidationException(['Idempotency-Key' => 'invalid']);
        }
        try {
            $payload = $kind === Kind::QUOTE ? Validator::quote($input) : Validator::order($input);
        } catch (ValidationException $e) {
            $this->audit->record('create_rejected', $kind, '-', $actor, 'validation');
            throw $e;
        }

        $status = $kind === Kind::QUOTE ? 'demande_recue' : 'a_confirmer';
        $keyHash = hash('sha256', $actor . '|' . $kind . '|' . $idempotencyKey);
        $requestHash = self::requestHash($payload);

        for ($attempt = 0; $attempt < self::MAX_REF_ATTEMPTS; $attempt++) {
            $ref = $this->refFactory ? ($this->refFactory)($kind) : Reference::generate($kind);
            $r = $this->idem->reserve($keyHash, $requestHash, $kind, $ref);

            if ($r['outcome'] === 'ref_taken') {
                continue;
            }
            if ($r['outcome'] === 'existing') {
                return $this->replay($r, $kind, $requestHash, $keyHash, $status, $actor);
            }

            if ($this->guard) {
                try {
                    $this->guard->check($kind, $payload['lines']);
                } catch (ValidationException $e) {
                    $this->idem->release($keyHash); // aucune trace : la demande est refusée
                    $this->audit->record('create_rejected', $kind, '-', $actor, 'catalogue');
                    throw $e;
                }
            }

            try {
                $this->writer->write($kind, $ref, $payload + ['status' => $status]);
            } catch (\Throwable) {
                $this->idem->release($keyHash);
                $this->audit->record('create_failed', $kind, $ref, $actor, 'persistence');
                throw new PersistenceFailed('persistence_failed');
            }
            $this->idem->complete($keyHash);
            $this->audit->record('created', $kind, $ref, $actor, 'ok');
            return ['ref' => $ref, 'status' => $status, 'replayed' => false, 'notified' => $this->notifySafely($kind, $ref)];
        }
        throw new PersistenceFailed('reference_unavailable');
    }

    /** @param array{outcome:'existing',ref:string,request_hash:string,state:string,age_seconds:int} $r */
    private function replay(array $r, string $kind, string $requestHash, string $keyHash, string $status, int $actor): array
    {
        if (!hash_equals($r['request_hash'], $requestHash)) {
            $this->audit->record('create_conflict', $kind, $r['ref'], $actor, 'key_reused');
            throw new IdempotencyConflict();
        }
        if ($r['state'] === 'done') {
            $this->audit->record('replayed', $kind, $r['ref'], $actor, 'ok');
            return ['ref' => $r['ref'], 'status' => $status, 'replayed' => true, 'notified' => false];
        }
        if ($r['age_seconds'] < self::STALE_AFTER_SECONDS) {
            throw new RequestInProgress();
        }
        // Réservation abandonnée : l'écriture a-t-elle eu lieu avant l'interruption ?
        if ($this->writer->exists($kind, $r['ref'])) {
            $this->idem->complete($keyHash);
            $this->audit->record('replayed', $kind, $r['ref'], $actor, 'recovered');
            return ['ref' => $r['ref'], 'status' => $status, 'replayed' => true, 'notified' => false];
        }
        $this->idem->release($keyHash);
        throw new RequestInProgress(); // le client réessaie : la clé est maintenant libre
    }

    private function notifySafely(string $kind, string $ref): bool
    {
        try {
            return $this->notifier->created($kind, $ref);
        } catch (\Throwable) {
            return false;
        }
    }

    /** Empreinte du contenu métier : ordre des clés neutralisé. */
    public static function requestHash(array $payload): string
    {
        return hash('sha256', json_encode(self::canonical($payload), JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
    }

    private static function canonical(mixed $v): mixed
    {
        if (!is_array($v)) {
            return $v;
        }
        if (!array_is_list($v)) {
            ksort($v);
        }
        return array_map([self::class, 'canonical'], $v);
    }
}
