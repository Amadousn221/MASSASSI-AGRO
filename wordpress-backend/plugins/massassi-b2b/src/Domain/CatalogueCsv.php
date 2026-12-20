<?php
declare(strict_types=1);

namespace Massassi\B2B\Domain;

interface ProductRepository
{
    /** @return null|array<string,mixed> valeurs actuelles de la fiche (null : code inconnu) */
    public function values(string $code): ?array;

    public function name(string $code): string;

    /** @param array<string,mixed> $fields champ => nouvelle valeur (seulement les champs modifiés) */
    public function save(string $code, array $fields): void;
}

/**
 * Import contrôlé du CSV d'étude de marché : analyse -> aperçu -> application -> retour arrière.
 *
 *  - ne crée jamais de produit (code inconnu = ligne refusée), ne renomme jamais, ne supprime jamais
 *  - cellule vide = « pas de changement » (le fichier se remplit progressivement) ; « - » = effacer la valeur
 *  - une ligne en erreur est ignorée en entier ; les autres lignes restent applicables (import partiel assumé et visible)
 *  - l'application relit chaque fiche : si elle a changé depuis l'aperçu, la ligne est ignorée (« modifiée depuis »)
 *  - le journal conserve avant/après de chaque champ modifié : le retour arrière ne restaure que ce qui n'a pas bougé depuis
 */
final class CatalogueCsv
{
    public const MAX_BYTES = 2097152;
    public const MAX_ROWS = 500;

    /** en-tête normalisé => champ de la fiche */
    private const HEADERS = [
        'statutcommercial' => 'commercial_status', 'statutcommercialinitial' => 'commercial_status', 'statut' => 'commercial_status',
        'unitedevente' => 'pack_unit', 'unitedeventemassassi' => 'pack_unit', 'unite' => 'pack_unit',
        'uniteautre' => 'pack_unit_other', 'unitedeventeautre' => 'pack_unit_other',
        'quantiteparconditionnement' => 'pack_qty', 'poidsnetkg' => 'pack_qty', 'poidsnet' => 'pack_qty',
        'unitedecontenu' => 'pack_content_unit', 'unitecontenu' => 'pack_content_unit',
        'conditionnement' => 'pack_label',
        'quantiteminimale' => 'min_order_qty', 'quantiteminimaledecommande' => 'min_order_qty', 'minimum' => 'min_order_qty',
        'prixventefcfa' => 'sale_price_fcfa', 'prixdevente' => 'sale_price_fcfa', 'prixvente' => 'sale_price_fcfa',
        'prixachatfcfa' => 'purchase_price_fcfa', 'prixdachat' => 'purchase_price_fcfa', 'prixachat' => 'purchase_price_fcfa',
        'paliers' => 'tiers', 'fournisseur' => 'supplier', 'margecible' => 'margin_target_pct', 'margeciblepct' => 'margin_target_pct', 'marge' => 'margin_target_pct',
        'disponibilite' => 'availability', 'notedisponibilite' => 'availability_note',
        'origine' => 'origin', 'calibrequalite' => 'grade', 'calibre' => 'grade', 'qualite' => 'grade',
        'notesinternes' => 'internal_notes', 'notes' => 'internal_notes', 'nomaverifier' => 'name_check',
        'datedureleve' => 'survey_date', 'sourcedureleve' => 'survey_source',
    ];
    private const CODE_HEADERS = ['codepropose', 'code', 'codeproduit'];
    private const NAME_HEADERS = ['nomnormalise', 'nom'];

    /** @return array{ok:bool,error?:string,headers?:list<string>,rows?:list<array{line:int,cells:array<string,string>}>} */
    public static function parse(string $text): array
    {
        if (strlen($text) > self::MAX_BYTES) { return ['ok' => false, 'error' => 'file_too_large']; }
        $text = preg_replace('/^\xEF\xBB\xBF/', '', $text) ?? $text;
        if (!mb_check_encoding($text, 'UTF-8')) { $text = mb_convert_encoding($text, 'UTF-8', 'Windows-1252'); }
        if (trim($text) === '') { return ['ok' => false, 'error' => 'empty_file']; }
        $firstLine = strtok($text, "\n") ?: '';
        $delim = ';';
        $best = substr_count($firstLine, ';');
        foreach ([',' => ',', "\t" => "\t"] as $d) {
            if (substr_count($firstLine, $d) > $best) { $delim = $d; $best = substr_count($firstLine, $d); }
        }
        $h = fopen('php://memory', 'r+');
        fwrite($h, $text);
        rewind($h);
        $headers = null;
        $rows = [];
        $line = 0;
        while (($rec = fgetcsv($h, 0, $delim, '"', '')) !== false) {
            $line++;
            if ($rec === [null] || (count($rec) === 1 && trim((string) $rec[0]) === '')) { continue; }
            if ($headers === null) { $headers = array_map(fn ($c) => trim((string) $c), $rec); continue; }
            if (count($rows) >= self::MAX_ROWS) { fclose($h); return ['ok' => false, 'error' => 'too_many_rows']; }
            $cells = [];
            foreach ($headers as $i => $name) { $cells[$name] = trim((string) ($rec[$i] ?? '')); }
            $rows[] = ['line' => $line, 'cells' => $cells];
        }
        fclose($h);
        if ($headers === null) { return ['ok' => false, 'error' => 'empty_file']; }
        return ['ok' => true, 'headers' => $headers, 'rows' => $rows];
    }

