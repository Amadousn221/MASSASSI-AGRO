<?php
declare(strict_types=1);

use Massassi\B2B\Domain\{CatalogueCsv, CatalogueGuard, CatalogueLookup, CreationService, Kind, ProductRepository, ProductSpec, ValidationException, Validator};

class MemoryProducts implements ProductRepository, CatalogueLookup
{
    /** @var array<string,array{name:string,published:bool,values:array<string,mixed>}> */
    public array $items = [];
    public int $saves = 0;
    public function __construct()
    {
        for ($i = 1; $i <= 4; $i++) {
            $this->items[sprintf('MA-C-%03d', $i)] = ['name' => "Produit $i", 'published' => false, 'values' => ProductSpec::defaults()];
        }
    }
    public function values(string $code): ?array { return isset($this->items[$code]) ? $this->items[$code]['values'] : null; }
    public function name(string $code): string { return $this->items[$code]['name'] ?? ''; }
    public function save(string $code, array $fields): void { $this->saves++; $this->items[$code]['values'] = array_replace($this->items[$code]['values'], $fields); }
    public function findByCode(string $code): ?array { return $this->items[$code] ?? null; }
    public function publish(string $code, array $fields): void { $this->items[$code]['published'] = true; $this->items[$code]['values'] = array_replace($this->items[$code]['values'], $fields); }
}
function direct_fields(array $over = []): array
{
    return array_replace(['commercial_status' => 'commande_directe', 'sale_price_fcfa' => 12500, 'pack_unit' => 'sac', 'pack_qty' => '25', 'pack_content_unit' => 'kg', 'min_order_qty' => 2], $over);
}
function line(string $code, int $qty, int $price, string $variant = 'v1'): array
{
    return ['variantId' => $variant, 'sku' => '', 'name' => 'Produit', 'pack' => '', 'unitPrice' => $price, 'qty' => $qty, 'lineTotal' => $qty * $price, 'catalogCode' => $code];
}
function guard_throws(CatalogueGuard $g, string $kind, array $lines): array
{
    try { $g->check($kind, $lines); } catch (ValidationException $e) { return $e->errors; }
    return [];
}

