<?php
// Lanceur de tests sans dépendance : php tests/run.php
declare(strict_types=1);

require __DIR__ . '/../src/autoload.php';
require __DIR__ . '/fakes.php';

use Massassi\B2B\Domain\{Capabilities, CreationService, IdempotencyConflict, Kind, PersistenceFailed, Redactor, Reference, RequestInProgress, ValidationException, Validator};

$pass = 0; $fail = 0;
function t(string $name, callable $fn): void
{
    global $pass, $fail;
    try { $fn(); $pass++; echo "  ok   $name\n"; }
    catch (Throwable $e) { $fail++; echo "  FAIL $name\n       " . get_class($e) . ': ' . $e->getMessage() . "\n"; }
}
function ok(bool $c, string $m = 'assertion fausse'): void { if (!$c) { throw new RuntimeException($m); } }
function eq(mixed $a, mixed $b, string $m = ''): void { if ($a !== $b) { throw new RuntimeException(($m ? "$m : " : '') . 'attendu ' . json_encode($b) . ', obtenu ' . json_encode($a)); } }
function throws(string $class, callable $fn): Throwable
{
    try { $fn(); } catch (Throwable $e) { if ($e instanceof $class) { return $e; } throw new RuntimeException("attendu $class, obtenu " . get_class($e) . ' : ' . $e->getMessage()); }
    throw new RuntimeException("attendu $class, aucune exception");
}
function svc(?MemoryIdem $i = null, ?MemoryWriter $w = null, ?MemoryAudit $a = null, ?MemoryNotifier $n = null, ?Closure $ref = null): CreationService
{
    return new CreationService($i ?? new MemoryIdem(), $w ?? new MemoryWriter(), $a ?? new MemoryAudit(), $n ?? new MemoryNotifier(), $ref);
}
const KEY = 'aaaaaaaa-bbbb-cccc-dddd-000000000001';

echo "Références\n";
t('format C-/D-AAMMJJ-XXXXXX et distinction du type', function () {
    $c = Reference::generate(Kind::ORDER); $d = Reference::generate(Kind::QUOTE);
    ok(Reference::isValid($c, Kind::ORDER) && Reference::isValid($d, Kind::QUOTE));
    ok(!Reference::isValid($c, Kind::QUOTE) && !Reference::isValid('../etc/passwd') && !Reference::isValid('C-261219-ZZZZZZ'));
});
t('200 références uniques', function () { $s = []; for ($i = 0; $i < 200; $i++) { $s[Reference::generate(Kind::ORDER)] = 1; } ok(count($s) >= 199); });

