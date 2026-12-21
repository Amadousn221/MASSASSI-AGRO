<?php
// usage: wp eval-file impjm.php dry|run   — import idempotent du catalogue (clé : _massassi_source_ref)
use Massassi\B2B\Domain\ProductSpec;
use Massassi\B2B\Wp\ProductStore;
$mode = $args[0] ?? 'dry';
$base = dirname(ABSPATH) . '/backups-massassi/avant-import-jonguemart';
$rows = json_decode(file_get_contents($base . '/jm.json'), true);
$BATCH = 'JM-20261221';
$norm = function ($s) { $s = html_entity_decode((string)$s, ENT_QUOTES, 'UTF-8'); return trim(preg_replace('/[^a-z0-9]+/', ' ', remove_accents(mb_strtolower($s)))); };
global $wpdb;
// codes existants et références déjà importées
$codes = $wpdb->get_results("SELECT post_id, meta_value FROM {$wpdb->postmeta} WHERE meta_key='_massassi_code'", ARRAY_A);
$max = 0; foreach ($codes as $c) { if (preg_match('/^MA-C-(\d{3})$/', $c['meta_value'], $m)) $max = max($max, (int)$m[1]); }
$byRef = []; foreach ($wpdb->get_results("SELECT post_id, meta_value FROM {$wpdb->postmeta} WHERE meta_key='_massassi_source_ref'", ARRAY_A) as $r) $byRef[$r['meta_value']] = (int)$r['post_id'];
$titles = []; foreach (get_posts(['post_type' => 'product', 'post_status' => 'any', 'numberposts' => -1, 'fields' => 'ids', 'meta_key' => '_massassi_code']) as $id) { if (!in_array($id, $byRef, true)) $titles[$norm(get_the_title($id))][] = $id; }
$mapCat = ['Épices' => 34]; // réutilise « Épices et poudres »
$catId = function (string $name) use ($mapCat, $mode) {
  if (isset($mapCat[$name])) return $mapCat[$name];
  $t = get_term_by('name', $name, 'product_cat'); if ($t && (int)$t->parent === 0) return (int)$t->term_id;
  if ($mode !== 'run') return -1;
  $r = wp_insert_term($name, 'product_cat', ['slug' => sanitize_title($name)]); return is_wp_error($r) ? 0 : (int)$r['term_id'];
};
$st = ['created' => 0, 'updated' => 0, 'same' => 0, 'err' => 0]; $matched = []; $usedExisting = [];
foreach ($rows as $r) {
  $fields = ['commercial_status' => 'prix_sur_demande', 'sale_price_fcfa' => (string)$r['price'], 'survey_date' => $r['date'], 'survey_source' => mb_substr('Jongué Mart · ' . $r['url'], 0, 200),
    'to_verify' => 'Prix provisoire issu du catalogue Jongué Mart (relevé du ' . $r['date'] . ') : à valider avant toute vente.'];
  if ($r['unit'] === 'kg') { $fields += ['pack_unit' => 'kg', 'pack_qty' => '1', 'pack_content_unit' => 'kg']; }
  elseif ($r['unit'] === 'botte') { $fields += ['pack_unit' => 'botte', 'pack_qty' => '1']; }
  $id = $byRef[$r['ref']] ?? 0; $kind = 'update';
  if (!$id) { $k = $norm($r['orig']); if (!empty($titles[$k])) { $cand = array_values(array_diff($titles[$k], $usedExisting)); if ($cand) { $id = $cand[0]; $usedExisting[] = $id; $matched[] = $r['orig'] . ' → #' . $id; } } }
  if (!$id) $kind = 'create';
  if ($mode !== 'run') { $st[$kind === 'create' ? 'created' : 'updated']++; continue; }
  $cid = $catId($r['cat']);
  if ($kind === 'create') {
    $code = sprintf('MA-C-%03d', ++$max);
    $p = new WC_Product_Simple(); $p->set_name($r['name']); $p->set_status('publish'); $p->set_catalog_visibility('hidden'); $p->set_manage_stock(false);
    if ($cid > 0) $p->set_category_ids([$cid]);
    try { $p->set_sku($code); $id = $p->save(); } catch (\Throwable $e) { $st['err']++; echo "ERR {$r['ref']} " . $e->getMessage() . "\n"; $max--; continue; }
    update_post_meta($id, ProductStore::CODE, $code);
  } else {
    $cur = ProductStore::read($id);
    foreach (['sale_price_fcfa', 'pack_unit', 'pack_qty', 'pack_content_unit', 'to_verify'] as $k) { if (($cur[$k] ?? '') !== '') unset($fields[$k]); }
    if (($cur['sale_price_fcfa'] ?? '') !== '') unset($fields['commercial_status']); // fiche déjà renseignée : statut conservé
  }
  $res = ProductSpec::apply($id && $kind === 'update' ? ProductStore::read($id) : [], $fields);
  if ($res['errors']) { $st['err']++; echo "ERR {$r['ref']} " . json_encode($res['errors']) . "\n"; continue; }
  ProductStore::write($id, array_intersect_key($res['values'], $fields));
  update_post_meta($id, '_massassi_import_batch', $BATCH); update_post_meta($id, '_massassi_source_ref', $r['ref']);
  update_post_meta($id, '_massassi_source_url', $r['url']); update_post_meta($id, '_massassi_source_image', $r['img']); update_post_meta($id, '_massassi_source_category', $r['cat']);
  $st[$kind === 'create' ? 'created' : 'updated']++;
}
echo json_encode($st), "\n"; echo 'rapprochés: ', count($matched), "\n", implode("\n", $matched), "\n";