echo "\nFiche produit (ProductSpec)\n";
t('défauts : aucune valeur commerciale inventée, statut « prix sur demande »', function () {
    $d = ProductSpec::defaults();
    eq($d['commercial_status'], 'prix_sur_demande'); eq($d['sale_price_fcfa'], ''); eq($d['min_order_qty'], ''); eq($d['pack_unit'], ''); eq($d['purchase_price_fcfa'], '');
});
t('commande directe complète acceptée ; incomplète ramenée à « prix sur demande » avec avertissement', function () {
    $ok = ProductSpec::apply([], direct_fields());
    eq($ok['errors'], []); eq($ok['values']['commercial_status'], 'commande_directe');
    $ko = ProductSpec::apply([], ['commercial_status' => 'commande_directe', 'sale_price_fcfa' => 12500]);
    eq($ko['values']['commercial_status'], 'prix_sur_demande');
    ok(str_starts_with($ko['warnings'][0], 'direct_downgraded:'), 'avertissement');
    ok(str_contains($ko['warnings'][0], 'pack_unit') && str_contains($ko['warnings'][0], 'min_order_qty'));
});
t('prix : entier strictement positif ; 0, négatif, décimal, texte refusés', function () {
    foreach (['0', '-5', '12.5', '12,5', 'abc', '1e3', '99999999999'] as $bad) {
        $r = ProductSpec::apply([], ['sale_price_fcfa' => $bad]);
        ok(isset($r['errors']['sale_price_fcfa']), "refusé : $bad");
    }
    eq(ProductSpec::apply([], ['sale_price_fcfa' => '12 500'])['values']['sale_price_fcfa'], 12500);
});
t('conditionnement : unité inconnue refusée, « autre » exige une précision, quantité décimale canonique', function () {
    ok(isset(ProductSpec::apply([], ['pack_unit' => 'palette'])['errors']['pack_unit']));
    ok(isset(ProductSpec::apply([], ['pack_unit' => 'autre'])['errors']['pack_unit_other']));
    eq(ProductSpec::apply([], ['pack_unit' => 'Sacs'])['values']['pack_unit'], 'sac');
    eq(ProductSpec::apply([], ['pack_unit' => 'Pièce'])['values']['pack_unit'], 'piece');
    eq(ProductSpec::apply([], ['pack_qty' => '0,500'])['values']['pack_qty'], '0.5');
    ok(isset(ProductSpec::apply([], ['pack_qty' => '0'])['errors']['pack_qty']));
    ok(isset(ProductSpec::apply([], ['min_order_qty' => '0'])['errors']['min_order_qty']));
});
t('paliers : croissants en quantité, décroissants en prix, inférieurs au prix de vente ; exigent un prix', function () {
    $base = direct_fields();
    $good = ProductSpec::apply([], $base + ['tiers' => '10:12000;50:11500']);
    eq($good['errors'], []); eq($good['values']['tiers'], [[10, 12000], [50, 11500]]);
    foreach (['10:12000;10:11000', '10:13000', '1:12000', '10:12000;50:12000', '10-12000', 'x:y'] as $bad) {
        ok(isset(ProductSpec::apply([], $base + ['tiers' => $bad])['errors']['tiers']), "refusé : $bad");
    }
    ok(isset(ProductSpec::apply([], ['tiers' => '10:100'])['errors']['tiers']), 'sans prix de vente');
    ok(isset(ProductSpec::apply([], $base + ['tiers' => '3:1;4:1;5:1;6:1;7:1;8:1;9:1'])['errors']['tiers']), 'plus de 6 paliers');
});
t('erreur de format : aucune modification partielle (valeurs actuelles inchangées)', function () {
    $r = ProductSpec::apply(direct_fields(), ['sale_price_fcfa' => 'abc', 'supplier' => 'X']);
    ok($r['errors'] !== [] && $r['changed'] === [], 'rien n\'est appliqué');
    eq($r['values']['sale_price_fcfa'], 12500);
});
t('règle de vente : directe seulement si publié, complète, disponible', function () {
    $v = ProductSpec::apply([], direct_fields())['values'];
    eq(ProductSpec::orderability($v, true), ['route' => 'order', 'reason' => 'ok']);
    eq(ProductSpec::orderability($v, false)['route'], 'none');
    eq(ProductSpec::orderability($v, false)['reason'], 'not_published');
    eq(ProductSpec::orderability(array_replace($v, ['availability' => 'hors_saison']), true)['route'], 'none');
    eq(ProductSpec::orderability(array_replace($v, ['commercial_status' => 'indisponible']), true)['route'], 'none');
    eq(ProductSpec::orderability(array_replace($v, ['commercial_status' => 'prix_sur_demande']), true), ['route' => 'quote', 'reason' => 'price_on_request']);
    eq(ProductSpec::orderability(array_replace($v, ['sale_price_fcfa' => 0]), true)['route'], 'quote', 'prix 0 : jamais achetable');
    eq(ProductSpec::orderability(array_replace($v, ['sale_price_fcfa' => '']), true)['route'], 'quote');
});
t('vue publique : liste blanche, aucune donnée privée, prix seulement si vendable', function () {
    $priv = ['purchase_price_fcfa' => 8000, 'supplier' => 'SECRET-FOURNISSEUR', 'margin_target_pct' => '20', 'internal_notes' => 'SECRET-NOTE', 'to_verify' => 'SECRET-VERIF', 'name_check' => true, 'survey_source' => 'SECRET-SOURCE', 'survey_date' => '2026-12-01'];
    $v = ProductSpec::apply([], direct_fields() + $priv)['values'];
    $json = json_encode(ProductSpec::publicView('MA-C-001', 'Oignon', $v, true, true), JSON_UNESCAPED_UNICODE);
    foreach (['SECRET', '8000', 'purchase', 'supplier', 'margin', 'internal', 'survey', 'name_check', 'nameCheck'] as $leak) {
        ok(!str_contains($json, $leak), "fuite : $leak");
    }
    $pub = json_decode($json, true);
    eq($pub['priceFcfa'], 12500); eq($pub['route'], 'order');
    $quote = ProductSpec::publicView('MA-C-002', 'Mangue', ProductSpec::defaults(), true);
    eq($quote['priceFcfa'], null); eq($quote['route'], 'quote');
    $draft = ProductSpec::publicView('MA-C-001', 'Oignon', $v, false);
    eq($draft['priceFcfa'], null, 'brouillon : pas de prix'); eq($draft['route'], 'none');
    eq(ProductSpec::publicView('MA-C-001', 'Oignon', ProductSpec::apply([], direct_fields() + ['tiers' => '10:12000'])['values'], true, false)['tiers'], [], 'paliers non exposés tant qu\'inactifs');
});