echo "Validation des commandes\n";
t('commande valide : normalisée, statut non fourni par le client', function () {
    $o = Validator::order(sample_order(['status' => 'completed', 'ref' => 'C-000000-AAAAAA']));
    ok(!isset($o['status']) && !isset($o['ref']), 'le client ne fixe ni statut ni référence');
    eq($o['subtotalFcfa'], 16000);
});
t('coût, marge, fournisseur refusés à toute profondeur', function () {
    foreach (['cost', 'costPrice', 'prixCout', 'marge', 'margin', 'fournisseur', 'supplierPrice', 'purchasePrice'] as $k) {
        $e = throws(ValidationException::class, fn () => Validator::order(sample_order([$k => 1])));
        ok(in_array('forbidden_field', $e->errors, true), "$k");
    }
    $deep = sample_order(); $deep['lines'][0]['cost'] = 1200;
    throws(ValidationException::class, fn () => Validator::order($deep));
    $deep2 = sample_order(); $deep2['customer']['extra'] = ['margin_rate' => 0.2];
    throws(ValidationException::class, fn () => Validator::order($deep2));
});
t('ligne incohérente (qty × prix ≠ total) et sous-total incohérent refusés', function () {
    $o = sample_order(); $o['lines'][0]['lineTotal'] = 1;
    throws(ValidationException::class, fn () => Validator::order($o));
    throws(ValidationException::class, fn () => Validator::order(sample_order(['subtotalFcfa' => 15999])));
});
t('quantité 0, négative, décimale ou texte ; prix négatif ; ligne en double', function () {
    foreach ([0, -1, 1.5, '2'] as $q) { $o = sample_order(); $o['lines'][0]['qty'] = $q; throws(ValidationException::class, fn () => Validator::order($o)); }
    $o = sample_order(); $o['lines'][0]['unitPrice'] = -5; throws(ValidationException::class, fn () => Validator::order($o));
    $o = sample_order(); $o['lines'][1]['variantId'] = 'v1'; throws(ValidationException::class, fn () => Validator::order($o));
});
t('conditions non acceptées, aucune ligne, plus de 100 lignes, transport sans lieu', function () {
    throws(ValidationException::class, fn () => Validator::order(sample_order(['termsAccepted' => false])));
    $o = sample_order(); $o['lines'] = []; $o['subtotalFcfa'] = 0; throws(ValidationException::class, fn () => Validator::order($o));
    $big = sample_order(); $big['lines'] = []; for ($i = 0; $i < 101; $i++) { $big['lines'][] = ['variantId' => "v$i", 'sku' => '', 'name' => 'x', 'pack' => '', 'unitPrice' => 1, 'qty' => 1, 'lineTotal' => 1]; }
    throws(ValidationException::class, fn () => Validator::order($big));
    throws(ValidationException::class, fn () => Validator::order(sample_order(['fulfilment' => 'transport'])));
});
t('téléphone, e-mail, profil et chaînes trop longues ; caractères de contrôle retirés', function () {
    throws(ValidationException::class, fn () => Validator::order(sample_order(['customer' => ['phone' => 'abc']])));
    throws(ValidationException::class, fn () => Validator::order(sample_order(['customer' => ['email' => 'pas-un-email']])));
    throws(ValidationException::class, fn () => Validator::order(sample_order(['customer' => ['profile' => 'pirate']])));
    throws(ValidationException::class, fn () => Validator::order(sample_order(['notes' => str_repeat('a', 2001)])));
    $o = Validator::order(sample_order(['customer' => ['firstName' => "Awa\x00\x07"]]));
    eq($o['customer']['firstName'], 'Awa');
});

echo "Validation des devis\n";
t('devis valide avec panier ; devis sans panier mais avec besoin hors catalogue', function () {
    eq(Validator::quote(sample_quote())['indicativeTotalFcfa'], 35000);
    $q = sample_quote(['lines' => [], 'indicativeTotalFcfa' => 0, 'offCatalogNeed' => 'Mangues Kent 2 tonnes']); $q['lines'] = [];
    eq(Validator::quote($q)['lines'], []);
});
t('devis vide, date invalide, motif de revue invalide, coût refusé', function () {
    $q = sample_quote(['need' => '']); $q['lines'] = []; $q['indicativeTotalFcfa'] = 0;
    throws(ValidationException::class, fn () => Validator::quote($q));
    throws(ValidationException::class, fn () => Validator::quote(sample_quote(['desiredDate' => '2027-02-30'])));
    throws(ValidationException::class, fn () => Validator::quote(sample_quote(['manualReview' => ['<script>']])));
    throws(ValidationException::class, fn () => Validator::quote(sample_quote(['marge' => 10])));
});

