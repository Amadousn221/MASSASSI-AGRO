<?php
declare(strict_types=1);

namespace Massassi\B2B\Domain;

/**
 * Présentation d'une demande de devis pour l'administration : libellés français, formats, index de recherche.
 * Fonctions pures (aucun appel WordPress) : testables sans WordPress. Ne produit aucune règle commerciale.
 * Les chaînes renvoyées sont BRUTES : l'échappement est fait à l'affichage (esc_html) par QuoteAdmin.
 */
final class QuoteView
{
    /** Cycle de vie de la spécification. La phase 1 ne produit que « demande_recue ». */
    public const STATUSES = [
        'demande_recue' => 'Demande reçue',
        'en_analyse'    => 'En analyse',
        'devis_emis'    => 'Devis émis',
        'accepte'       => 'Accepté',
        'converti'      => 'Converti en commande',
        'refuse'        => 'Refusé',
        'expire'        => 'Expiré',
        'annule'        => 'Annulé',
    ];

    private const REVIEW = [
        'regles_commerciales_non_validees' => 'Règles commerciales non validées',
        'aucun_produit_catalogue'          => 'Aucun produit du catalogue',
        'besoin_hors_catalogue'            => 'Besoin hors catalogue',
        'produit_indisponible'             => 'Produit ou variante indisponible',
        'minimum_non_atteint'              => 'Minimum non atteint',
    ];

    private const SOURCES    = ['panier' => 'Panier du site', 'formulaire' => 'Formulaire de devis'];
    private const FULFILMENT = ['retrait' => 'Retrait sur place', 'transport' => 'Livraison'];
    private const PROFILES   = ['restaurant' => 'Restaurant', 'hotel' => 'Hôtel', 'grossiste' => 'Grossiste ou revendeur', 'revendeur' => 'Revendeur', 'collectivite' => 'Collectivité', 'autre' => 'Autre'];

    public static function statusLabel(string $code): string
    {
        return self::STATUSES[$code] ?? ($code === '' ? 'Non défini' : $code);
    }

    public static function sourceLabel(string $code): string
    {
        return self::SOURCES[$code] ?? 'Non précisée';
    }

    public static function fulfilmentLabel(string $code): string
    {
        return self::FULFILMENT[$code] ?? 'Non précisé';
    }

    private const NEEDS = ['ponctuel' => 'Commande ponctuelle', 'regulier' => 'Approvisionnement régulier', 'prix' => 'Demande de prix', 'autre' => 'Autre demande'];

    /** Code du formulaire -> libellé ; un texte libre (anciennes demandes) est renvoyé tel quel. */
    public static function needLabel(string $code): string
    {
        return self::NEEDS[$code] ?? $code;
    }

    public static function profileLabel(string $code): string
    {
        return self::PROFILES[$code] ?? 'Non précisé';
    }

    public static function reviewLabel(string $code): string
    {
        return self::REVIEW[$code] ?? ucfirst(str_replace('_', ' ', $code));
    }

    /** 12500 -> « 12 500 FCFA » (espaces insécables : le montant ne se coupe pas en fin de ligne). */
    public static function money(int $amount): string
    {
        return number_format($amount, 0, ',', "\u{00A0}") . "\u{00A0}FCFA";
    }

    /** AAAA-MM-JJ -> JJ/MM/AAAA ; vide ou invalide -> tiret. */
    public static function date(string $iso): string
    {
        return preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $iso, $m) === 1 ? "{$m[3]}/{$m[2]}/{$m[1]}" : '—';
    }

    /**
     * Vue à plat d'une charge utile de devis (déjà normalisée par le Validator).
     *
     * @param array<string,mixed> $p
     * @return array<string,mixed>
     */
    public static function summary(array $p): array
    {
        $c = is_array($p['customer'] ?? null) ? $p['customer'] : [];
        $lines = is_array($p['lines'] ?? null) ? $p['lines'] : [];
        return [
            'name'           => (string) ($c['name'] ?? ''),
            'company'        => (string) ($c['company'] ?? ''),
            'phone'          => (string) ($c['phone'] ?? ''),
            'email'          => (string) ($c['email'] ?? ''),
            'profile'        => (string) ($c['profile'] ?? ''),
            'source'         => (string) ($p['source'] ?? ''),
            'need'           => (string) ($p['need'] ?? ''),
            'fulfilment'     => (string) ($p['fulfilment'] ?? ''),
            'deliveryPlace'  => (string) ($p['deliveryPlace'] ?? ''),
            'desiredDate'    => (string) ($p['desiredDate'] ?? ''),
            'offCatalogNeed' => (string) ($p['offCatalogNeed'] ?? ''),
            'message'        => (string) ($p['message'] ?? ''),
            'orderNote'      => (string) ($p['orderNote'] ?? ''),
            'couponCode'     => (string) ($p['couponCode'] ?? ''),
            'manualReview'   => array_values(array_filter(array_map('strval', is_array($p['manualReview'] ?? null) ? $p['manualReview'] : []))),
            'lines'          => $lines,
            'total'          => (int) ($p['indicativeTotalFcfa'] ?? 0),
        ];
    }

    /**
     * Métadonnées d'index (tri, filtres, recherche), écrites avec le devis. La source de vérité reste la charge utile.
     *
     * @param array<string,mixed> $p
     * @return array<string,string|int>
     */
    public static function indexMeta(string $ref, array $p): array
    {
        $s = self::summary($p);
        $names = [];
        foreach ($s['lines'] as $l) {
            $names[] = is_array($l) ? (string) ($l['name'] ?? '') : '';
        }
        $search = mb_strtolower(trim(implode(' ', array_filter([
            $ref, $s['name'], $s['company'], $s['phone'], $s['email'], $s['need'], $s['deliveryPlace'], implode(' ', $names),
        ]))));
        return [
            '_massassi_q_name'    => $s['name'],
            '_massassi_q_company' => $s['company'],
            '_massassi_q_total'   => $s['total'],
            '_massassi_q_desired' => $s['desiredDate'],
            '_massassi_q_mode'    => $s['fulfilment'],
            '_massassi_search'    => $search,
        ];
    }
}