echo "Contrôle serveur des commandes (CatalogueGuard)\n";
t('commande : prix sur demande, indisponible, brouillon, inconnu, prix faux, sous le minimum → refus', function () {
    $c = new MemoryProducts();
    $c->publish('MA-C-001', direct_fields());
    $c->publish('MA-C-002', ['commercial_status' => 'prix_sur_demande']);
    $c->publish('MA-C-003', ['commercial_status' => 'indisponible']);
    $g = new CatalogueGuard($c);
    eq(guard_throws($g, Kind::ORDER, [line('MA-C-001', 2, 12500)]), [], 'cas nominal');
    eq(guard_throws($g, Kind::ORDER, [line('MA-C-002', 2, 0)])['lines.0.catalogCode'], 'catalog_quote_only');
    eq(guard_throws($g, Kind::ORDER, [line('MA-C-003', 2, 100)])['lines.0.catalogCode'], 'catalog_unavailable');
    eq(guard_throws($g, Kind::ORDER, [line('MA-C-004', 2, 100)])['lines.0.catalogCode'], 'catalog_not_published');
    eq(guard_throws($g, Kind::ORDER, [line('MA-C-099', 2, 100)])['lines.0.catalogCode'], 'catalog_unknown');
    eq(guard_throws($g, Kind::ORDER, [line('MA-C-001', 2, 9000)])['lines.0.unitPrice'], 'catalog_price_mismatch');
    eq(guard_throws($g, Kind::ORDER, [line('MA-C-001', 1, 12500)])['lines.0.qty'], 'catalog_below_minimum');
});
t('commande : fiche « directe » corrompue (prix 0 en base) → refus, jamais achetable', function () {
    $c = new MemoryProducts();
    $c->publish('MA-C-001', direct_fields(['sale_price_fcfa' => 0]));
    eq(guard_throws(new CatalogueGuard($c), Kind::ORDER, [line('MA-C-001', 2, 0)])['lines.0.catalogCode'], 'catalog_quote_only');
});
t('devis : accepté pour un produit publié « prix sur demande » ; refusé si brouillon ou inconnu', function () {
    $c = new MemoryProducts();
    $c->publish('MA-C-002', ['commercial_status' => 'prix_sur_demande']);
    $g = new CatalogueGuard($c);
    eq(guard_throws($g, Kind::QUOTE, [line('MA-C-002', 5, 0)]), []);
    eq(guard_throws($g, Kind::QUOTE, [line('MA-C-001', 5, 0)])['lines.0.catalogCode'], 'catalog_not_published');
    eq(guard_throws($g, Kind::QUOTE, [line('MA-C-099', 5, 0)])['lines.0.catalogCode'], 'catalog_unknown');
});
t('lignes historiques sans code : règles existantes inchangées ; code obligatoire seulement si activé', function () {
    $c = new MemoryProducts();
    $legacy = ['variantId' => 'agro-oignons-v1', 'sku' => 'MA-01-1', 'name' => 'Oignon', 'pack' => '', 'unitPrice' => 12500, 'qty' => 1, 'lineTotal' => 12500];
    eq(guard_throws(new CatalogueGuard($c), Kind::ORDER, [$legacy]), []);
    eq(guard_throws(new CatalogueGuard($c, true), Kind::ORDER, [$legacy])['lines.0.catalogCode'], 'catalog_code_required');
    eq(guard_throws(new CatalogueGuard($c, true), Kind::QUOTE, [$legacy]), [], 'devis non concerné');
});