echo "Création idempotente\n";
t('création : commande « a_confirmer », devis « demande_recue », écriture, audit, notification', function () {
    $w = new MemoryWriter(); $a = new MemoryAudit(); $n = new MemoryNotifier(); $s = svc(null, $w, $a, $n);
    $r = $s->create(Kind::ORDER, KEY, sample_order(), 5);
    eq($r['status'], 'a_confirmer'); ok(!$r['replayed'] && $r['notified']);
    eq($w->records['order:' . $r['ref']]['status'], 'a_confirmer');
    $q = $s->create(Kind::QUOTE, 'bbbbbbbb-bbbb-cccc-dddd-000000000002', sample_quote(), 5);
    eq($q['status'], 'demande_recue'); ok($q['ref'][0] === 'D');
    eq(array_column($a->events, 'action'), ['created', 'created']);
    ok(!str_contains(json_encode($a->events), 'Awa') && !str_contains(json_encode($a->events), '770'), 'audit sans donnée personnelle');
});
t('rejeu : même clé et même contenu = même référence, une seule écriture, une seule notification', function () {
    $w = new MemoryWriter(); $n = new MemoryNotifier(); $s = svc(null, $w, null, $n);
    $a = $s->create(Kind::ORDER, KEY, sample_order(), 5); $b = $s->create(Kind::ORDER, KEY, sample_order(), 5);
    eq($b['ref'], $a['ref']); ok($b['replayed'] && !$b['notified']); eq(count($w->records), 1); eq($n->sent, 1);
});
t('rejeu insensible à l\'ordre des champs', function () {
    $s = svc(); $a = $s->create(Kind::ORDER, KEY, sample_order(), 5);
    $o = array_reverse(sample_order(), true); $o['customer'] = array_reverse($o['customer'], true);
    eq($s->create(Kind::ORDER, KEY, $o, 5)['ref'], $a['ref']);
});
t('même clé, contenu différent : conflit, rien d\'écrit', function () {
    $w = new MemoryWriter(); $s = svc(null, $w); $s->create(Kind::ORDER, KEY, sample_order(), 5);
    throws(IdempotencyConflict::class, fn () => $s->create(Kind::ORDER, KEY, sample_order(['notes' => 'autre']), 5));
    eq(count($w->records), 1);
});
t('une même clé n\'est pas partagée entre comptes ni entre types', function () {
    $w = new MemoryWriter(); $s = svc(null, $w);
    $a = $s->create(Kind::ORDER, KEY, sample_order(), 5); $b = $s->create(Kind::ORDER, KEY, sample_order(), 6);
    ok($a['ref'] !== $b['ref']); eq(count($w->records), 2);
});
t('clé invalide : refusée avant toute écriture', function () {
    $w = new MemoryWriter();
    foreach (['', 'court', str_repeat('a', 65), 'clé avec espaces et accents!!'] as $k) { throws(ValidationException::class, fn () => svc(null, $w)->create(Kind::ORDER, $k, sample_order(), 5)); }
    eq(count($w->records), 0);
});
t('échec d\'écriture : clé libérée, rien conservé, nouvel essai possible', function () {
    $i = new MemoryIdem(); $w = new MemoryWriter(); $w->fail = true; $s = svc($i, $w);
    throws(PersistenceFailed::class, fn () => $s->create(Kind::ORDER, KEY, sample_order(), 5));
    eq(count($i->rows), 0); eq(count($w->records), 0);
    $w->fail = false; ok(!$s->create(Kind::ORDER, KEY, sample_order(), 5)['replayed']);
});
t('requête simultanée pendant l\'écriture : « en cours », pas de doublon', function () {
    $i = new MemoryIdem(); $w = new MemoryWriter(); $s = svc($i, $w); $second = null;
    $w->during = function () use ($s, &$second) { try { $s->create(Kind::ORDER, KEY, sample_order(), 5); } catch (Throwable $e) { $second = $e; } };
    $s->create(Kind::ORDER, KEY, sample_order(), 5);
    ok($second instanceof RequestInProgress, 'la seconde requête doit attendre'); eq(count($w->records), 1);
});
t('réservation abandonnée : récupérée si l\'écriture avait eu lieu, libérée sinon', function () {
    $i = new MemoryIdem(); $w = new MemoryWriter(); $s = svc($i, $w);
    $hash = hash('sha256', '5|order|' . KEY); $rh = CreationService::requestHash(Validator::order(sample_order()));
    $i->rows[$hash] = ['ref' => 'C-261219-ABCDEF', 'request_hash' => $rh, 'state' => 'pending', 'at' => time() - 600]; $i->refs['C-261219-ABCDEF'] = true;
    $w->records['order:C-261219-ABCDEF'] = ['x' => 1];
    $r = $s->create(Kind::ORDER, KEY, sample_order(), 5); eq($r['ref'], 'C-261219-ABCDEF'); ok($r['replayed']); eq(count($w->records), 1);
    $i2 = new MemoryIdem(); $w2 = new MemoryWriter(); $s2 = svc($i2, $w2);
    $i2->rows[$hash] = ['ref' => 'C-261219-FFFFFF', 'request_hash' => $rh, 'state' => 'pending', 'at' => time() - 600]; $i2->refs['C-261219-FFFFFF'] = true;
    throws(RequestInProgress::class, fn () => $s2->create(Kind::ORDER, KEY, sample_order(), 5));
    ok(!$s2->create(Kind::ORDER, KEY, sample_order(), 5)['replayed'], 'après libération, la création aboutit');
});
t('collision de référence : nouvelle référence tirée', function () {
    $i = new MemoryIdem(); $i->refs['C-261219-AAAAAA'] = true; $seq = ['C-261219-AAAAAA', 'C-261219-BBBBBB'];
    $r = svc($i, null, null, null, function () use (&$seq) { return array_shift($seq); })->create(Kind::ORDER, KEY, sample_order(), 5);
    eq($r['ref'], 'C-261219-BBBBBB');
});
t('échec de notification : la création réussit', function () {
    $n = new MemoryNotifier(); $n->throw = true; $r = svc(null, null, null, $n)->create(Kind::ORDER, KEY, sample_order(), 5);
    ok(!$r['notified'] && $r['ref'] !== '');
});
t('rejet de validation journalisé sans donnée personnelle', function () {
    $a = new MemoryAudit(); throws(ValidationException::class, fn () => svc(null, null, $a)->create(Kind::ORDER, KEY, sample_order(['termsAccepted' => false]), 5));
    eq($a->events[0]['action'], 'create_rejected');
});

