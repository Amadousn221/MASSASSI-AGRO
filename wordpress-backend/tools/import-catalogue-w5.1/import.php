<?php
/**
 * MASSASSI-AGRO — Import du catalogue W5.1 (brouillons, sans prix).
 *
 * Usage (WP-CLI, depuis la racine WordPress) :
 *   wp eval-file import.php <mode> <manifest.json> <dossier_sortie> [<fichier_sha256_sauvegarde>]
 * Modes :
 *   dry       simulation à blanc : AUCUNE écriture, rapport seulement
 *   apply     import en brouillon (exige le fichier de contrôle de la sauvegarde, 4e argument)
 *   verify    contrôles après import (lecture seule)
 *   rollback-dry / rollback   retour arrière limité aux éléments portant le repère du lot
 *
 * Garanties : aucune publication, aucun prix, aucune modification ni suppression d'un produit hors lot,
 * aucune synchronisation avec une source externe. Arrêt immédiat à la première anomalie en mode apply.
 */
if (!defined('ABSPATH')) { exit; }

$mode = $args[0] ?? '';
$manifestPath = $args[1] ?? '';
$outDir = rtrim($args[2] ?? '', '/');
$backupSha = $args[3] ?? '';
// Repère du lot : W5.1 par défaut ; un autre lot (ex. W5.2-20261220) se passe par la variable d'environnement MASSASSI_BATCH.
$BATCH = getenv('MASSASSI_BATCH') ?: 'W5.1-20261220';
if (!preg_match('/^W5\.\d-\d{8}$/', $BATCH)) { WP_CLI::error('Repère de lot invalide.'); }
$ALLOWED_STATUS = array('commande_directe', 'prix_sur_demande', 'indisponible');