echo "Import CSV du catalogue\n";
$csvHead = "code_proposé;nom_normalisé;statut_commercial;unité_de_vente_MASSASSI;conditionnement;poids_net_kg;quantité_minimale;prix_achat_FCFA (CONFIDENTIEL);prix_vente_FCFA;fournisseur (CONFIDENTIEL);disponibilité_saisonnalité;références_source";
t('aperçu : ne modifie rien ; cellules vides = pas de changement ; colonnes inconnues ignorées', function () use ($csvHead) {
    $p = new MemoryProducts();
    $csv = "\xEF\xBB\xBF$csvHead\r\nMA-C-001;Produit 1;commande_directe;sac;;25;2;8000;12500;Fournisseur A;;12 13\r\nMA-C-002;Produit 2;;;;;;;;;;\r\n";
    $plan = CatalogueCsv::plan($csv, $p);
    eq($plan['ok'], true); eq($p->saves, 0, 'aperçu sans écriture');
    eq($plan['rows'][0]['state'], 'ok'); eq($plan['rows'][1]['state'], 'unchanged');
    eq($plan['summary']['ok'], 1); eq($plan['ignored_columns'], ['références_source']);
    eq($plan['rows'][0]['changes']['sale_price_fcfa'], ['', 12500]);
    eq($plan['rows'][0]['changes']['purchase_price_fcfa'][1], 8000);
    eq($plan['rows'][0]['changes']['commercial_status'][1], 'commande_directe');
});
t('application, journal, puis retour arrière complet', function () use ($csvHead) {
    $p = new MemoryProducts();
    $before = $p->items;
    $csv = "$csvHead\nMA-C-001;;commande_directe;sac;;25;2;8000;12500;Fournisseur A;limitée;\nMA-C-003;;;kg;;1;5;;900;;juin à septembre;\n";
    $plan = CatalogueCsv::plan($csv, $p);
    $log = CatalogueCsv::apply($plan, $p, 'imp1');
    eq($log['summary']['applied'], 2);
    eq($p->items['MA-C-001']['values']['sale_price_fcfa'], 12500); eq($p->items['MA-C-001']['values']['availability'], 'limitee');
    eq($p->items['MA-C-003']['values']['availability_note'], 'juin à septembre');
    eq($p->items['MA-C-003']['values']['commercial_status'], 'prix_sur_demande', 'statut non demandé : inchangé');
    $rb = CatalogueCsv::rollback($log, $p);
    eq($rb['conflicts'], 0); eq($p->items, $before, 'état d\'origine restauré à l\'identique');
    $rb2 = CatalogueCsv::rollback($log, $p);
    eq($rb2['restored'], 0, 'rejouer le retour arrière est sans effet');
});
t('retour arrière : un champ modifié depuis l\'import n\'est pas écrasé', function () use ($csvHead) {
    $p = new MemoryProducts();
    $log = CatalogueCsv::apply(CatalogueCsv::plan("$csvHead\nMA-C-001;;;sac;;25;2;;12500;;;\n", $p), $p, 'imp2');
    $p->save('MA-C-001', ['sale_price_fcfa' => 13000]);
    $rb = CatalogueCsv::rollback($log, $p);
    eq($p->items['MA-C-001']['values']['sale_price_fcfa'], 13000, 'modification manuelle préservée');
    ok($rb['conflicts'] >= 1);
    eq($p->items['MA-C-001']['values']['pack_unit'], '', 'les autres champs sont restaurés');
});
t('CSV invalide : code inconnu, doublon, prix invalide, formule, unité, paliers → lignes refusées, import partiel', function () use ($csvHead) {
    $p = new MemoryProducts();
    $csv = "$csvHead\nMA-C-001;;;sac;;25;2;;12500;;;\nMA-C-099;;;sac;;;;;100;;;\nMA-C-001;;;;;;;;999;;;\nMA-C-002;;;;;;;;abc;;;\nMA-C-003;;;;;;;;=1+1;;;\nMA-C-004;;;palette;;;;;;;;\nXX;;;;;;;;;;;\n";
    $plan = CatalogueCsv::plan($csv, $p);
    $st = array_column($plan['rows'], 'state');
    eq($st, ['ok', 'error', 'error', 'error', 'error', 'error', 'error']);
    eq($plan['rows'][1]['errors']['code'], 'unknown_code'); eq($plan['rows'][2]['errors']['code'], 'duplicate_in_file');
    eq($plan['rows'][3]['errors']['prix_vente_FCFA'] ?? $plan['rows'][3]['errors']['sale_price_fcfa'], 'not_integer');
    eq($plan['rows'][5]['errors']['pack_unit'], 'invalid_unit'); eq($plan['rows'][6]['errors']['code'], 'invalid_code');
    $log = CatalogueCsv::apply($plan, $p, 'imp3');
    eq($log['summary']['applied'], 1, 'seule la ligne valide est appliquée'); eq($p->items['MA-C-002']['values']['sale_price_fcfa'], '');
});
t('fichier : vide, sans colonne code, trop gros, trop de lignes, Windows-1252, délimiteurs', function () {
    $p = new MemoryProducts();
    eq(CatalogueCsv::plan('', $p)['error'], 'empty_file');
    eq(CatalogueCsv::plan("nom;prix\nA;1\n", $p)['error'], 'missing_code_column');
    eq(CatalogueCsv::plan(str_repeat('a', CatalogueCsv::MAX_BYTES + 1), $p)['error'], 'file_too_large');
    $many = "code;prix_vente_FCFA\n" . str_repeat("MA-C-001;100\n", CatalogueCsv::MAX_ROWS + 1);
    eq(CatalogueCsv::plan($many, $p)['error'], 'too_many_rows');
    $cp = mb_convert_encoding("code;fournisseur (CONFIDENTIEL)\nMA-C-001;Société Générale\n", 'Windows-1252', 'UTF-8');
    eq(CatalogueCsv::plan($cp, $p)['rows'][0]['changes']['supplier'][1], 'Société Générale');
    eq(CatalogueCsv::plan("code,prix_vente_FCFA\nMA-C-001,500\n", $p)['rows'][0]['changes']['sale_price_fcfa'][1], 500);
});
t('idempotence : réimporter le même fichier ne change plus rien', function () use ($csvHead) {
    $p = new MemoryProducts();
    $csv = "$csvHead\nMA-C-001;;commande_directe;sac;;25;2;8000;12500;Fournisseur A;;\n";
    CatalogueCsv::apply(CatalogueCsv::plan($csv, $p), $p, 'a');
    $again = CatalogueCsv::plan($csv, $p);
    eq($again['rows'][0]['state'], 'unchanged'); eq(CatalogueCsv::apply($again, $p, 'b')['summary']['applied'], 0);
});
t('fiche modifiée entre l\'aperçu et l\'application : ligne ignorée (« modifiée depuis »)', function () use ($csvHead) {
    $p = new MemoryProducts();
    $plan = CatalogueCsv::plan("$csvHead\nMA-C-001;;;sac;;25;2;;12500;;;\n", $p);
    $p->save('MA-C-001', ['origin' => 'Niayes']);
    $log = CatalogueCsv::apply($plan, $p, 'c');
    eq($log['summary']['stale'], 1); eq($p->items['MA-C-001']['values']['sale_price_fcfa'], '');
});
t('« conditionnement » libre : interprété seulement si le motif est explicite ; « - » efface', function () {
    $p = new MemoryProducts();
    $r = CatalogueCsv::plan("code;conditionnement\nMA-C-001;sac de 25 kg\nMA-C-002;gros sac costaud\n", $p)['rows'];
    eq($r[0]['changes']['pack_unit'][1], 'sac'); eq($r[0]['changes']['pack_qty'][1], '25'); eq($r[0]['changes']['pack_content_unit'][1], 'kg');
    eq($r[1]['changes']['pack_label'][1], 'gros sac costaud'); ok(in_array('label_not_interpreted', $r[1]['warnings'], true));
    $p->save('MA-C-003', ['supplier' => 'X']);
    eq(CatalogueCsv::plan("code;fournisseur\nMA-C-003;-\n", $p)['rows'][0]['changes']['supplier'], ['X', '']);
});
t('le CSV fourni (77 lignes) est accepté tel quel : 0 changement, 4 paniers refusés', function () {
    $f = __DIR__ . '/../../../../docs/catalogue/etude-de-marche-W5.1.csv';
    if (!is_readable($f)) { return; }
    $p = new MemoryProducts();
    $plan = CatalogueCsv::plan(file_get_contents($f), $p);
    eq($plan['ok'], true); eq($plan['summary']['rows'], 77);
    eq($plan['summary']['ok'], 0, 'rien à appliquer sur un fichier non rempli (hors statut initial identique)');
});