    /**
     * Aperçu : ne modifie rien.
     *
     * @return array<string,mixed>
     */
    public static function plan(string $csv, ProductRepository $repo): array
    {
        $p = self::parse($csv);
        if (!$p['ok']) { return ['ok' => false, 'error' => $p['error']]; }
        $map = [];      // en-tête brut => champ | '_code' | '_name' | '_availability_mixed' | '_ignored'
        $ignored = [];
        $codeHeader = null;
        foreach ($p['headers'] as $raw) {
            $k = preg_replace('/[^a-z0-9]+/', '', ProductSpec::fold(preg_replace('/\(.*?\)/u', '', $raw) ?? $raw)) ?? '';
            if (in_array($k, self::CODE_HEADERS, true)) { $map[$raw] = '_code'; $codeHeader = $raw; }
            elseif (in_array($k, self::NAME_HEADERS, true)) { $map[$raw] = '_name'; }
            elseif ($k === 'disponibilitesaisonnalite') { $map[$raw] = '_availability_mixed'; }
            elseif (isset(self::HEADERS[$k])) { $map[$raw] = self::HEADERS[$k]; }
            else { $map[$raw] = '_ignored'; $ignored[] = $raw; }
        }
        if ($codeHeader === null) { return ['ok' => false, 'error' => 'missing_code_column']; }

        $rows = [];
        $seen = [];
        $sum = ['rows' => 0, 'ok' => 0, 'unchanged' => 0, 'error' => 0, 'warnings' => 0, 'fields' => 0];
        foreach ($p['rows'] as $r) {
            $sum['rows']++;
            $code = $r['cells'][$codeHeader] ?? '';
            $row = ['line' => $r['line'], 'code' => $code, 'name' => '', 'state' => 'ok', 'input' => [], 'changes' => [], 'errors' => [], 'warnings' => [], 'before_hash' => ''];
            if (preg_match('/^MA-C-\d{3}$/', $code) !== 1) { $row['state'] = 'error'; $row['errors']['code'] = 'invalid_code'; }
            elseif (isset($seen[$code])) { $row['state'] = 'error'; $row['errors']['code'] = 'duplicate_in_file'; }
            $seen[$code] = true;
            $current = $row['state'] === 'ok' ? $repo->values($code) : null;
            if ($row['state'] === 'ok' && $current === null) { $row['state'] = 'error'; $row['errors']['code'] = 'unknown_code'; }
            if ($row['state'] === 'ok') {
                $row['name'] = $repo->name($code);
                $row['before_hash'] = hash('sha256', json_encode(array_replace(ProductSpec::defaults(), $current), JSON_UNESCAPED_UNICODE));
                $input = [];
                foreach ($r['cells'] as $header => $cell) {
                    $field = $map[$header] ?? '_ignored';
                    if ($field === '_name' && $cell !== '' && ProductSpec::fold($cell) !== ProductSpec::fold($row['name'])) { $row['warnings'][] = 'name_differs'; }
                    if (str_starts_with($field, '_') && $field !== '_availability_mixed') { continue; }
                    if ($cell === '') { continue; }                      // vide = pas de changement
                    if (preg_match('/^[=@]/', $cell) === 1) { $row['errors'][$header] = 'formula_not_allowed'; continue; }
                    $value = $cell === '-' ? '' : $cell;                 // « - » efface
                    if ($field === '_availability_mixed') {
                        $try = ProductSpec::apply([], ['availability' => $value]);
                        if ($try['errors']) { $input['availability_note'] = $value; } else { $input['availability'] = $value; }
                        continue;
                    }
                    $input[$field] = $value;
                }
                self::deriveFromLabel($input, $row['warnings']);
                $res = ProductSpec::apply($current, $input);
                foreach ($res['errors'] as $f => $err) { $row['errors'][$f] = $err; }
                foreach ($res['warnings'] as $w) { $row['warnings'][] = $w; }
                $row['input'] = $input;
                $row['changes'] = $res['changed'];
                if ($row['errors']) { $row['state'] = 'error'; $row['changes'] = []; }
                elseif (!$row['changes']) { $row['state'] = 'unchanged'; }
            }
            $sum[$row['state'] === 'ok' ? 'ok' : ($row['state'] === 'unchanged' ? 'unchanged' : 'error')]++;
            $sum['warnings'] += count($row['warnings']);
            $sum['fields'] += count($row['changes']);
            $rows[] = $row;
        }
        return ['ok' => true, 'file_hash' => hash('sha256', $csv), 'ignored_columns' => $ignored, 'rows' => $rows, 'summary' => $sum];
    }

