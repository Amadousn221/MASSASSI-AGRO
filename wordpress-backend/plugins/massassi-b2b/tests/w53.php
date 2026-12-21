<?php
declare(strict_types=1);

use Massassi\B2B\Domain\{PublicText, ReferencePrices, ProductSpec};

echo "Prix de référence marché et texte public (W5.3)\n";
$names = fn (string $c): string => ['MA-C-001' => 'Citron jaune', 'MA-C-002' => 'Citron vert'][$c] ?? '';
$csv = "code;url_source;date_releve;prix_fcfa;unite_ou_conditionnement;disponibilite;observations_prix\n"
    . "MA-C-001;https://exemple.test/p/citron;2026-12-21;1 000;Vendu au kg;disponible;\n"
    . "MA-C-002;https://exemple.test/p/citron-vert;2026-12-21;0;;;\n"
    . "MA-C-999;https://exemple.test/x;2026-12-21;500;;;\n"
    . "MA-C-001;http://exemple.test/p;2026-12-21;500;;;\n"
    . "MA-C-001;https://exemple.test/p/citron;2999-01-01;500;;;\n"
    . "MA-C-001;https://exemple.test/p/citron;2026-12-20;12a;;;\n"
    . "MA-C-001;https://exemple.test/p/citron;2026-12-19;900;=cmd;;\n"
    . "MA-C-001;https://exemple.test/p/citron;2026-12-21;1000;;;\n";
t('analyse : 1 relevé valide, les autres refusés ou ignorés', function () use ($csv, $names) {
    $p = ReferencePrices::plan($csv, $names, '2026-12-21');
    ok($p['ok']);
    $st = array_map(fn ($r) => $r['state'] . ':' . $r['error'], $p['rows']);
    eq($st, ['ok:', 'skipped:no_price', 'error:unknown_code', 'error:invalid_url', 'error:invalid_date', 'error:invalid_amount', 'error:formula_not_allowed', 'error:duplicate_in_file']);
    eq($p['rows'][0]['entry']['amount'], 1000);
});
t('colonnes obligatoires', function () use ($names) {
    eq(ReferencePrices::plan("code;prix_fcfa\nMA-C-001;5", $names)['error'], 'missing_column_url');
    eq(ReferencePrices::plan('', $names)['error'], 'empty_file');
});
t('fusion : même relevé remplacé, tri par date, plafond', function () {
    $a = ['url' => 'https://a.test/x', 'date' => '2026-12-01', 'amount' => 100, 'currency' => 'FCFA', 'unit' => '', 'availability' => '', 'note' => ''];
    $b = array_replace($a, ['amount' => 150]);
    $c = array_replace($a, ['date' => '2026-12-10', 'amount' => 200]);
    $m = ReferencePrices::merge([$a], [$b, $c]);
    eq(count($m), 2); eq($m[0]['amount'], 200); eq($m[1]['amount'], 150);
    eq(ReferencePrices::latest($m)['date'], '2026-12-10');
    $many = []; for ($i = 1; $i <= 40; $i++) { $many[] = array_replace($a, ['date' => sprintf('2026-11-%02d', min($i, 28)), 'url' => "https://a.test/$i"]); }
    eq(count(ReferencePrices::merge([], $many)), ReferencePrices::MAX_PER_PRODUCT);
});
t('les relevés ne touchent pas à la fiche commerciale (aucun champ prix de vente)', function () {
    ok(!isset(ProductSpec::FIELDS['ref_prices']) && !isset(ProductSpec::FIELDS['reference_price']));
    $src = file_get_contents(__DIR__ . '/../src/Domain/ReferencePrices.php');
    ok(!str_contains($src, 'sale_price') && !str_contains($src, 'purchase_price'));
    $pub = ProductSpec::publicView('MA-C-001', 'Citron', ProductSpec::defaults(), true);
    ok(!str_contains(json_encode($pub), 'ref_price') && !str_contains(json_encode($pub), 'amount'));
});
t('texte public : balises et scripts supprimés, paragraphes conservés, plafond', function () {
    $t = PublicText::plain('<p>Un &amp; deux</p><script>alert(1)</script><p>Trois<br>quatre</p>', 500);
    eq($t, "Un & deux\n\nTrois\n\nquatre");
    ok(mb_strlen(PublicText::plain(str_repeat('a', 900), 100)) <= 100);
    eq(PublicText::plain('', 10), '');
});
t('image publique : https uniquement', function () {
    eq(PublicText::image('http://x.test/a.webp', 'a', 1, 1), null);
    eq(PublicText::image('javascript:alert(1)', 'a', 1, 1), null);
    eq(PublicText::image('https://x.test/a.webp', ' Citron ', 800, 600)['alt'], 'Citron');
});
t('titre avec entité typographique décodé pour l\'API', function () {
    eq(PublicText::plain('Huile d&#8217;olive', 200), 'Huile d’olive');
    eq(PublicText::plain('Huile d&rsquo;olive', 200), 'Huile d’olive');
});
t('image publique : légende en texte brut', function () {
    eq(PublicText::image('https://x.test/a.webp', 'a', 1, 1, '<b>Illustration</b> non contractuelle')['caption'], 'Illustration non contractuelle');
    eq(PublicText::image('https://x.test/a.webp', 'a', 1, 1)['caption'], '');
});
t('prix indicatif : montant > 0 et unité lisible, plus récent retenu, source non exposée', function () {
    $r = PublicText::indicative([
        ['amount' => 600, 'unit' => 'Vendu au kg', 'date' => '2026-12-20', 'url' => 'https://tiers.test/a'],
        ['amount' => 0, 'unit' => 'Vendu au kg', 'date' => '2026-12-21'],
        ['amount' => 900, 'unit' => 'variante « au kg » (unité non précisée)', 'date' => '2026-12-21'],
        ['amount' => 700, 'unit' => '', 'date' => '2026-12-21'],
        ['amount' => 650, 'unit' => 'Vendu au kg', 'date' => '2026-12-21'],
    ]);
    eq($r, ['fcfa' => 650, 'unit' => 'Vendu au kg', 'date' => '2026-12-21']);
    eq(PublicText::indicative([['amount' => 500, 'unit' => '', 'date' => '2026-12-21']]), null);
    eq(PublicText::indicative([]), null);
});
t('prix provisoire : exposé hors vente directe, jamais pour une fiche directe ou sans prix', function () {
    eq(PublicText::listPrice(['sale_price_fcfa' => 8000, 'pack_unit' => 'kg', 'commercial_status' => 'prix_sur_demande'], 'quote'), ['fcfa' => 8000, 'unit' => 'kg']);
    eq(PublicText::listPrice(['sale_price_fcfa' => 800, 'pack_unit' => '', 'commercial_status' => 'prix_sur_demande'], 'quote'), ['fcfa' => 800, 'unit' => '']);
    eq(PublicText::listPrice(['sale_price_fcfa' => 800, 'pack_unit' => 'sac'], 'order'), null);
    eq(PublicText::listPrice(['sale_price_fcfa' => '', 'pack_unit' => 'kg'], 'quote'), null);
    eq(PublicText::listPrice(['sale_price_fcfa' => 800, 'commercial_status' => 'indisponible'], 'none'), null);
});
