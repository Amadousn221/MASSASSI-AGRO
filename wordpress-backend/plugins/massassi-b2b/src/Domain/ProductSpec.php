<?php
declare(strict_types=1);

namespace Massassi\B2B\Domain;

/**
 * Fiche commerciale d'un produit du catalogue MASSASSI : champs, validation, règle de vente, vue publique.
 * Logique pure (aucune dépendance WordPress) : testable sans base de données.
 *
 * Principes : aucune valeur par défaut commerciale (pas de prix, pas de minimum, pas de conditionnement inventés) ;
 * un produit n'est vendable en direct que si sa fiche est complète ; coût, fournisseur, marge et notes internes ne
 * sortent JAMAIS de publicView().
 */
final class ProductSpec
{
    public const STATUS_DIRECT = 'commande_directe';
    public const STATUS_QUOTE = 'prix_sur_demande';
    public const STATUS_UNAVAILABLE = 'indisponible';

    public const STATUSES = [
        self::STATUS_DIRECT => 'Commande directe',
        self::STATUS_QUOTE => 'Prix sur demande',
        self::STATUS_UNAVAILABLE => 'Indisponible',
    ];
    public const UNITS = ['kg' => 'Kilogramme', 'sac' => 'Sac', 'carton' => 'Carton', 'caisse' => 'Caisse', 'botte' => 'Botte', 'piece' => 'Pièce', 'autre' => 'Autre'];
    public const CONTENT_UNITS = ['kg' => 'kg', 'piece' => 'pièce(s)'];
    public const AVAILABILITY = ['disponible' => 'Disponible', 'limitee' => 'Disponibilité limitée', 'hors_saison' => 'Hors saison'];

    public const MAX_PRICE = 50000000;
    public const MAX_QTY = 100000;
    public const MAX_TIERS = 6;

    /** Champs : nom => [type, privé ?]. Les champs privés ne figurent jamais dans une réponse publique. */
    public const FIELDS = [
        'commercial_status'  => ['status', false],
        'sale_price_fcfa'    => ['int', false],
        'pack_unit'          => ['unit', false],
        'pack_unit_other'    => ['text:40', false],
        'pack_qty'           => ['dec', false],
        'pack_content_unit'  => ['content', false],
        'pack_label'         => ['text:120', false],
        'min_order_qty'      => ['qty', false],
        'tiers'              => ['tiers', false],
        'availability'       => ['availability', false],
        'availability_note'  => ['text:200', false],
        'origin'             => ['text:80', false],
        'grade'              => ['text:80', false],
        'purchase_price_fcfa' => ['int', true],
        'supplier'           => ['text:120', true],
        'margin_target_pct'  => ['pct', true],
        'internal_notes'     => ['text:2000', true],
        'to_verify'          => ['text:400', true],
        'name_check'         => ['bool', true],
        'survey_date'        => ['date', true],
        'survey_source'      => ['text:200', true],
    ];

    /** @return array<string,mixed> valeurs vides : aucune valeur commerciale par défaut */
    public static function defaults(): array
    {
        $d = [];
        foreach (self::FIELDS as $k => [$type]) {
            $d[$k] = match ($type) { 'tiers' => [], 'bool' => false, default => '' };
        }
        $d['commercial_status'] = self::STATUS_QUOTE;
        $d['availability'] = 'disponible';
        return $d;
    }

    /** @return list<string> */
    public static function privateFields(): array
    {
        return array_keys(array_filter(self::FIELDS, fn ($f) => $f[1]));
    }

