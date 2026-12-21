<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

use Massassi\B2B\Domain\Capabilities;
use Massassi\B2B\Domain\ReferencePrices;

/**
 * Espace privé « Prix de référence marché » (W5.3). Réservé à massassi_view_costs (lecture) et massassi_import_catalogue (import).
 * Stockage : métadonnée privée _massassi_ref_prices (jamais exposée par l'API publique ni par WooCommerce).
 * Ne modifie aucun prix de vente. Le modèle de validation des prix de vente est un CSV à remplir puis à importer par « Import MASSASSI »
 * (aperçu, confirmation explicite, retour arrière).
 */
final class ReferencePriceAdmin
{
    public const SLUG = 'massassi-reference-prices';
    public const META = '_massassi_ref_prices';
    private const LOG_INDEX = 'massassi_refprice_logs';
    private const MAX_LOGS = 20;

    public static function hooks(): void
    {
        add_action('admin_menu', [self::class, 'menu']);
        add_action('admin_post_massassi_price_template', [self::class, 'template']);
    }

    public static function menu(): void
    {
        add_submenu_page('edit.php?post_type=product', 'Prix de référence marché', 'Prix de référence', Capabilities::VIEW_COSTS, self::SLUG, [self::class, 'render']);
    }

    /** @return list<array<string,mixed>> */
    public static function read(int $id): array
    {
        $raw = get_post_meta($id, self::META, true);
        $a = is_string($raw) && $raw !== '' ? json_decode($raw, true) : [];
        return is_array($a) ? array_values(array_filter($a, 'is_array')) : [];
    }

    private static function nameOf(): callable
    {
        return fn (string $code): string => ($id = ProductStore::idForCode($code)) ? (string) get_the_title($id) : '';
    }

    public static function render(): void
    {
        if (!current_user_can(Capabilities::VIEW_COSTS)) {
            wp_die('Accès refusé.', 403);
        }
        $can = current_user_can(Capabilities::IMPORT_CATALOGUE);
        $in = AdminInput::post();
        $step = isset($in['massassi_step']) && is_string($in['massassi_step']) ? $in['massassi_step'] : '';
        $plan = null;
        $planId = '';
        $messages = [];
        if ($can && $step === 'preview') {
            [$plan, $planId, $messages] = self::doPreview($in);
        } elseif ($can && $step === 'apply') {
            $messages = self::doApply($in);
        } elseif ($can && $step === 'rollback') {
            $messages = self::doRollback($in);
        }
        echo '<div class="wrap"><h1>Prix de référence marché</h1>';
        foreach ($messages as [$type, $text]) {
            echo '<div class="notice notice-' . esc_attr($type) . '"><p>' . esc_html($text) . '</p></div>';
        }
        echo '<div class="notice notice-info inline"><p><strong>Données privées et indicatives.</strong> Ce sont des prix de détail observés sur des sites tiers, '
            . 'à une date donnée. Ils ne sont <strong>pas</strong> des prix fournisseurs, ni des coûts d\'achat, ni vos prix de vente. '
            . 'Ils ne modifient aucun tarif et ne sont jamais affichés sur le site.</p></div>';
        if ($plan !== null && ($plan['ok'] ?? false)) {
            self::renderPlan($plan, $planId);
        } elseif ($can) {
            echo '<h2>Importer des relevés</h2><form method="post" enctype="multipart/form-data">';
            wp_nonce_field('massassi_refprice_preview', 'massassi_nonce');
            echo '<input type="hidden" name="massassi_step" value="preview"><p>CSV (séparateur point-virgule) : colonnes <code>code</code>, <code>url_source</code>, <code>date_releve</code>, <code>prix_fcfa</code>, '
                . 'et au choix <code>unite_ou_conditionnement</code>, <code>disponibilite</code>, <code>observations_prix</code>. Rien n\'est enregistré avant votre confirmation.</p>'
                . '<p><input type="file" name="massassi_csv" accept=".csv,text/csv,text/plain" required> <button type="submit" class="button button-primary">Analyser (aperçu)</button></p></form>';
        }
        self::renderTable();
        if ($can) {
            $url = wp_nonce_url(admin_url('admin-post.php?action=massassi_price_template'), 'massassi_price_template');
            echo '<h2>Préparer la validation des prix de vente</h2><p>Téléchargez le modèle, renseignez vous-même les prix de vente, conditionnements et minimums, '
                . 'puis importez-le avec <em>Produits → Import MASSASSI</em> : aperçu, confirmation explicite et retour arrière y sont intégrés. '
                . 'Le modèle ne contient aucun prix de vente ; le dernier prix de référence y figure à titre d\'information (colonnes ignorées par l\'import).</p>'
                . '<p><a class="button" href="' . esc_url($url) . '">Télécharger le modèle (CSV)</a></p>';
        }
        self::renderHistory($can);
        echo '</div>';
    }