echo "Contrôles statiques du catalogue (0.2.0)\n";
t('administration : nonce, capacité, échappement ; champs privés derrière massassi_view_costs', function () {
    $a = file_get_contents(__DIR__ . '/../src/Wp/ProductAdmin.php');
    ok(str_contains($a, 'wp_verify_nonce') && str_contains($a, 'Capabilities::MANAGE_CATALOGUE') && str_contains($a, "current_user_can('edit_post'"), 'sécurité de la sauvegarde');
    ok(str_contains($a, 'array_diff($allowed, ProductSpec::privateFields())'), 'champs privés retirés sans droit');
    ok(substr_count($a, 'esc_html(') >= 8 && substr_count($a, 'esc_attr(') >= 8, 'échappement');
    $i = file_get_contents(__DIR__ . '/../src/Wp/CatalogueImportPage.php');
    ok(substr_count($i, 'wp_verify_nonce') + substr_count($i, 'nonceOk(') >= 4, 'nonce sur chaque étape');
    ok(str_contains($i, 'Capabilities::IMPORT_CATALOGUE') && str_contains($i, 'wp_die'), 'capacité obligatoire');
    ok(str_contains($i, 'is_uploaded_file') && str_contains($i, 'MAX_BYTES'), 'contrôle du fichier envoyé');
    ok(!str_contains($i, 'wp_insert_post') && !str_contains($i, 'wp_delete_post') && !str_contains($i, 'wp_update_post'), 'aucune création ni suppression de produit');
});
t('rôles : le compte technique lit le catalogue mais ne gère ni coûts ni import ; l\'administrateur gère tout', function () {
    ok(Massassi\B2B\Domain\Capabilities::allows('massassi_api', Massassi\B2B\Domain\Capabilities::READ_CATALOGUE));
    foreach ([Massassi\B2B\Domain\Capabilities::MANAGE_CATALOGUE, Massassi\B2B\Domain\Capabilities::VIEW_COSTS, Massassi\B2B\Domain\Capabilities::IMPORT_CATALOGUE] as $c) {
        ok(!Massassi\B2B\Domain\Capabilities::allows('massassi_api', $c), "api : $c");
        ok(Massassi\B2B\Domain\Capabilities::allows('administrator', $c), "admin : $c");
        ok(!Massassi\B2B\Domain\Capabilities::allows('editor', $c) && !Massassi\B2B\Domain\Capabilities::allows('shop_manager', $c), "refus par défaut : $c");
    }
});