    /** « sac de 25 kg » renseigné dans « conditionnement » : n'est interprété que si le motif est explicite et si unité/quantité ne sont pas déjà fournies. */
    private static function deriveFromLabel(array &$input, array &$warnings): void
    {
        $label = $input['pack_label'] ?? '';
        if ($label === '' || isset($input['pack_unit']) || isset($input['pack_qty'])) { return; }
        if (preg_match('/^(sac|carton|caisse|botte|piece|pièce|kg)s?\s*(?:de\s*)?(\d+(?:[.,]\d+)?)\s*(kg|pieces?|pièces?)$/iu', $label, $m) === 1) {
            $input['pack_unit'] = $m[1];
            $input['pack_qty'] = $m[2];
            $input['pack_content_unit'] = stripos($m[3], 'kg') === 0 ? 'kg' : 'piece';
        } else {
            $warnings[] = 'label_not_interpreted';
        }
    }

    /**
     * Applique les lignes « ok » du plan. Relit chaque fiche : une fiche modifiée depuis l'aperçu est ignorée.
     *
     * @param array<string,mixed> $plan
     * @return array{id:string,rows:list<array<string,mixed>>,summary:array<string,int>}
     */
    public static function apply(array $plan, ProductRepository $repo, string $logId): array
    {
        $log = ['id' => $logId, 'rows' => [], 'summary' => ['applied' => 0, 'skipped' => 0, 'stale' => 0, 'fields' => 0]];
        foreach ($plan['rows'] as $row) {
            if ($row['state'] !== 'ok') { $log['summary']['skipped']++; continue; }
            $current = $repo->values($row['code']);
            $hash = $current === null ? '' : hash('sha256', json_encode(array_replace(ProductSpec::defaults(), $current), JSON_UNESCAPED_UNICODE));
            if ($current === null || !hash_equals($row['before_hash'], $hash)) { $log['summary']['stale']++; $log['rows'][] = ['code' => $row['code'], 'result' => 'stale', 'changes' => []]; continue; }
            $res = ProductSpec::apply($current, $row['input']);   // revalidation complète au moment d'écrire
            if ($res['errors'] || !$res['changed']) { $log['summary']['skipped']++; continue; }
            $repo->save($row['code'], array_map(fn ($c) => $c[1], $res['changed']));
            $log['rows'][] = ['code' => $row['code'], 'result' => 'applied', 'changes' => $res['changed']];
            $log['summary']['applied']++;
            $log['summary']['fields'] += count($res['changed']);
        }
        return $log;
    }

    /**
     * Retour arrière : restaure les valeurs « avant » des champs dont la valeur actuelle est encore celle posée par l'import.
     *
     * @param array{id:string,rows:list<array<string,mixed>>} $log
     * @return array{restored:int,conflicts:int,fields:int}
     */
    public static function rollback(array $log, ProductRepository $repo): array
    {
        $out = ['restored' => 0, 'conflicts' => 0, 'fields' => 0];
        foreach ($log['rows'] as $row) {
            if (($row['result'] ?? '') !== 'applied') { continue; }
            $current = $repo->values($row['code']);
            if ($current === null) { $out['conflicts']++; continue; }
            $current = array_replace(ProductSpec::defaults(), $current);
            $restore = [];
            foreach ($row['changes'] as $field => [$before, $after]) {
                if ($current[$field] === $after) { $restore[$field] = $before; } else { $out['conflicts']++; }
            }
            if ($restore) { $repo->save($row['code'], $restore); $out['restored']++; $out['fields'] += count($restore); }
        }
        return $out;
    }
}
