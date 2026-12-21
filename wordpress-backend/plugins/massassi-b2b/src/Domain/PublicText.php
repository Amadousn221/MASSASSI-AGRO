<?php
declare(strict_types=1);

namespace Massassi\B2B\Domain;

/** Texte public d'une fiche (résumé, description) : texte brut uniquement, aucune balise, aucun script. */
final class PublicText
{
    public static function plain(string $html, int $max): string
    {
        $t = preg_replace('#<(script|style)\b[^>]*>.*?</\1>#is', '', $html) ?? '';
        $t = preg_replace('#</(p|div|li|h[1-6])>|<br\s*/?>#i', "\n\n", $t) ?? $t;
        $t = html_entity_decode(strip_tags($t), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $t = str_replace("\xc2\xa0", ' ', $t);
        $paras = array_filter(array_map(fn ($p) => trim(preg_replace('/[ \t]+/', ' ', $p) ?? ''), preg_split('/\n{2,}/', $t) ?: []), fn ($p) => $p !== '');
        $out = implode("\n\n", $paras);
        return mb_strlen($out) > $max ? rtrim(mb_substr($out, 0, $max - 1)) . '…' : $out;
    }

    /** Image publique : https obligatoire, sinon aucune. @return null|array{url:string,alt:string,caption:string,width:int,height:int} */
    public static function image(string $url, string $alt, int $w, int $h, string $caption = ''): ?array
    {
        if (preg_match('#^https://[^\s"<>]+$#i', $url) !== 1 || strlen($url) > 400) {
            return null;
        }
        return ['url' => $url, 'alt' => mb_substr(trim($alt), 0, 160), 'caption' => self::plain($caption, 160), 'width' => max(0, $w), 'height' => max(0, $h)];
    }

    /**
     * Prix indicatif du marché (décision du responsable, 21/12/2026) : un relevé tiers à titre d'information, jamais un prix de
     * vente MASSASSI, jamais achetable. Exige un montant > 0 et une unité lisible ; la source (URL) n'est pas exposée.
     * @param list<array<string,mixed>> $entries
     * @return null|array{fcfa:int,unit:string,date:string}
     */
    public static function indicative(array $entries): ?array
    {
        $best = null;
        foreach ($entries as $e) {
            $amount = (int) ($e['amount'] ?? 0);
            $unit = self::plain((string) ($e['unit'] ?? ''), 80);
            $date = (string) ($e['date'] ?? '');
            if ($amount <= 0 || $unit === '' || stripos($unit, 'variante') === 0 || preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) !== 1) {
                continue;
            }
            if ($best === null || $date > $best['date']) {
                $best = ['fcfa' => $amount, 'unit' => $unit, 'date' => $date];
            }
        }
        return $best;
    }

    /**
     * Prix provisoire d'une fiche non vendable en direct (prix saisi, minimum ou conditionnement encore à valider) : affiché à
     * titre indicatif, jamais achetable. Renvoie null si la fiche est vendable en direct (priceFcfa s'applique) ou sans prix.
     * @param array<string,mixed> $v valeurs de la fiche (ProductSpec)
     * @return null|array{fcfa:int,unit:string}
     */
    public static function listPrice(array $v, string $route): ?array
    {
        $price = $v['sale_price_fcfa'] ?? '';
        if ($route === 'order' || !is_int($price) || $price <= 0 || ($v['commercial_status'] ?? '') === 'indisponible') {
            return null;
        }
        $unit = (string) ($v['pack_unit'] ?? '');
        return ['fcfa' => $price, 'unit' => in_array($unit, ['kg', 'botte'], true) ? $unit : ''];
    }
}
