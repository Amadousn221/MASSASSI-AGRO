<?php
declare(strict_types=1);

namespace Massassi\B2B\Domain;

/**
 * Ports : tout ce qui touche WordPress passe par ces interfaces, ce qui permet de tester la logique métier sans WordPress.
 */
interface IdempotencyRepository
{
    /**
     * Réserve atomiquement une clé. Doit être garanti par une contrainte d'unicité en base (jamais « lire puis écrire »).
     *
     * @return array{outcome:'reserved'}|array{outcome:'ref_taken'}|array{outcome:'existing',ref:string,request_hash:string,state:'pending'|'done',age_seconds:int}
     */
    public function reserve(string $keyHash, string $requestHash, string $kind, string $ref): array;

    public function complete(string $keyHash): void;

    /** Libère une réservation « pending » (échec d'écriture ou réservation abandonnée). Sans effet sur une réservation « done ». */
    public function release(string $keyHash): void;
}

interface RecordWriter
{
    /** Écrit l'enregistrement. Lève PersistenceFailed en cas d'échec : rien ne doit rester. */
    public function write(string $kind, string $ref, array $payload): void;

    public function exists(string $kind, string $ref): bool;
}

interface AuditLog
{
    /** Journal d'audit : action, type, référence, acteur, résultat. Jamais de donnée personnelle ni de secret. */
    public function record(string $action, string $kind, string $ref, int $actor, string $result): void;
}

interface Notifier
{
    /** Notification centralisée côté WordPress. Ne doit jamais faire échouer la création. */
    public function created(string $kind, string $ref): bool;
}
