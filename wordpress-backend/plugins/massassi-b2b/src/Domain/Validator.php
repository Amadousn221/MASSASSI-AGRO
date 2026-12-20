<?php
declare(strict_types=1);

namespace Massassi\B2B\Domain;

/**
 * Validation et normalisation des charges utiles. Aucune règle commerciale : ni minimum, ni palier, ni calcul de prix.
 * Les prix reçus sont des prix catalogue figés par le frontend (transitoire, voir docs/architecture/api-massassi-v1.md) :
 * ils sont enregistrés tels quels, marqués « à vérifier », et l'équipe confirme avant tout engagement.
 *
 * Le client ne choisit NI la référence, NI le statut, NI les horodatages : le serveur les fixe.
 */
final class Validator
{
    public const MAX_BODY_BYTES = 65536;
    public const MAX_LINES      = 100;
    public const MAX_QTY        = 100000;
    public const MAX_MONEY      = 1000000000;

    /** Toute clé qui évoque un coût, une marge ou un fournisseur est refusée, à n'importe quelle profondeur. */
    private const FORBIDDEN_KEY = '/cost|cout|co[uû]t|margin|marge|fournisseur|supplier|purchase|achat/iu';

    private const PROFILES     = ['restaurant', 'hotel', 'grossiste', 'revendeur', 'collectivite', 'autre', ''];
    private const FULFILMENTS  = ['retrait', 'transport', ''];
    private const SOURCES      = ['panier', 'formulaire'];

    /** @param array<mixed> $in @return array<string,mixed> */
    public static function order(array $in): array
    {
        $e = [];
        self::rejectForbiddenKeys($in, '', $e);
        $c = self::arr($in['customer'] ?? null);

        $out = [
            'customer' => [
                'firstName' => self::str($c['firstName'] ?? '', 120, 'customer.firstName', $e, true),
                'lastName'  => self::str($c['lastName'] ?? '', 120, 'customer.lastName', $e, true),
                'company'   => self::str($c['company'] ?? '', 160, 'customer.company', $e),
                'phone'     => self::phone($c['phone'] ?? '', 'customer.phone', $e, true),
                'email'     => self::email($c['email'] ?? '', 'customer.email', $e),
                'profile'   => self::enum($c['profile'] ?? '', self::PROFILES, 'customer.profile', $e),
            ],
            'fulfilment'    => self::enum($in['fulfilment'] ?? '', self::FULFILMENTS, 'fulfilment', $e),
            'deliveryPlace' => self::str($in['deliveryPlace'] ?? '', 300, 'deliveryPlace', $e),
            'notes'         => self::str($in['notes'] ?? '', 2000, 'notes', $e, false, true),
            'couponCode'    => self::str($in['couponCode'] ?? '', 40, 'couponCode', $e),
            'termsAccepted' => ($in['termsAccepted'] ?? false) === true,
        ];
        if (!$out['termsAccepted']) {
            $e['termsAccepted'] = 'required';
        }
        if ($out['fulfilment'] === 'transport' && $out['deliveryPlace'] === '') {
            $e['deliveryPlace'] = 'required_for_transport';
        }
        [$out['lines'], $out['subtotalFcfa']] = self::lines($in['lines'] ?? null, $in['subtotalFcfa'] ?? null, 'subtotalFcfa', true, $e);
        if ($e) {
            throw new ValidationException($e);
        }
        return $out;
    }

