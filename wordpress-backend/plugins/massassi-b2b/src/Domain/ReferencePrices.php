<?php
declare(strict_types=1);

namespace Massassi\B2B\Domain;

/**
 * Prix de référence marché (W5.3) : relevés de prix observés sur des sites tiers, à titre d'information interne.
 * Ce ne sont NI des prix fournisseurs, NI des coûts d'achat, NI des prix de vente MASSASSI : ils ne sont jamais lus par
 * ProductSpec, ne modifient aucun tarif et ne figurent dans aucune réponse publique.
 * Logique pure (sans WordPress) : analyse du CSV, validation, fusion.
 */
final class ReferencePrices
{
    public const MAX_BYTES = 1048576;
    public const MAX_ROWS = 1000;
    public const MAX_PER_PRODUCT = 24;

    private const HEADERS = [
        'code' => 'code', 'codeproduit' => 'code', 'codepropose' => 'code',
        'urlsource' => 'url', 'url' => 'url',
        'datereleve' => 'date', 'datedureleve' => 'date', 'date' => 'date',
        'prixfcfa' => 'amount', 'prix' => 'amount',
        'uniteouconditionnement' => 'unit', 'unite' => 'unit', 'conditionnement' => 'unit',
        'disponibilite' => 'availability',
        'observationsprix' => 'note', 'observations' => 'note',
    ];

    /** @return array{ok:bool,error?:string,rows?:list<array<string,mixed>>} */
    public static function plan(string $text, callable $nameOf, ?string $today = null): array
    {
        if (strlen($text) > self::MAX_BYTES) {
            return ['ok' => false, 'error' => 'file_too_large'];
        }
        $text = preg_replace('/^\xEF\xBB\xBF/', '', $text) ?? $text;
        if (!mb_check_encoding($text, 'UTF-8')) {
            $text = mb_convert_encoding($text, 'UTF-8', 'Windows-1252');
        }
        if (trim($text) === '') {
            return ['ok' => false, 'error' => 'empty_file'];
        }
        $lines = preg_split('/\r\n|\n|\r/', trim($text)) ?: [];
        $delim = substr_count($lines[0], ';') >= substr_count($lines[0], ',') ? ';' : ',';
        $header = array_map(fn ($h) => self::key((string) $h), str_getcsv(array_shift($lines) ?? '', $delim, '"', ''));
        $map = [];
        foreach ($header as $i => $h) {
            if (isset(self::HEADERS[$h])) {
                $map[self::HEADERS[$h]] = $i;
            }
        }
        foreach (['code', 'url', 'date', 'amount'] as $need) {
            if (!isset($map[$need])) {
                return ['ok' => false, 'error' => 'missing_column_' . $need];
            }
        }
        if (count($lines) > self::MAX_ROWS) {
            return ['ok' => false, 'error' => 'too_many_rows'];
        }
        $today ??= gmdate('Y-m-d');
        $rows = [];
        $seen = [];
        foreach ($lines as $n => $line) {
            if (trim($line) === '') {
                continue;
            }
            $cells = str_getcsv($line, $delim, '"', '');
            $get = fn (string $k): string => isset($map[$k]) ? trim((string) ($cells[$map[$k]] ?? '')) : '';
            $r = self::row($get('code'), $get('url'), $get('date'), $get('amount'), $get('unit'), $get('availability'), $get('note'), $nameOf, $today);
            $r['line'] = $n + 2;
            $k = $r['entry'] ? $r['code'] . '|' . $r['entry']['url'] . '|' . $r['entry']['date'] : '';
            if ($k !== '' && isset($seen[$k])) {
                $r['state'] = 'error';
                $r['error'] = 'duplicate_in_file';
                $r['entry'] = null;
            }
            if ($k !== '') {
                $seen[$k] = true;
            }
            $rows[] = $r;
        }
        return ['ok' => true, 'rows' => $rows];
    }

