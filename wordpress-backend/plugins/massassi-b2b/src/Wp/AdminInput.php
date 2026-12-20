<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

/**
 * Point d'entrée UNIQUE des données de formulaire de l'administration (formulaires de la fiche produit et de l'import).
 * L'API REST n'y a pas accès : elle ne lit que WP_REST_Request. Chaque lecteur doit vérifier un nonce et une capacité avant d'utiliser ces données.
 */
final class AdminInput
{
    /** @return array<string,mixed> corps POST sans les barres obliques ajoutées par WordPress */
    public static function post(): array
    {
        return wp_unslash($_POST);
    }

    /** @return array<string,mixed> */
    public static function query(): array
    {
        return wp_unslash($_GET);
    }

    /** @return null|array{tmp_name:string,size:int,error:int,name:string} */
    public static function file(string $field): ?array
    {
        $f = $_FILES[$field] ?? null;
        return is_array($f) && isset($f['tmp_name'], $f['size'], $f['error'], $f['name']) && is_string($f['tmp_name']) ? $f : null;
    }
}