    /** @param array<string,mixed> $in @return array{0:?array<string,mixed>,1:string,2:list<array{0:string,1:string}>} */
    private static function doPreview(array $in): array
    {
        if (!self::nonceOk($in, 'massassi_refprice_preview')) {
            return [null, '', [['error', 'Session expirée : rechargez la page.']]];
        }
        $f = AdminInput::file('massassi_csv');
        if ($f === null || $f['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name']) || !preg_match('/\.(csv|txt)$/i', $f['name'])) {
            return [null, '', [['error', 'Aucun fichier .csv valide reçu.']]];
        }
        $plan = ReferencePrices::plan((string) file_get_contents($f['tmp_name']), self::nameOf());
        if (!$plan['ok']) {
            return [null, '', [['error', ReferencePrices::errorText((string) $plan['error'])]]];
        }
        $planId = bin2hex(random_bytes(12));
        set_transient('massassi_rp_' . get_current_user_id() . '_' . $planId, ['plan' => $plan, 'file' => sanitize_file_name($f['name'])], 3600);
        return [$plan, $planId, []];
    }

    /** @param array<string,mixed> $plan */
    private static function renderPlan(array $plan, string $planId): void
    {
        $ok = array_filter($plan['rows'], fn ($r) => $r['state'] === 'ok');
        echo '<h2>Aperçu</h2><p><strong>' . count($ok) . '</strong> relevé(s) à enregistrer sur ' . count($plan['rows']) . ' ligne(s).</p>'
            . '<table class="widefat striped"><thead><tr><th>Ligne</th><th>Code</th><th>Produit</th><th>Relevé</th><th>Résultat</th></tr></thead><tbody>';
        foreach ($plan['rows'] as $r) {
            $e = $r['entry'];
            echo '<tr><td>' . (int) $r['line'] . '</td><td>' . esc_html((string) $r['code']) . '</td><td>' . esc_html((string) $r['name']) . '</td><td>'
                . ($e ? esc_html(number_format((int) $e['amount'], 0, ',', ' ') . ' FCFA · ' . $e['date'] . ($e['unit'] !== '' ? ' · ' . $e['unit'] : '')) : '—') . '</td><td>'
                . ($r['state'] === 'ok' ? 'À enregistrer' : esc_html(ReferencePrices::errorText((string) $r['error']))) . '</td></tr>';
        }
        echo '</tbody></table>';
        if ($ok) {
            echo '<form method="post" style="margin-top:16px">';
            wp_nonce_field('massassi_refprice_apply_' . $planId, 'massassi_nonce');
            echo '<input type="hidden" name="massassi_step" value="apply"><input type="hidden" name="plan_id" value="' . esc_attr($planId) . '">'
                . '<p><label><input type="checkbox" name="massassi_confirm" value="1"> J\'ai relu l\'aperçu ; j\'enregistre ces relevés (aucun prix de vente n\'est modifié).</label></p>'
                . '<p><button type="submit" class="button button-primary">Enregistrer</button> <a class="button" href="' . esc_url(admin_url('edit.php?post_type=product&page=' . self::SLUG)) . '">Annuler</a></p></form>';
        }
    }

    /** @param array<string,mixed> $in @return list<array{0:string,1:string}> */
    private static function doApply(array $in): array
    {
        $planId = isset($in['plan_id']) && is_string($in['plan_id']) && preg_match('/^[0-9a-f]{24}$/', $in['plan_id']) === 1 ? $in['plan_id'] : '';
        if ($planId === '' || !self::nonceOk($in, 'massassi_refprice_apply_' . $planId)) {
            return [['error', 'Session expirée : relancez l\'aperçu.']];
        }
        if (empty($in['massassi_confirm'])) {
            return [['error', 'Cochez la confirmation. Rien n\'a été enregistré.']];
        }
        $key = 'massassi_rp_' . get_current_user_id() . '_' . $planId;
        $stored = get_transient($key);
        if (!is_array($stored) || !isset($stored['plan']['rows'])) {
            return [['error', 'L\'aperçu a expiré. Rien n\'a été enregistré.']];
        }
        delete_transient($key);
        $by = [];
        foreach ($stored['plan']['rows'] as $r) {
            if ($r['state'] === 'ok' && $r['entry']) {
                $by[$r['code']][] = $r['entry'];
            }
        }
        $rows = [];
        $n = 0;
        foreach ($by as $code => $entries) {
            $id = ProductStore::idForCode((string) $code);
            if (!$id) {
                continue;
            }
            $before = self::read($id);
            $after = ReferencePrices::merge($before, $entries);
            update_post_meta($id, self::META, wp_json_encode($after));
            $rows[] = ['id' => $id, 'before' => $before, 'after' => $after];
            $n += count($entries);
        }
        $log = ['at' => gmdate('c'), 'user' => get_current_user_id(), 'file' => (string) ($stored['file'] ?? ''), 'rows' => $rows, 'entries' => $n, 'rolled_back_at' => ''];
        update_option('massassi_refprice_log_' . $planId, $log, false);
        $ids = get_option(self::LOG_INDEX, []);
        $ids = is_array($ids) ? $ids : [];
        $ids[] = $planId;
        while (count($ids) > self::MAX_LOGS) {
            delete_option('massassi_refprice_log_' . array_shift($ids));
        }
        update_option(self::LOG_INDEX, $ids, false);
        return [['success', sprintf('%d relevé(s) enregistré(s) sur %d produit(s). Aucun prix de vente modifié.', $n, count($rows))]];
    }

    /** @param array<string,mixed> $in @return list<array{0:string,1:string}> */
    private static function doRollback(array $in): array
    {
        $id = isset($in['log_id']) && is_string($in['log_id']) && preg_match('/^[0-9a-f]{24}$/', $in['log_id']) === 1 ? $in['log_id'] : '';
        if ($id === '' || !self::nonceOk($in, 'massassi_refprice_rollback_' . $id)) {
            return [['error', 'Session expirée : rechargez la page.']];
        }
        $log = get_option('massassi_refprice_log_' . $id);
        if (!is_array($log) || !empty($log['rolled_back_at'])) {
            return [['warning', 'Journal introuvable ou déjà annulé.']];
        }
        $restored = 0;
        $kept = 0;
        foreach ($log['rows'] as $r) {
            if (self::read((int) $r['id']) === $r['after']) {
                $r['before'] ? update_post_meta((int) $r['id'], self::META, wp_json_encode($r['before'])) : delete_post_meta((int) $r['id'], self::META);
                $restored++;
            } else {
                $kept++;
            }
        }
        $log['rolled_back_at'] = gmdate('c');
        update_option('massassi_refprice_log_' . $id, $log, false);
        return [[$kept ? 'warning' : 'success', sprintf('Retour arrière : %d produit(s) restauré(s), %d conservé(s) car modifiés depuis.', $restored, $kept)]];
    }

    private static function renderTable(): void
    {
        $ids = get_posts(['post_type' => 'product', 'post_status' => 'any', 'numberposts' => -1, 'fields' => 'ids', 'orderby' => 'meta_value', 'meta_key' => ProductStore::CODE, 'order' => 'ASC', 'meta_query' => [['key' => self::META, 'compare' => 'EXISTS']]]);
        echo '<h2>Relevés enregistrés (' . count($ids) . ' produit(s))</h2>';
        if (!$ids) {
            echo '<p>Aucun relevé pour le moment.</p>';
            return;
        }
        echo '<table class="widefat striped"><thead><tr><th>Code</th><th>Produit</th><th>Relevés</th><th>Dernier prix observé</th><th>Source</th><th>Prix de vente MASSASSI</th></tr></thead><tbody>';
        foreach ($ids as $id) {
            $e = ReferencePrices::latest(self::read((int) $id));
            $sale = ProductStore::read((int) $id)['sale_price_fcfa'];
            echo '<tr><td>' . esc_html((string) get_post_meta((int) $id, ProductStore::CODE, true)) . '</td><td>' . esc_html(get_the_title((int) $id)) . '</td><td>' . count(self::read((int) $id)) . '</td><td>'
                . ($e ? esc_html(number_format((int) $e['amount'], 0, ',', ' ') . ' FCFA · ' . $e['date'] . ($e['unit'] !== '' ? ' · ' . $e['unit'] : '')) : '—') . '</td><td>'
                . ($e ? '<a href="' . esc_url((string) $e['url']) . '" target="_blank" rel="noopener noreferrer">lien</a>' : '') . '</td><td>'
                . ($sale === '' ? 'non défini' : esc_html(number_format((int) $sale, 0, ',', ' ') . ' FCFA')) . '</td></tr>';
        }
        echo '</tbody></table>';
    }

    private static function renderHistory(bool $can): void
    {
        $ids = get_option(self::LOG_INDEX, []);
        if (!is_array($ids) || !$ids || !$can) {
            return;
        }
        echo '<h2>Historique</h2><table class="widefat striped"><thead><tr><th>Date (UTC)</th><th>Fichier</th><th>Relevés</th><th>État</th><th></th></tr></thead><tbody>';
        foreach (array_reverse($ids) as $id) {
            $log = get_option('massassi_refprice_log_' . $id);
            if (!is_array($log)) {
                continue;
            }
            echo '<tr><td>' . esc_html((string) $log['at']) . '</td><td>' . esc_html((string) $log['file']) . '</td><td>' . (int) $log['entries'] . '</td><td>' . ($log['rolled_back_at'] ? 'Annulé' : 'Appliqué') . '</td><td>';
            if (!$log['rolled_back_at']) {
                echo '<form method="post">';
                wp_nonce_field('massassi_refprice_rollback_' . $id, 'massassi_nonce');
                echo '<input type="hidden" name="massassi_step" value="rollback"><input type="hidden" name="log_id" value="' . esc_attr((string) $id) . '"><button class="button" type="submit">Annuler cet import</button></form>';
            }
            echo '</td></tr>';
        }
        echo '</tbody></table>';
    }

    /** Modèle CSV de validation des prix de vente : AUCUN prix de vente prérempli. */
    public static function template(): void
    {
        if (!current_user_can(Capabilities::IMPORT_CATALOGUE) || !current_user_can(Capabilities::VIEW_COSTS) || !check_admin_referer('massassi_price_template')) {
            wp_die('Accès refusé.', 403);
        }
        $ids = get_posts(['post_type' => 'product', 'post_status' => 'any', 'numberposts' => -1, 'fields' => 'ids', 'orderby' => 'meta_value', 'meta_key' => ProductStore::CODE, 'order' => 'ASC', 'meta_query' => [['key' => ProductStore::CODE, 'compare' => 'EXISTS']]]);
        nocache_headers();
        header('Content-Type: text/csv; charset=UTF-8');
        header('Content-Disposition: attachment; filename="modele-validation-prix-de-vente.csv"');
        $out = fopen('php://output', 'w');
        fwrite($out, "\xEF\xBB\xBF");
        fputcsv($out, ['code_proposé', 'nom_normalisé', 'prix_vente_FCFA', 'unité_de_vente_MASSASSI', 'conditionnement', 'quantité_minimale', 'statut_commercial', 'dernier_prix_référence_marché_FCFA (info)', 'unité_référence (info)', 'date_référence (info)'], ';', '"', '');
        foreach ($ids as $id) {
            $e = ReferencePrices::latest(self::read((int) $id));
            fputcsv($out, [(string) get_post_meta((int) $id, ProductStore::CODE, true), get_the_title((int) $id), '', '', '', '', '', $e ? $e['amount'] : '', $e ? $e['unit'] : '', $e ? $e['date'] : ''], ';', '"', '');
        }
        fclose($out);
        exit;
    }

    /** @param array<string,mixed> $in */
    private static function nonceOk(array $in, string $action): bool
    {
        return isset($in['massassi_nonce']) && is_string($in['massassi_nonce']) && wp_verify_nonce($in['massassi_nonce'], $action) !== false;
    }
}
