<?php
declare(strict_types=1);

// Étape 2 : sécurité des commandes (garde serveur) et API catalogue. Dépend de catalogue.php (fakes MemoryProducts).
use Massassi\B2B\Domain\{CatalogueGuard, CreationService, Kind, ValidationException, Validator};

echo "\nSécurité des commandes et API catalogue (étape 2)\n";
t('validateur : code catalogue au bon format, absent des lignes historiques (empreinte inchangée)', function () {
    $o = sample_order(); $o['lines'][0]['catalogCode'] = 'MA-C-012';
    eq(Validator::order($o)['lines'][0]['catalogCode'], 'MA-C-012');
    ok(!array_key_exists('catalogCode', Validator::order(sample_order())['lines'][0]), 'ligne historique intacte');
    foreach (['ma-c-012', 'MA-C-12', 'MA-C-0012', '../x'] as $bad) {
        $b = sample_order(); $b['lines'][0]['catalogCode'] = $bad;
        throws(ValidationException::class, fn () => Validator::order($b));
    }
});

t('création : refus du guide → rien d\'écrit, clé libérée, nouvelle tentative possible après correction', function () {
    $c = new MemoryProducts(); $c->publish('MA-C-001', direct_fields());
    $idem = new MemoryIdem(); $w = new MemoryWriter(); $a = new MemoryAudit();
    $svc = new CreationService($idem, $w, $a, new MemoryNotifier(), null, new CatalogueGuard($c));
    $bad = sample_order(); $bad['lines'] = [line('MA-C-001', 2, 9000)]; $bad['subtotalFcfa'] = 18000;
    throws(ValidationException::class, fn () => $svc->create(Kind::ORDER, KEY, $bad, 1));
    eq($w->records, [], 'aucun enregistrement'); eq($idem->rows, [], 'clé libérée');
    $good = sample_order(); $good['lines'] = [line('MA-C-001', 2, 12500)]; $good['subtotalFcfa'] = 25000;
    $r = $svc->create(Kind::ORDER, KEY, $good, 1);
    ok(!$r['replayed'] && count($w->records) === 1, 'créée après correction');
    $again = $svc->create(Kind::ORDER, KEY, $good, 1);
    ok($again['replayed'] && $again['ref'] === $r['ref'] && count($w->records) === 1, 'idempotence conservée');
});

t('rejeu après changement de statut du produit : la commande déjà créée n\'est pas refusée', function () {
    $c = new MemoryProducts(); $c->publish('MA-C-001', direct_fields());
    $w = new MemoryWriter();
    $svc = new CreationService(new MemoryIdem(), $w, new MemoryAudit(), new MemoryNotifier(), null, new CatalogueGuard($c));
    $o = sample_order(); $o['lines'] = [line('MA-C-001', 2, 12500)]; $o['subtotalFcfa'] = 25000;
    $first = $svc->create(Kind::ORDER, KEY, $o, 1);
    $c->items['MA-C-001']['values']['commercial_status'] = 'indisponible';
    $again = $svc->create(Kind::ORDER, KEY, $o, 1);
    ok($again['replayed'] && $again['ref'] === $first['ref'], 'rejeu fidèle');
});

t('API catalogue : lecture seule, capacité dédiée, liste blanche ProductSpec::publicView', function () {
    $r = file_get_contents(__DIR__ . '/../src/Wp/RestController.php');
    ok(str_contains($r, 'Capabilities::READ_CATALOGUE') && str_contains($r, 'ProductSpec::publicView'), 'branchée sur la vue publique');
    ok(str_contains($r, "'post_status' => 'publish'"), 'produits publiés uniquement');
    foreach (['purchase_price', 'supplier', 'margin_target', 'internal_notes', 'to_verify', 'survey_'] as $leak) { ok(!str_contains($r, $leak), "RestController ne manipule pas $leak"); }
});