echo "Concurrence réelle (8 processus PHP, même clé)\n";
t('8 requêtes parallèles : 1 création, 7 rejeux ou « en cours », 1 seule écriture', function () {
    $dir = sys_get_temp_dir() . '/massassi-conc-' . bin2hex(random_bytes(4)); mkdir($dir);
    $procs = [];
    for ($n = 0; $n < 8; $n++) {
        $procs[] = proc_open([PHP_BINARY, __DIR__ . '/worker.php', $dir, KEY], [1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes);
        $procs[$n] = [$procs[$n], $pipes];
    }
    $results = [];
    foreach ($procs as [$p, $pipes]) { $results[] = json_decode(stream_get_contents($pipes[1]), true); proc_close($p); }
    $created = array_filter($results, fn ($r) => ($r['ok'] ?? false) && !$r['replayed']);
    $refs = array_unique(array_column(array_filter($results, fn ($r) => $r['ok'] ?? false), 'ref'));
    $files = glob("$dir/order-*.json");
    array_map('unlink', glob("$dir/*")); rmdir($dir);
    eq(count($created), 1, 'créations'); eq(count($files), 1, 'écritures'); eq(count($refs), 1, 'références distinctes');
    foreach ($results as $r) { ok(($r['ok'] ?? false) || $r['error'] === 'request_in_progress', 'erreur inattendue : ' . json_encode($r)); }
});

echo "Capacités (refus par défaut)\n";
t('le compte technique ne peut que créer et relire par référence', function () {
    foreach ([Capabilities::CREATE_ORDER, Capabilities::CREATE_QUOTE, Capabilities::READ_RECORD, 'read'] as $c) { ok(Capabilities::allows(Capabilities::ROLE_API, $c), $c); }
    foreach ([Capabilities::MANAGE_QUOTES, Capabilities::VIEW_AUDIT, 'manage_options', 'edit_posts', 'list_users', 'manage_woocommerce', 'edit_shop_orders', 'delete_posts', 'edit_users', 'install_plugins', 'unfiltered_html'] as $c) {
        ok(!Capabilities::allows(Capabilities::ROLE_API, $c), "ne doit pas avoir $c");
    }
    foreach (Capabilities::QUOTE_CPT_CAPS as $c) { ok(!Capabilities::allows(Capabilities::ROLE_API, $c), $c); }
});
t('rôles inconnus et visiteurs : aucun droit', function () {
    foreach (['subscriber', 'customer', 'shop_manager', 'editor', '', 'anonymous'] as $r) { foreach (Capabilities::all() as $c) { ok(!Capabilities::allows($r, $c), "$r/$c"); } }
});
t('l\'administrateur gère devis et journal', function () {
    foreach ([Capabilities::MANAGE_QUOTES, Capabilities::VIEW_AUDIT, 'edit_massassi_quotes'] as $c) { ok(Capabilities::allows('administrator', $c), $c); }
});

echo "Non-fuite\n";
t('vue publique : liste blanche, aucun contact, note, motif de revue, coût ou marge', function () {
    $payload = Validator::order(sample_order(['notes' => 'SECRET-NOTE'])) + ['status' => 'a_confirmer'];
    $v = Redactor::publicView(Kind::ORDER, 'C-261219-ABCDEF', 'a_confirmer', '2026-12-19T10:00:00Z', $payload);
    $json = json_encode($v, JSON_UNESCAPED_UNICODE);
    foreach (['SECRET-NOTE', 'Awa', 'Resto', '77 000', 'example.test', 'S-1', 'cost', 'margin', 'marge', 'coût', 'manualReview'] as $needle) { ok(!str_contains($json, $needle), "fuite : $needle"); }
    eq(array_keys($v), ['ref', 'kind', 'status', 'createdAt', 'lines', 'totalFcfa', 'priceStatus']);
    eq($v['priceStatus'], 'a_verifier');
});
t('le code du plugin ne définit aucune règle commerciale ni colonne de coût', function () {
    $src = ''; foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator(__DIR__ . '/../src')) as $f) { if ($f->isFile() && $f->getExtension() === 'php') { foreach (token_get_all(file_get_contents($f->getPathname())) as $tk) { if (is_array($tk) && in_array($tk[0], [T_COMMENT, T_DOC_COMMENT], true)) { continue; } $src .= is_array($tk) ? $tk[1] : $tk; } } }
    foreach (['minimum_order', 'tier_price', 'discount_rate', 'cost_price', 'margin_rate'] /* « palier » retiré en 0.2.0 : les paliers sont désormais administrables ; les valeurs, elles, ne sont jamais codées (voir tests ProductSpec) */ as $needle) { ok(!str_contains($src, $needle), $needle); }
});

