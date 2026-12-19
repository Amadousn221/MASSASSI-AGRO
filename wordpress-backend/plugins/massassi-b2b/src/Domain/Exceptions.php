<?php
declare(strict_types=1);

namespace Massassi\B2B\Domain;

/** Entrée invalide : 422. Les messages sont destinés à un développeur, jamais aux clients. */
final class ValidationException extends \RuntimeException
{
    /** @param array<string,string> $errors champ => code d'erreur */
    public function __construct(public readonly array $errors)
    {
        parent::__construct('validation_failed');
    }
}

/** Même clé d'idempotence avec un contenu différent : 409. */
final class IdempotencyConflict extends \RuntimeException
{
    public function __construct()
    {
        parent::__construct('idempotency_key_reused');
    }
}

/** Même clé, première requête encore en cours : 409 avec nouvelle tentative proposée. */
final class RequestInProgress extends \RuntimeException
{
    public function __construct()
    {
        parent::__construct('request_in_progress');
    }
}

/** Échec d'écriture : rien n'est conservé, la clé est libérée. 500, sans détail interne. */
final class PersistenceFailed extends \RuntimeException
{
}
