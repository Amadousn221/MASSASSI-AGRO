<?php
// usage: wp eval-file imgjm.php  — importe les images source dans la médiathèque (idempotent : ignore les fiches qui ont déjà une image)
$base = dirname(ABSPATH) . '/backups-massassi/avant-import-jonguemart';
$rows = json_decode(file_get_contents($base . '/jm.json'), true);
require_once ABSPATH . 'wp-admin/includes/file.php'; require_once ABSPATH . 'wp-admin/includes/media.php'; require_once ABSPATH . 'wp-admin/includes/image.php';
global $wpdb; $byRef = [];
foreach ($wpdb->get_results("SELECT post_id, meta_value FROM {$wpdb->postmeta} WHERE meta_key='_massassi_source_ref'", ARRAY_A) as $r) $byRef[$r['meta_value']] = (int)$r['post_id'];
$ok = 0; $skip = 0; $fail = 0; $t0 = time();
foreach ($rows as $r) {
  if (empty($r['img'])) { continue; }
  $id = $byRef[$r['ref']] ?? 0;
  if (!$id) { $fail++; echo "KO {$r['ref']} produit absent\n"; continue; }
  if (has_post_thumbnail($id)) { $skip++; continue; }
  $clean = preg_replace('/\?.*$/', '', $r['img']);
  $tmp = null;
  foreach ([str_replace('-400.webp', '-800.webp', $clean), $clean] as $u) {
    if (strpos($u, 'https://www.jonguemart.com/assets/img/produits/') !== 0) continue;
    $t = download_url($u, 30); if (!is_wp_error($t)) { $tmp = $t; break; }
  }
  if (!$tmp) { $fail++; echo "KO {$r['ref']} téléchargement\n"; continue; }
  $att = media_handle_sideload(['name' => sanitize_file_name($r['ref']) . '.webp', 'tmp_name' => $tmp], $id, null, ['post_title' => $r['name']]);
  if (is_wp_error($att)) { @unlink($tmp); $fail++; echo "KO {$r['ref']} " . $att->get_error_message() . "\n"; continue; }
  update_post_meta($att, '_wp_attachment_image_alt', $r['name']);
  update_post_meta($att, '_massassi_image_source', 'Jongué Mart (autorisation du responsable, 21/12/2026)');
  set_post_thumbnail($id, $att); $ok++;
  if ($ok % 25 === 0) echo "… $ok\n";
}
echo "TOTAL importées=$ok ignorées=$skip échecs=$fail durée=" . (time() - $t0) . "s\n";
