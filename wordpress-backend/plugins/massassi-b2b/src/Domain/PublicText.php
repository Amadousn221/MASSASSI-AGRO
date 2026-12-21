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
}