    /** @return array<string,mixed> state: ok | skipped | error */
    public static function row(string $code, string $url, string $date, string $amount, string $unit, string $avail, string $note, callable $nameOf, string $today): array
    {
        $base = ['code' => $code, 'name' => '', 'state' => 'error', 'error' => '', 'entry' => null];
        if (preg_match('/^MA-C-\d{3}$/', $code) !== 1) {
            return ['error' => 'invalid_code'] + $base;
        }
        $name = (string) $nameOf($code);
        $base['name'] = $name;
        if ($name === '') {
            return ['error' => 'unknown_code'] + $base;
        }
        foreach ([$unit, $avail, $note] as $t) {
            if ($t !== '' && preg_match('/^[=@+\-]/', $t) === 1) {
                return ['error' => 'formula_not_allowed'] + $base;
            }
        }
        if (preg_match('#^https://[a-z0-9.-]+\.[a-z]{2,}(/[^\s"<>]*)?$#i', $url) !== 1 || strlen($url) > 300) {
            return ['error' => 'invalid_url'] + $base;
        }
        $d = \DateTimeImmutable::createFromFormat('!Y-m-d', $date);
        if (!$d || $d->format('Y-m-d') !== $date || $date > $today) {
            return ['error' => 'invalid_date'] + $base;
        }
        $clean = str_replace([' ', "\xc2\xa0"], '', $amount);
        if ($clean === '' || $clean === '0') {
            return ['state' => 'skipped', 'error' => 'no_price'] + $base;   // prix absent ou à 0 à la source : non exploitable, jamais enregistré
        }
        if (preg_match('/^\d{1,8}$/', $clean) !== 1 || (int) $clean < 1 || (int) $clean > ProductSpec::MAX_PRICE) {
            return ['error' => 'invalid_amount'] + $base;
        }
        $entry = [
            'url' => $url, 'date' => $date, 'amount' => (int) $clean, 'currency' => 'FCFA',
            'unit' => mb_substr($unit, 0, 80), 'availability' => mb_substr($avail, 0, 60), 'note' => mb_substr($note, 0, 300),
        ];
        return ['state' => 'ok', 'entry' => $entry] + $base;
    }

    /**
     * Fusionne de nouveaux relevés dans les relevés existants (clé : url + date : un même relevé réimporté est remplacé, pas dupliqué).
     * @param list<array<string,mixed>> $existing @param list<array<string,mixed>> $new @return list<array<string,mixed>>
     */
    public static function merge(array $existing, array $new): array
    {
        $by = [];
        foreach (array_merge($existing, $new) as $e) {
            if (isset($e['url'], $e['date'], $e['amount'])) {
                $by[$e['url'] . '|' . $e['date']] = $e;
            }
        }
        $all = array_values($by);
        usort($all, fn ($a, $b) => [$b['date'], $a['url']] <=> [$a['date'], $b['url']]);
        return array_slice($all, 0, self::MAX_PER_PRODUCT);
    }

    /** @param list<array<string,mixed>> $entries @return ?array<string,mixed> relevé le plus récent */
    public static function latest(array $entries): ?array
    {
        $m = self::merge([], $entries);
        return $m[0] ?? null;
    }

    public static function errorText(string $code): string
    {
        return [
            'invalid_code' => 'Code invalide (attendu : MA-C-123).', 'unknown_code' => 'Code inconnu : aucun produit n\'est créé.',
            'formula_not_allowed' => 'Cellule commençant par = @ + ou - refusée.', 'invalid_url' => 'URL source invalide (https obligatoire).',
            'invalid_date' => 'Date invalide ou future (format AAAA-MM-JJ).', 'invalid_amount' => 'Montant invalide (entier positif en FCFA).',
            'no_price' => 'Pas de prix exploitable : ligne ignorée.', 'duplicate_in_file' => 'Relevé en double dans le fichier.',
            'file_too_large' => 'Fichier trop volumineux (1 Mo maximum).', 'empty_file' => 'Le fichier est vide.', 'too_many_rows' => 'Plus de 1000 lignes.',
            'missing_column_code' => 'Colonne « code » introuvable.', 'missing_column_url' => 'Colonne « url_source » introuvable.',
            'missing_column_date' => 'Colonne « date_releve » introuvable.', 'missing_column_amount' => 'Colonne « prix_fcfa » introuvable.',
        ][$code] ?? $code;
    }

    private static function key(string $h): string
    {
        $h = preg_replace('/^\xEF\xBB\xBF/', '', $h) ?? $h;
        $h = strtolower(strtr(trim($h), ['é' => 'e', 'è' => 'e', 'ê' => 'e', 'à' => 'a', 'ç' => 'c', 'É' => 'e']));
        return preg_replace('/[^a-z0-9]/', '', $h) ?? '';
    }
}