    /** @param array<mixed> $in @return array<string,mixed> */
    public static function quote(array $in): array
    {
        $e = [];
        self::rejectForbiddenKeys($in, '', $e);
        $c = self::arr($in['customer'] ?? null);

        $out = [
            'source' => self::enum($in['source'] ?? 'formulaire', self::SOURCES, 'source', $e),
            'customer' => [
                'name'    => self::str($c['name'] ?? '', 160, 'customer.name', $e, true),
                'company' => self::str($c['company'] ?? '', 160, 'customer.company', $e),
                'phone'   => self::phone($c['phone'] ?? '', 'customer.phone', $e, true),
                'email'   => self::email($c['email'] ?? '', 'customer.email', $e),
                'profile' => self::enum($c['profile'] ?? '', self::PROFILES, 'customer.profile', $e),
            ],
            'need'            => self::str($in['need'] ?? '', 300, 'need', $e),
            'fulfilment'      => self::enum($in['fulfilment'] ?? '', self::FULFILMENTS, 'fulfilment', $e),
            'deliveryPlace'   => self::str($in['deliveryPlace'] ?? '', 300, 'deliveryPlace', $e),
            'desiredDate'     => self::date($in['desiredDate'] ?? '', 'desiredDate', $e),
            'offCatalogNeed'  => self::str($in['offCatalogNeed'] ?? '', 2000, 'offCatalogNeed', $e, false, true),
            'message'         => self::str($in['message'] ?? '', 2000, 'message', $e, false, true),
            'orderNote'       => self::str($in['orderNote'] ?? '', 2000, 'orderNote', $e, false, true),
            'couponCode'      => self::str($in['couponCode'] ?? '', 40, 'couponCode', $e),
            'manualReview'    => self::tags($in['manualReview'] ?? [], 'manualReview', $e),
        ];
        if ($out['fulfilment'] === 'transport' && $out['deliveryPlace'] === '') {
            $e['deliveryPlace'] = 'required_for_transport';
        }
        [$out['lines'], $out['indicativeTotalFcfa']] = self::lines($in['lines'] ?? [], $in['indicativeTotalFcfa'] ?? null, 'indicativeTotalFcfa', false, $e);
        if (!$out['lines'] && $out['offCatalogNeed'] === '' && $out['message'] === '' && $out['need'] === '') {
            $e['lines'] = 'lines_or_need_required';
        }
        if ($e) {
            throw new ValidationException($e);
        }
        return $out;
    }

    /** @param mixed $lines @param mixed $declaredTotal @param array<string,string> $e @return array{0:list<array<string,mixed>>,1:int} */
    private static function lines(mixed $lines, mixed $declaredTotal, string $totalField, bool $required, array &$e): array
    {
        if (!is_array($lines) || !array_is_list($lines)) {
            if ($required || $lines !== null) {
                $e['lines'] = 'must_be_list';
            }
            return [[], 0];
        }
        if ($required && count($lines) === 0) {
            $e['lines'] = 'at_least_one_line';
        }
        if (count($lines) > self::MAX_LINES) {
            $e['lines'] = 'too_many_lines';
            return [[], 0];
        }
        $out = [];
        $sum = 0;
        $seen = [];
        foreach ($lines as $i => $l) {
            $l = self::arr($l);
            $p = "lines.$i";
            $variant = self::str($l['variantId'] ?? '', 80, "$p.variantId", $e, true);
            $qty = self::int($l['qty'] ?? null, 1, self::MAX_QTY, "$p.qty", $e);
            $unit = self::int($l['unitPrice'] ?? null, 0, self::MAX_MONEY, "$p.unitPrice", $e);
            $total = self::int($l['lineTotal'] ?? null, 0, self::MAX_MONEY, "$p.lineTotal", $e);
            if ($qty !== null && $unit !== null && $total !== null && $qty * $unit !== $total) {
                $e["$p.lineTotal"] = 'inconsistent_with_unit_price_and_qty';
            }
            if ($variant !== '') {
                if (isset($seen[$variant])) {
                    $e["$p.variantId"] = 'duplicate_line';
                }
                $seen[$variant] = true;
            }
            $sum += $total ?? 0;
            $catalogCode = self::str($l['catalogCode'] ?? '', 20, "$p.catalogCode", $e);
            if ($catalogCode !== '' && preg_match('/^MA-C-\d{3}$/', $catalogCode) !== 1) {
                $e["$p.catalogCode"] = 'invalid_catalog_code';
            }
            $row = [
                'variantId' => $variant,
                'sku'       => self::str($l['sku'] ?? '', 80, "$p.sku", $e),
                'name'      => self::str($l['name'] ?? '', 200, "$p.name", $e, true),
                'pack'      => self::str($l['pack'] ?? '', 120, "$p.pack", $e),
                'unitPrice' => $unit ?? 0,
                'qty'       => $qty ?? 0,
                'lineTotal' => $total ?? 0,
            ];
            if ($catalogCode !== '') {
                $row['catalogCode'] = $catalogCode; // champ optionnel : absent des lignes historiques (empreinte d'idempotence inchangée)
            }
            $out[] = $row;
        }
        $declared = self::int($declaredTotal ?? ($lines ? null : 0), 0, self::MAX_MONEY * 100, $totalField, $e);
        if ($lines && $declared !== null && $declared !== $sum) {
            $e[$totalField] = 'inconsistent_with_lines';
        }
        return [$out, $sum];
    }