    /**
     * Valide et fusionne des modifications dans les valeurs actuelles.
     * Une valeur fournie vide efface le champ ; un champ absent de $input n'est pas touché.
     *
     * @param array<string,mixed> $current valeurs actuelles (complétées par defaults())
     * @param array<string,mixed> $input   modifications brutes
     * @return array{values:array<string,mixed>,changed:array<string,array{0:mixed,1:mixed}>,errors:array<string,string>,warnings:list<string>}
     */
    public static function apply(array $current, array $input): array
    {
        $current = array_replace(self::defaults(), $current);
        $merged = $current;
        $errors = [];
        foreach ($input as $k => $raw) {
            if (!isset(self::FIELDS[$k])) {
                $errors[(string) $k] = 'unknown_field';
                continue;
            }
            [$v, $err] = self::normalize($k, $raw);
            if ($err !== null) {
                $errors[$k] = $err;
                continue;
            }
            $merged[$k] = $v;
        }
        // Règles croisées (uniquement sur ce qui est renseigné).
        if ($merged['pack_unit'] === 'autre' && $merged['pack_unit_other'] === '') {
            $errors['pack_unit_other'] = 'required_when_other';
        }
        if ($merged['tiers']) {
            if ($merged['sale_price_fcfa'] === '') {
                $errors['tiers'] = 'tiers_need_sale_price';
            } else {
                $err = self::checkTiers($merged['tiers'], (int) $merged['sale_price_fcfa'], $merged['min_order_qty'] === '' ? 1 : (int) $merged['min_order_qty']);
                if ($err !== null) {
                    $errors['tiers'] = $err;
                }
            }
        }
        $warnings = [];
        if ($merged['commercial_status'] === self::STATUS_DIRECT) {
            $missing = self::missingForDirect($merged);
            if ($missing) {
                $merged['commercial_status'] = self::STATUS_QUOTE;
                $warnings[] = 'direct_downgraded:' . implode(',', $missing);
            }
        }
        if ($errors) {
            return ['values' => $current, 'changed' => [], 'errors' => $errors, 'warnings' => $warnings];
        }
        $changed = [];
        foreach ($merged as $k => $v) {
            if ($v !== $current[$k]) {
                $changed[$k] = [$current[$k], $v];
            }
        }
        return ['values' => $merged, 'changed' => $changed, 'errors' => [], 'warnings' => $warnings];
    }

    /** @param array<string,mixed> $v @return list<string> champs manquants pour une vente directe */
    public static function missingForDirect(array $v): array
    {
        $m = [];
        if (!is_int($v['sale_price_fcfa'] ?? null) || $v['sale_price_fcfa'] <= 0) { $m[] = 'sale_price_fcfa'; }
        $unit = $v['pack_unit'] ?? '';
        if ($unit === '') { $m[] = 'pack_unit'; }
        if ($unit === 'autre' && ($v['pack_unit_other'] ?? '') === '') { $m[] = 'pack_unit_other'; }
        if (($v['pack_qty'] ?? '') === '' || (float) $v['pack_qty'] <= 0) { $m[] = 'pack_qty'; }
        if (!is_int($v['min_order_qty'] ?? null) || $v['min_order_qty'] < 1) { $m[] = 'min_order_qty'; }
        return $m;
    }

    /**
     * Règle de vente côté serveur. $published : le produit est publié dans WordPress (autorisation de vente).
     *
     * @param array<string,mixed> $v
     * @return array{route:'order'|'quote'|'none',reason:string}
     */
    public static function orderability(array $v, bool $published): array
    {
        $v = array_replace(self::defaults(), $v);
        if (!$published) { return ['route' => 'none', 'reason' => 'not_published']; }
        if ($v['availability'] === 'hors_saison') { return ['route' => 'none', 'reason' => 'out_of_season']; }
        return match ($v['commercial_status']) {
            self::STATUS_UNAVAILABLE => ['route' => 'none', 'reason' => 'unavailable'],
            self::STATUS_DIRECT => self::missingForDirect($v)
                ? ['route' => 'quote', 'reason' => 'incomplete']
                : ['route' => 'order', 'reason' => 'ok'],
            default => ['route' => 'quote', 'reason' => 'price_on_request'],
        };
    }

    /**
     * Vue publique : liste blanche stricte. Jamais de coût, fournisseur, marge, note interne, indicateur de vérification.
     *
     * @param array<string,mixed> $v
     * @return array<string,mixed>
     */
    public static function publicView(string $code, string $name, array $v, bool $published, bool $tiersEnabled = false): array
    {
        $v = array_replace(self::defaults(), $v);
        $o = self::orderability($v, $published);
        $view = [
            'code' => $code,
            'name' => $name,
            'commercialStatus' => $v['commercial_status'],
            'route' => $o['route'],
            'availability' => $v['availability'],
            'availabilityNote' => $v['availability_note'],
            'origin' => $v['origin'],
            'grade' => $v['grade'],
            'pack' => [
                'unit' => $v['pack_unit'] === 'autre' ? $v['pack_unit_other'] : $v['pack_unit'],
                'qty' => $v['pack_qty'],
                'contentUnit' => $v['pack_content_unit'],
                'label' => $v['pack_label'],
            ],
            'minOrderQty' => $v['min_order_qty'] === '' ? null : $v['min_order_qty'],
            'priceFcfa' => null,
            'tiers' => [],
        ];
        if ($o['route'] === 'order') {
            $view['priceFcfa'] = $v['sale_price_fcfa'];
            if ($tiersEnabled) {
                $view['tiers'] = array_map(fn ($t) => ['minQty' => $t[0], 'unitPriceFcfa' => $t[1]], $v['tiers']);
            }
        }
        return $view;
    }