echo "Contrôles statiques de la couche WordPress\n";
t('syntaxe PHP de tous les fichiers', function () {
    $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator(__DIR__ . '/..'));
    $n = 0;
    foreach ($it as $f) { if ($f->isFile() && $f->getExtension() === 'php') { $out = []; exec(escapeshellarg(PHP_BINARY) . ' -l ' . escapeshellarg($f->getPathname()) . ' 2>&1', $out, $rc); ok($rc === 0, $f->getFilename() . ' : ' . implode(' ', $out)); $n++; } }
    ok($n >= 15, "fichiers contrôlés : $n");
});
t('REST : chaque route déclare un permission_callback par capacité, aucune route publique', function () {
    $src = file_get_contents(__DIR__ . '/../src/Wp/RestController.php');
    $routes = substr_count($src, 'register_rest_route(');
    $perms = substr_count($src, "'permission_callback' => fn () => current_user_can(");
    eq($routes, 5, 'appels register_rest_route (health, catalogue x2, création et lecture dans la boucle)'); eq($perms, 5, 'un permission_callback par appel');
    ok(!str_contains($src, '__return_true') && !str_contains($src, "'permission_callback' => null"), 'aucune route ouverte');
    foreach ([Capabilities::CREATE_ORDER, Capabilities::CREATE_QUOTE, Capabilities::READ_RECORD] as $c) { ok(str_contains($src, 'Capabilities::' . strtoupper(array_search($c, (new ReflectionClass(Capabilities::class))->getConstants(), true))), $c); }
});
t('aucune lecture directe des superglobales ni exécution dynamique', function () {
    foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator(__DIR__ . '/../src')) as $f) {
        if (!$f->isFile() || $f->getExtension() !== 'php') { continue; }
        if ($f->getFilename() === 'AdminInput.php') { continue; } // seul point d'entrée autorisé des formulaires d'administration (nonce + capacité vérifiés par les appelants)
        $code = file_get_contents($f->getPathname());
        foreach (['$_GET', '$_POST', '$_REQUEST', '$_COOKIE', '$_SERVER', 'eval(', 'unserialize(', 'shell_exec', 'exec(', 'file_get_contents(\'http', 'curl_'] as $bad) { ok(!str_contains($code, $bad), $f->getFilename() . " : $bad"); }
    }
});
t('requêtes SQL : uniquement préparées avec $wpdb->prepare', function () {
    foreach (['WpdbIdempotencyRepository', 'WpdbAuditLog'] as $c) {
        $code = file_get_contents(__DIR__ . "/../src/Wp/$c.php");
        preg_match_all('/\$wpdb->(query|get_row|get_var|get_results)\(/', $code, $q);
        foreach ($q[0] as $_) {}
        ok(substr_count($code, '$wpdb->prepare(') >= count($q[0]), "$c : requête non préparée");
    }
});