    /** @param mixed $v @param array<string,string> $e */
    private static function rejectForbiddenKeys(mixed $v, string $path, array &$e): void
    {
        if (!is_array($v)) {
            return;
        }
        foreach ($v as $k => $child) {
            $key = (string) $k;
            $p = $path === '' ? $key : "$path.$key";
            if (!ctype_digit($key) && preg_match(self::FORBIDDEN_KEY, $key) === 1) {
                $e[$p] = 'forbidden_field';
            }
            self::rejectForbiddenKeys($child, $p, $e);
        }
    }

    /** @return array<mixed> */
    private static function arr(mixed $v): array
    {
        return is_array($v) ? $v : [];
    }

    /** @param array<string,string> $e */
    private static function str(mixed $v, int $max, string $f, array &$e, bool $required = false, bool $multiline = false): string
    {
        if ($v === null) {
            $v = '';
        }
        if (!is_string($v)) {
            $e[$f] = 'must_be_string';
            return '';
        }
        $v = $multiline ? preg_replace('/[^\P{C}\n]/u', '', $v) : preg_replace('/\p{C}/u', '', $v);
        $v = trim((string) $v);
        if (mb_strlen($v) > $max) {
            $e[$f] = 'too_long';
            return '';
        }
        if ($required && $v === '') {
            $e[$f] = 'required';
        }
        return $v;
    }

    /** @param array<string,string> $e */
    private static function phone(mixed $v, string $f, array &$e, bool $required): string
    {
        $s = self::str($v, 40, $f, $e, $required);
        if ($s !== '' && preg_match('/^\+?[0-9 ().-]{6,30}$/', $s) !== 1) {
            $e[$f] = 'invalid_phone';
        }
        return $s;
    }

    /** @param array<string,string> $e */
    private static function email(mixed $v, string $f, array &$e): string
    {
        $s = self::str($v, 254, $f, $e);
        if ($s !== '' && filter_var($s, FILTER_VALIDATE_EMAIL) === false) {
            $e[$f] = 'invalid_email';
        }
        return $s;
    }

    /** @param list<string> $allowed @param array<string,string> $e */
    private static function enum(mixed $v, array $allowed, string $f, array &$e): string
    {
        if (!is_string($v) || !in_array($v, $allowed, true)) {
            $e[$f] = 'invalid_value';
            return '';
        }
        return $v;
    }

    /** @param array<string,string> $e */
    private static function date(mixed $v, string $f, array &$e): string
    {
        $s = self::str($v, 10, $f, $e);
        if ($s === '') {
            return '';
        }
        $d = \DateTimeImmutable::createFromFormat('!Y-m-d', $s);
        if ($d === false || $d->format('Y-m-d') !== $s) {
            $e[$f] = 'invalid_date';
        }
        return $s;
    }

    /** @param array<string,string> $e @return list<string> */
    private static function tags(mixed $v, string $f, array &$e): array
    {
        if (!is_array($v) || !array_is_list($v) || count($v) > 20) {
            $e[$f] = 'must_be_short_list';
            return [];
        }
        $out = [];
        foreach ($v as $t) {
            if (!is_string($t) || preg_match('/^[a-z_]{1,60}$/', $t) !== 1) {
                $e[$f] = 'invalid_tag';
                return [];
            }
            $out[] = $t;
        }
        return $out;
    }

    /** @param array<string,string> $e */
    private static function int(mixed $v, int $min, int $max, string $f, array &$e): ?int
    {
        if (!is_int($v) || $v < $min || $v > $max) {
            $e[$f] = 'invalid_integer';
            return null;
        }
        return $v;
    }
}