    // ---------------------------------------------------------------- normalisation

    /** @return array{0:mixed,1:?string} */
    private static function normalize(string $k, mixed $raw): array
    {
        [$type] = self::FIELDS[$k];
        $s = is_string($raw) ? trim(str_replace("\xc2\xa0", ' ', $raw)) : $raw;
        if ($type === 'tiers') {
            return self::parseTiers($raw);
        }
        if ($type === 'bool') {
            if (is_bool($s)) { return [$s, null]; }
            $t = self::fold((string) $s);
            if (in_array($t, ['1', 'oui', 'yes', 'true', 'x', 'vrai'], true)) { return [true, null]; }
            if (in_array($t, ['', '0', 'non', 'no', 'false', 'faux'], true)) { return [false, null]; }
            return [null, 'invalid_boolean'];
        }
        if (!is_scalar($s) && $s !== null) { return [null, 'invalid_value']; }
        $s = (string) ($s ?? '');
        if ($s === '') { return [self::emptyFor($type), null]; }
        if (str_starts_with($type, 'text:')) {
            $max = (int) substr($type, 5);
            if (mb_strlen($s) > $max) { return [null, 'too_long']; }
            if (preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', $s) === 1) { return [null, 'invalid_characters']; }
            return [$s, null];
        }
        switch ($type) {
            case 'status':
                $t = self::fold($s);
                foreach (self::STATUSES as $key => $label) {
                    if ($t === self::fold($key) || $t === self::fold($label)) { return [$key, null]; }
                }
                return [null, 'invalid_status'];
            case 'unit':
                $t = rtrim(self::fold($s), 's');
                $t = ['pieces' => 'piece', 'piece' => 'piece', 'bottes' => 'botte', 'kilogramme' => 'kg', 'kilo' => 'kg', 'kilogrammes' => 'kg'][$t] ?? $t;
                return isset(self::UNITS[$t]) ? [$t, null] : [null, 'invalid_unit'];
            case 'content':
                $t = rtrim(self::fold($s), 's');
                $t = ['piece' => 'piece', 'pieces' => 'piece', 'piece(s' => 'piece'][$t] ?? $t;
                return isset(self::CONTENT_UNITS[$t]) ? [$t, null] : [null, 'invalid_content_unit'];
            case 'availability':
                $t = self::fold($s);
                $map = ['disponible' => 'disponible', 'limitee' => 'limitee', 'disponibilitelimitee' => 'limitee', 'horssaison' => 'hors_saison', 'hors_saison' => 'hors_saison'];
                $t = str_replace([' ', '-'], '', $t);
                return isset($map[$t]) ? [$map[$t], null] : [null, 'invalid_availability'];
            case 'int':
                return self::parseInt($s, 1, self::MAX_PRICE);
            case 'qty':
                return self::parseInt($s, 1, self::MAX_QTY);
            case 'dec':
                return self::parseDec($s, 0.001, 1000000.0);
            case 'pct':
                return self::parseDec($s, 0.0, 99.9, true);
            case 'date':
                return preg_match('/^\d{4}-\d{2}-\d{2}$/', $s) === 1 && checkdate((int) substr($s, 5, 2), (int) substr($s, 8, 2), (int) substr($s, 0, 4))
                    ? [$s, null] : [null, 'invalid_date'];
        }
        return [null, 'invalid_value'];
    }

    private static function emptyFor(string $type): mixed
    {
        return '';
    }

    /** @return array{0:int|null,1:?string} */
    private static function parseInt(string $s, int $min, int $max): array
    {
        $t = str_replace(' ', '', $s);
        if (preg_match('/^\d{1,9}$/', $t) !== 1) { return [null, 'not_integer']; }
        $n = (int) $t;
        return $n < $min || $n > $max ? [null, 'out_of_range'] : [$n, null];
    }

    /** @return array{0:string|null,1:?string} décimal conservé en chaîne canonique (pas de flottant stocké) */
    private static function parseDec(string $s, float $min, float $max, bool $allowZero = false): array
    {
        $t = str_replace([' ', ','], ['', '.'], $s);
        if (preg_match('/^\d{1,7}(\.\d{1,3})?$/', $t) !== 1) { return [null, 'not_decimal']; }
        $f = (float) $t;
        if ($f < $min || $f > $max || (!$allowZero && $f <= 0)) { return [null, 'out_of_range']; }
        return [rtrim(rtrim(number_format($f, 3, '.', ''), '0'), '.') ?: '0', null];
    }

    /**
     * Paliers : liste [[quantité minimale, prix unitaire FCFA]] ou texte « 10:11000;50:10500 ».
     *
     * @return array{0:list<array{0:int,1:int}>|null,1:?string}
     */
    public static function parseTiers(mixed $raw): array
    {
        if ($raw === null || $raw === '' || $raw === []) { return [[], null]; }
        $pairs = [];
        if (is_string($raw)) {
            foreach (preg_split('/\s*;\s*/', trim($raw)) ?: [] as $chunk) {
                if ($chunk === '') { continue; }
                $p = preg_split('/\s*:\s*/', $chunk);
                if (!$p || count($p) !== 2) { return [null, 'invalid_tiers']; }
                $pairs[] = $p;
            }
        } elseif (is_array($raw)) {
            foreach ($raw as $row) {
                if (!is_array($row)) { return [null, 'invalid_tiers']; }
                $row = array_values($row);
                if (($row[0] ?? '') === '' && ($row[1] ?? '') === '') { continue; }
                $pairs[] = [$row[0] ?? '', $row[1] ?? ''];
            }
        } else {
            return [null, 'invalid_tiers'];
        }
        if (count($pairs) > self::MAX_TIERS) { return [null, 'too_many_tiers']; }
        $out = [];
        foreach ($pairs as [$q, $p]) {
            [$qn, $e1] = self::parseInt((string) $q, 2, self::MAX_QTY);
            [$pn, $e2] = self::parseInt((string) $p, 1, self::MAX_PRICE);
            if ($e1 !== null || $e2 !== null) { return [null, 'invalid_tiers']; }
            $out[] = [$qn, $pn];
        }
        return [$out, null];
    }

    /** @param list<array{0:int,1:int}> $tiers */
    private static function checkTiers(array $tiers, int $salePrice, int $minOrder): ?string
    {
        $lastQty = max($minOrder, 1);
        $lastPrice = $salePrice;
        foreach ($tiers as [$q, $p]) {
            if ($q <= $lastQty) { return 'tiers_quantities_not_increasing'; }
            if ($p >= $lastPrice) { return 'tiers_prices_not_decreasing'; }
            $lastQty = $q;
            $lastPrice = $p;
        }
        return null;
    }

    /** Minuscules sans accent, pour comparer des saisies humaines. */
    public static function fold(string $s): string
    {
        $s = mb_strtolower(trim($s));
        return strtr($s, ['é' => 'e', 'è' => 'e', 'ê' => 'e', 'ë' => 'e', 'à' => 'a', 'â' => 'a', 'î' => 'i', 'ï' => 'i', 'ô' => 'o', 'ù' => 'u', 'û' => 'u', 'ç' => 'c', 'œ' => 'oe', '’' => "'"]);
    }

    /** Étiquette française d'un code d'erreur ou d'avertissement. */
    public static function message(string $code): string
    {
        [$base] = explode(':', $code, 2);
        return [
            'unknown_field' => 'Champ inconnu.', 'invalid_status' => 'Statut commercial inconnu.', 'invalid_unit' => 'Unité de vente inconnue (kg, sac, carton, caisse, botte, pièce, autre).',
            'invalid_content_unit' => 'Unité du contenu inconnue (kg ou pièce).', 'invalid_availability' => 'Disponibilité inconnue.', 'not_integer' => 'Nombre entier attendu (FCFA ou quantité, sans décimale).',
            'not_decimal' => 'Nombre décimal attendu (3 décimales au plus).', 'out_of_range' => 'Valeur hors limites.', 'invalid_date' => 'Date attendue au format AAAA-MM-JJ.',
            'invalid_boolean' => 'Oui ou non attendu.', 'too_long' => 'Texte trop long.', 'invalid_characters' => 'Caractères non autorisés.', 'invalid_tiers' => 'Paliers invalides (format « quantité:prix;quantité:prix »).',
            'too_many_tiers' => 'Trop de paliers.', 'tiers_need_sale_price' => 'Les paliers exigent un prix de vente.', 'tiers_quantities_not_increasing' => 'Les quantités des paliers doivent croître et dépasser le minimum de commande.',
            'tiers_prices_not_decreasing' => 'Les prix des paliers doivent décroître et rester inférieurs au prix de vente.', 'required_when_other' => 'Précisez l\'unité « autre ».',
            'invalid_value' => 'Valeur invalide.', 'direct_downgraded' => 'Fiche incomplète pour la commande directe : le statut a été ramené à « Prix sur demande ».',
        ][$base] ?? $code;
    }
}