echo "Présentation des devis (v0.1.1)\n";
t('libellés français et statuts du cycle de vie', function () {
    eq(Massassi\B2B\Domain\QuoteView::statusLabel('demande_recue'), 'Demande reçue');
    eq(Massassi\B2B\Domain\QuoteView::statusLabel('converti'), 'Converti en commande');
    eq(Massassi\B2B\Domain\QuoteView::fulfilmentLabel('transport'), 'Livraison');
    eq(Massassi\B2B\Domain\QuoteView::fulfilmentLabel(''), 'Non précisé');
    eq(Massassi\B2B\Domain\QuoteView::reviewLabel('minimum_non_atteint'), 'Minimum non atteint');
    ok(count(Massassi\B2B\Domain\QuoteView::STATUSES) === 8);
    foreach (Massassi\B2B\Domain\QuoteView::STATUSES as $label) { ok(!preg_match('/[a-z]+_[a-z]+/', $label), "libellé technique : $label"); }
});
t('montants et dates : espaces insécables, format JJ/MM/AAAA, valeur invalide -> tiret', function () {
    eq(Massassi\B2B\Domain\QuoteView::money(1234567), "1\u{00A0}234\u{00A0}567\u{00A0}FCFA");
    eq(Massassi\B2B\Domain\QuoteView::money(0), "0\u{00A0}FCFA");
    eq(Massassi\B2B\Domain\QuoteView::date('2027-01-15'), '15/01/2027');
    eq(Massassi\B2B\Domain\QuoteView::date(''), '—'); eq(Massassi\B2B\Domain\QuoteView::date('15/01/2027'), '—');
});
t('vue à plat : charge utile partielle ou corrompue sans erreur', function () {
    $s = Massassi\B2B\Domain\QuoteView::summary([]);
    eq($s['name'], ''); eq($s['total'], 0); eq($s['lines'], []); eq($s['manualReview'], []);
    $s = Massassi\B2B\Domain\QuoteView::summary(['customer' => 'x', 'lines' => 'y', 'manualReview' => 'z']);
    eq($s['lines'], []); eq($s['manualReview'], []);
});
t('index de recherche : référence, nom, téléphone, produit ; minuscules ; pas d\'e-mail vide', function () {
    $p = Validator::quote(sample_quote(['customer' => ['company' => 'Résto Dakar']]));
    $m = Massassi\B2B\Domain\QuoteView::indexMeta('D-261219-ABC123', $p);
    ok(str_contains($m['_massassi_search'], 'd-261219-abc123') && str_contains($m['_massassi_search'], 'moussa test') && str_contains($m['_massassi_search'], 'tomate') && str_contains($m['_massassi_search'], 'résto dakar'));
    eq($m['_massassi_q_total'], 35000); eq($m['_massassi_q_desired'], '2027-01-15'); eq($m['_massassi_q_mode'], 'transport');
    ok($m['_massassi_search'] === mb_strtolower($m['_massassi_search']));
});
t('interface d\'administration : échappement systématique, aucune écriture, aucune route REST ajoutée', function () {
    foreach (['QuoteAdmin', 'OrderAdmin'] as $c) {
        $code = file_get_contents(__DIR__ . "/../src/Wp/$c.php");
        foreach (['update_post_meta', 'delete_post_meta', 'wp_insert_post', 'wp_update_post', 'register_rest_route', '$wpdb->query(', '->save()'] as $bad) { ok(!str_contains($code, $bad), "$c : $bad"); }
        ok(substr_count($code, 'esc_html(') >= 3, "$c : échappement");
    }
    $q = file_get_contents(__DIR__ . '/../src/Wp/QuoteAdmin.php');
    ok(!str_contains($q, "'private'") || str_contains($q, "unset(\$states['private'])"), 'la confidentialité n\'est pas modifiée');
    ok(!str_contains($q, "post_status' => 'publish'") && !str_contains($q, "'public' =>"), 'le devis reste privé');
});