function mx_fail($msg) { WP_CLI::error($msg); }
function mx_norm($s) { return preg_replace('/[^a-z0-9]+/', '', strtolower(remove_accents((string) $s))); }
function mx_out($dir, $name, $data) {
    if ($dir === '' || !is_dir($dir)) { return; }
    file_put_contents($dir . '/' . $name, is_string($data) ? $data : wp_json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n");
    @chmod($dir . '/' . $name, 0600);
}
function mx_batch_products($batch) {
    return get_posts(array('post_type' => 'product', 'post_status' => 'any', 'numberposts' => -1, 'fields' => 'ids',
        'meta_key' => '_massassi_import_batch', 'meta_value' => $batch));
}
function mx_all_products() {
    return get_posts(array('post_type' => 'product', 'post_status' => 'any', 'numberposts' => -1, 'fields' => 'ids'));
}

if (!in_array($mode, array('dry', 'apply', 'verify', 'rollback-dry', 'rollback'), true)) { mx_fail('Mode inconnu.'); }
if (!function_exists('wc_get_product')) { mx_fail('WooCommerce inactif.'); }

/* ---------- Retour arrière ---------- */
if ($mode === 'rollback-dry' || $mode === 'rollback') {
    $ids = mx_batch_products($BATCH);
    $blocked = array(); $todo = array();
    foreach ($ids as $id) {
        $st = get_post_status($id);
        if ($st === 'publish' || $st === 'private' || $st === 'pending') { $blocked[] = $id; } else { $todo[] = $id; }
    }
    WP_CLI::log('Produits du lot : ' . count($ids) . ' ; à supprimer : ' . count($todo) . ' ; bloqués (publiés/modifiés) : ' . count($blocked));
    if ($blocked) { mx_fail('Retour arrière refusé : des produits du lot ne sont plus en brouillon. Validation du PO requise.'); }
    $terms = get_terms(array('taxonomy' => 'product_cat', 'hide_empty' => false, 'meta_key' => '_massassi_import_batch', 'meta_value' => $BATCH, 'fields' => 'ids'));
    if ($mode === 'rollback') {
        foreach ($todo as $id) { wp_delete_post($id, true); }
        // Les termes sont supprimés enfants d'abord, seulement s'ils sont vides et créés par le lot.
        $terms = is_wp_error($terms) ? array() : $terms;
        usort($terms, function ($a, $b) { return count(get_ancestors($b, 'product_cat')) - count(get_ancestors($a, 'product_cat')); });
        $removed = 0;
        foreach ($terms as $t) { $term = get_term($t, 'product_cat'); if ($term && (int) $term->count === 0 && !get_term_children($t, 'product_cat')) { wp_delete_term($t, 'product_cat'); $removed++; } }
        WP_CLI::success('Retour arrière : ' . count($todo) . ' produits et ' . $removed . ' catégories supprimés.');
    } else {
        WP_CLI::success('Simulation du retour arrière : ' . count($todo) . ' produits et ' . (is_wp_error($terms) ? 0 : count($terms)) . ' catégories seraient supprimés.');
    }
    return;
}

/* ---------- Manifeste ---------- */
if (!is_readable($manifestPath)) { mx_fail('Manifeste illisible.'); }
$m = json_decode(file_get_contents($manifestPath), true);
if (!is_array($m) || empty($m['fiches']) || !is_array($m['fiches'])) { mx_fail('Manifeste invalide.'); }
$errors = array(); $codes = array(); $names = array();
foreach ($m['fiches'] as $i => $f) {
    $c = $f['code'] ?? '';
    if (!preg_match('/^MA-C-\d{3}$/', $c)) { $errors[] = "fiche $i : code invalide"; }
    if (isset($codes[$c])) { $errors[] = "code en double $c"; }
    $codes[$c] = 1;
    $n = mx_norm($f['nom'] ?? '');
    if ($n === '') { $errors[] = "$c : nom vide"; }
    if (isset($names[$n])) { $errors[] = "nom en double " . ($f['nom'] ?? ''); }
    $names[$n] = 1;
    if (($f['statut_commercial'] ?? '') !== 'prix_sur_demande' || !in_array($f['statut_commercial'], $ALLOWED_STATUS, true)) { $errors[] = "$c : statut commercial initial doit être prix_sur_demande"; }
    foreach (array('prix', 'price', 'prix_achat', 'prix_vente', 'fournisseur', 'regular_price') as $forbidden) { if (array_key_exists($forbidden, $f)) { $errors[] = "$c : champ interdit $forbidden"; } }
    if (empty($f['famille']) || empty($f['sous_categorie'])) { $errors[] = "$c : catégorie manquante"; }
}
if ($errors) { foreach ($errors as $e) { WP_CLI::warning($e); } mx_fail('Manifeste refusé (' . count($errors) . ' erreur(s)).'); }

/* ---------- Vérification (lecture seule) ---------- */
if ($mode === 'verify') {
    $ids = mx_batch_products($BATCH);
    $res = array('lot' => $BATCH, 'attendus' => count($m['fiches']), 'trouves' => count($ids), 'publies' => 0, 'non_brouillon' => array(), 'avec_prix' => array(), 'codes_en_double' => 0, 'manquants' => array(), 'hors_lot' => 0, 'hors_lot_modifies' => 0, 'statut_commercial_invalide' => array(), 'sans_categorie' => array(), 'achetables' => array());
    $seen = array();
    foreach ($ids as $id) {
        $p = wc_get_product($id); $code = get_post_meta($id, '_massassi_code', true);
        if (isset($seen[$code])) { $res['codes_en_double']++; } $seen[$code] = 1;
        if (get_post_status($id) === 'publish') { $res['publies']++; }
        if (get_post_status($id) !== 'draft') { $res['non_brouillon'][] = $code; }
        if ($p->get_price() !== '' || $p->get_regular_price() !== '' || $p->get_sale_price() !== '') { $res['avec_prix'][] = $code; }
        if ($p->is_purchasable()) { $res['achetables'][] = $code; }
        if (!in_array(get_post_meta($id, '_massassi_commercial_status', true), $ALLOWED_STATUS, true)) { $res['statut_commercial_invalide'][] = $code; }
        $cats = wp_get_post_terms($id, 'product_cat', array('fields' => 'ids'));
        if (!$cats || is_wp_error($cats)) { $res['sans_categorie'][] = $code; }
    }
    foreach ($m['fiches'] as $f) { if (!isset($seen[$f['code']])) { $res['manquants'][] = $f['code']; } }
    $res['hors_lot'] = count(mx_all_products()) - count($ids);
    $snap = $outDir !== '' && is_readable($outDir . '/snapshot-avant.json') ? json_decode(file_get_contents($outDir . '/snapshot-avant.json'), true) : null;
    if (is_array($snap)) {
        foreach ($snap as $id => $mod) { if (get_post_field('post_modified_gmt', $id) !== $mod) { $res['hors_lot_modifies']++; } }
    }
    $ok = $res['attendus'] === $res['trouves'] && !$res['publies'] && !$res['non_brouillon'] && !$res['avec_prix'] && !$res['achetables'] && !$res['codes_en_double'] && !$res['manquants'] && !$res['statut_commercial_invalide'] && !$res['sans_categorie'] && !$res['hors_lot_modifies'];
    $res['resultat'] = $ok ? 'OK' : 'ANOMALIE';
    mx_out($outDir, 'verification.json', $res);
    WP_CLI::log(wp_json_encode($res, JSON_UNESCAPED_UNICODE));
    if (!$ok) { mx_fail('Contrôles en échec.'); }
    WP_CLI::success('Contrôles OK.');
    return;
}

/* ---------- Simulation / import ---------- */
$existing = array();   // titres normalisés des produits existants hors lot
foreach (mx_all_products() as $id) {
    if (get_post_meta($id, '_massassi_import_batch', true) === $BATCH) { continue; }
    $existing[mx_norm(get_the_title($id))] = $id;
}
$report = array('mode' => $mode, 'lot' => $BATCH, 'a_creer' => array(), 'deja_importes' => array(), 'conflits' => array(), 'categories_a_creer' => array(), 'rapproches' => array(), 'a_verifier' => array(), 'creees' => array(), 'erreurs' => array());
$termPlan = array();
foreach ($m['fiches'] as $f) {
    $code = $f['code'];
    $dupe = get_posts(array('post_type' => 'product', 'post_status' => 'any', 'numberposts' => 1, 'fields' => 'ids', 'meta_key' => '_massassi_code', 'meta_value' => $code));
    if ($dupe) { $report['deja_importes'][] = $code; continue; }
    $n = mx_norm($f['nom']);
    if (isset($existing[$n])) { $report['conflits'][] = $code . ' ~ produit #' . $existing[$n]; continue; }
    $report['a_creer'][] = $code;
    if (!empty($f['ids_legacy'])) { $report['rapproches'][] = $code . ' → ' . implode('+', $f['ids_legacy']); }
    if (!empty($f['a_verifier'])) { $report['a_verifier'][] = $code . ' ' . $f['nom']; }
    $termPlan[$f['famille']][$f['sous_categorie']] = 1;
}
foreach ($termPlan as $fam => $subs) {
    $t = term_exists($fam, 'product_cat', 0);
    if (!$t) { $report['categories_a_creer'][] = $fam; }
    foreach (array_keys($subs) as $sub) {
        $parent = $t ? (int) (is_array($t) ? $t['term_id'] : $t) : 0;
        if (!$t || !term_exists($sub, 'product_cat', $parent)) { $report['categories_a_creer'][] = $fam . ' > ' . $sub; }
    }
}
if ($report['conflits']) { mx_out($outDir, 'rapport-' . $mode . '.json', $report); WP_CLI::log(wp_json_encode($report, JSON_UNESCAPED_UNICODE)); mx_fail('Conflits de doublon : import impossible.'); }

if ($mode === 'dry') {
    $report['resume'] = array('fiches' => count($m['fiches']), 'a_creer' => count($report['a_creer']), 'deja_importes' => count($report['deja_importes']), 'conflits' => 0, 'produits_existants_hors_lot' => count($existing), 'categories_a_creer' => count($report['categories_a_creer']), 'rapproches' => count($report['rapproches']), 'a_verifier' => count($report['a_verifier']));
    mx_out($outDir, 'rapport-dry.json', $report);
    WP_CLI::log(wp_json_encode($report['resume'], JSON_UNESCAPED_UNICODE));
    WP_CLI::success('Simulation terminée : aucune écriture effectuée.');
    return;
}

/* apply */
if ($backupSha === '' || !is_readable($backupSha) || filesize($backupSha) < 50) { mx_fail('Import refusé : fichier de contrôle de la sauvegarde absent.'); }
// Instantané des produits hors lot, pour prouver qu'ils ne changent pas.
$snap = array();
foreach (mx_all_products() as $id) { if (get_post_meta($id, '_massassi_import_batch', true) !== $BATCH) { $snap[$id] = get_post_field('post_modified_gmt', $id); } }
mx_out($outDir, 'snapshot-avant.json', $snap);

$termIds = array();
$getTerm = function ($name, $parent) use ($BATCH, &$termIds) {
    $key = $parent . '|' . $name;
    if (isset($termIds[$key])) { return $termIds[$key]; }
    $t = term_exists($name, 'product_cat', $parent);
    if ($t) { $id = (int) (is_array($t) ? $t['term_id'] : $t); }
    else {
        $r = wp_insert_term($name, 'product_cat', array('parent' => $parent));
        if (is_wp_error($r)) { mx_fail('Catégorie ' . $name . ' : ' . $r->get_error_message()); }
        $id = (int) $r['term_id'];
        update_term_meta($id, '_massassi_import_batch', $BATCH);
    }
    return $termIds[$key] = $id;
};

foreach ($m['fiches'] as $f) {
    $code = $f['code'];
    if (in_array($code, $report['deja_importes'], true)) { continue; }
    $p = new WC_Product_Simple();
    $p->set_name($f['nom']);
    $p->set_status('draft');
    $p->set_catalog_visibility('hidden');
    $p->set_manage_stock(false);
    $p->set_description('');
    $p->set_short_description('');
    $fam = $getTerm($f['famille'], 0);
    $sub = $getTerm($f['sous_categorie'], $fam);
    $p->set_category_ids(array($sub));
    $p->update_meta_data('_massassi_code', $code);
    $p->update_meta_data('_massassi_import_batch', $BATCH);
    $p->update_meta_data('_massassi_commercial_status', 'prix_sur_demande');
    $p->update_meta_data('_massassi_family', $f['famille']);
    $p->update_meta_data('_massassi_subcategory', $f['sous_categorie']);
    $p->update_meta_data('_massassi_legacy_ids', implode(',', $f['ids_legacy'] ?? array()));
    $p->update_meta_data('_massassi_source_ids', implode(',', $f['ids_source'] ?? array()));
    $p->update_meta_data('_massassi_source_names', wp_json_encode($f['noms_source'] ?? array(), JSON_UNESCAPED_UNICODE));
    $p->update_meta_data('_massassi_to_verify', $f['a_verifier'] ?? '');
    $id = $p->save();
    $chk = wc_get_product($id);
    if (!$id || get_post_status($id) !== 'draft' || $chk->get_price() !== '' || $chk->get_regular_price() !== '' || $chk->is_purchasable()) {
        $report['erreurs'][] = $code . ' : contrôle post-création en échec';
        mx_out($outDir, 'rapport-apply.json', $report);
        mx_fail('Anomalie sur ' . $code . ' : import arrêté. Validation du PO requise.');
    }
    $report['creees'][] = $code;
}
$report['resume'] = array('creees' => count($report['creees']), 'deja_importes' => count($report['deja_importes']), 'erreurs' => count($report['erreurs']));
mx_out($outDir, 'rapport-apply.json', $report);
WP_CLI::log(wp_json_encode($report['resume'], JSON_UNESCAPED_UNICODE));
WP_CLI::success('Import terminé en brouillon : ' . count($report['creees']) . ' produits.');