t('type devis : supports=false (un tableau vide ferait réapparaître titre et éditeur)', function () {
    $c = file_get_contents(__DIR__ . '/../src/Wp/QuotePostType.php');
    ok(str_contains($c, "'supports' => false,"), 'supports doit valoir false');
});

echo "Événements et contrat avec le front (v0.1.2)\n";
t('profils du site Next.js acceptés (hotel, grossiste) pour commandes et devis ; profil inconnu refusé', function () {
    foreach (['hotel', 'grossiste', 'restaurant', 'autre'] as $p) {
        $o = Validator::order(sample_order(['customer' => ['profile' => $p]])); eq($o['customer']['profile'], $p);
        $q = Validator::quote(sample_quote(['customer' => ['profile' => $p]])); eq($q['customer']['profile'], $p);
    }
    throws(ValidationException::class, fn () => Validator::order(sample_order(['customer' => ['profile' => 'inconnu']])));
});
t('besoin du formulaire : libellé français, texte libre conservé', function () {
    eq(Massassi\B2B\Domain\QuoteView::needLabel('regulier'), 'Approvisionnement régulier');
    eq(Massassi\B2B\Domain\QuoteView::needLabel('Texte libre'), 'Texte libre');
    eq(Massassi\B2B\Domain\QuoteView::profileLabel('hotel'), 'Hôtel');
});
t('événement de création : type, clé de déduplication déterministe, aucune donnée personnelle', function () {
    $e = Massassi\B2B\Domain\Events::forCreated(Kind::QUOTE, 'D-261219-ABC123', '2026-12-19T10:00:00+00:00');
    eq($e['type'], 'quote.requested'); eq($e['id'], 'quote.requested:D-261219-ABC123');
    eq(array_keys($e), ['id', 'type', 'kind', 'ref', 'occurredAt'], 'champs');
    eq(Massassi\B2B\Domain\Events::forCreated(Kind::ORDER, 'C-261219-ABC123')['type'], 'order.received');
    throws(InvalidArgumentException::class, fn () => Massassi\B2B\Domain\Events::forCreated('autre', 'X'));
});
t('publication d\'événement : isolée (un abonné qui échoue ne casse pas la création)', function () {
    $c = file_get_contents(__DIR__ . '/../src/Wp/EventPublisher.php');
    ok(substr_count($c, 'catch (\\Throwable') >= 2, 'deux protections : notification et abonnés');
    ok(str_contains($c, 'do_action(Events::HOOK'), 'action WordPress publiée');
    ok(str_contains(file_get_contents(__DIR__ . '/../src/Wp/RestController.php'), 'new EventPublisher(new EmailNotifier())'), 'branché sur la création');
});

require __DIR__ . '/catalogue.php';
require __DIR__ . '/commandes_catalogue.php';
require __DIR__ . '/w53.php';

echo "\nRésultat : $pass réussis, $fail échecs\n";
exit($fail === 0 ? 0 : 1);
