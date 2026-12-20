<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

use Massassi\B2B\Domain\Capabilities;
use Massassi\B2B\Domain\CatalogueCsv;
use Massassi\B2B\Domain\ProductSpec;

/**
 * Import contrôlé du CSV d'étude de marché : fichier -> aperçu -> confirmation -> application -> retour arrière possible.
 * Réservé à massassi_import_catalogue. Aucune création, aucun renommage, aucune suppression de produit.
 * Les valeurs privées (prix d'achat, fournisseur, marge, notes) sont masquées dans l'aperçu pour qui n'a pas massassi_view_costs.
 */
final class CatalogueImportPage
{
    public const SLUG = 'massassi-catalogue-import';
    private const LOG_INDEX = 'massassi_import_logs';
    private const MAX_LOGS = 20;
    private const PLAN_TTL = 3600;

    public static function hooks(): void
    {
        add_action('admin_menu', [self::class, 'menu']);
    }

    public static function menu(): void
    {
        add_submenu_page('edit.php?post_type=product', 'Import du catalogue MASSASSI', 'Import MASSASSI', Capabilities::IMPORT_CATALOGUE, self::SLUG, [self::class, 'render']);
    }

    public static function render(): void
    {
        if (!current_user_can(Capabilities::IMPORT_CATALOGUE)) {
            wp_die('Accès refusé.', 403);
        }
        $in = AdminInput::post();
        $step = isset($in['massassi_step']) && is_string($in['massassi_step']) ? $in['massassi_step'] : '';
        $plan = null;
        $planId = '';
        $messages = [];

        if ($step === 'preview') {
            [$plan, $planId, $messages] = self::doPreview($in);
        } elseif ($step === 'apply') {
            $messages = self::doApply($in);
        } elseif ($step === 'rollback') {
            $messages = self::doRollback($in);
        }

        echo '<div class="wrap"><h1>Import du catalogue MASSASSI</h1>';
        foreach ($messages as [$type, $text]) {
            echo '<div class="notice notice-' . esc_attr($type) . '"><p>' . esc_html($text) . '</p></div>';
        }
        echo '<p>Importez le fichier d\'étude de marché (CSV, séparateur point-virgule, UTF-8 ou Windows-1252). Rien n\'est modifié avant votre confirmation. '
            . 'Les cellules vides ne changent rien ; « - » efface une valeur. Les produits ne sont ni créés, ni renommés, ni supprimés.</p>';

        if ($plan !== null && ($plan['ok'] ?? false)) {
            self::renderPlan($plan, $planId);
        } else {
            echo '<form method="post" enctype="multipart/form-data" class="massassi-import-form">';
            wp_nonce_field('massassi_import_preview', 'massassi_nonce');
            echo '<input type="hidden" name="massassi_step" value="preview">'
                . '<p><label for="massassi_csv"><strong>Fichier CSV</strong></label><br><input type="file" id="massassi_csv" name="massassi_csv" accept=".csv,text/csv,text/plain" required></p>'
                . '<p><button type="submit" class="button button-primary">Analyser le fichier (aperçu)</button></p></form>';
        }
        self::renderHistory();
        echo '</div>';
    }

    /** @param array<string,mixed> $in @return array{0:?array<string,mixed>,1:string,2:list<array{0:string,1:string}>} */
    private static function doPreview(array $in): array
    {
        if (!self::nonceOk($in, 'massassi_import_preview')) {
            return [null, '', [['error', 'Session expirée : rechargez la page.']]];
        }
        $f = AdminInput::file('massassi_csv');
        if ($f === null || $f['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) {
            return [null, '', [['error', 'Aucun fichier valide reçu.']]];
        }
        if ($f['size'] > CatalogueCsv::MAX_BYTES) {
            return [null, '', [['error', 'Fichier trop volumineux (2 Mo au maximum).']]];
        }
        if (!preg_match('/\.(csv|txt)$/i', $f['name'])) {
            return [null, '', [['error', 'Extension non acceptée : utilisez un fichier .csv.']]];
        }
        $text = (string) file_get_contents($f['tmp_name']);
        $plan = CatalogueCsv::plan($text, new ProductStore());
        if (!$plan['ok']) {
            $why = [
                'empty_file' => 'Le fichier est vide.', 'file_too_large' => 'Fichier trop volumineux.', 'too_many_rows' => 'Plus de ' . CatalogueCsv::MAX_ROWS . ' lignes.',
                'missing_code_column' => 'Colonne « code_proposé » introuvable : utilisez le modèle fourni.',
            ][$plan['error']] ?? 'Fichier illisible.';
            return [null, '', [['error', $why]]];
        }
        $planId = bin2hex(random_bytes(12));
        set_transient('massassi_plan_' . get_current_user_id() . '_' . $planId, ['plan' => $plan, 'file' => sanitize_file_name($f['name'])], self::PLAN_TTL);
        return [$plan, $planId, []];
    }

    /** @param array<string,mixed> $in @return list<array{0:string,1:string}> */
    private static function doApply(array $in): array
    {
        $planId = isset($in['plan_id']) && is_string($in['plan_id']) && preg_match('/^[0-9a-f]{24}$/', $in['plan_id']) === 1 ? $in['plan_id'] : '';
        if (!self::nonceOk($in, 'massassi_import_apply_' . $planId) || $planId === '') {
            return [['error', 'Session expirée : relancez l\'aperçu.']];
        }
        if (empty($in['massassi_confirm'])) {
            return [['error', 'Cochez la confirmation après avoir relu l\'aperçu. Rien n\'a été modifié.']];
        }
        $key = 'massassi_plan_' . get_current_user_id() . '_' . $planId;
        $stored = get_transient($key);
        if (!is_array($stored) || !isset($stored['plan'])) {
            return [['error', 'L\'aperçu a expiré : relancez l\'analyse. Rien n\'a été modifié.']];
        }
        delete_transient($key);   // un aperçu ne s'applique qu'une fois
        $log = CatalogueCsv::apply($stored['plan'], new ProductStore(), $planId);
        $log['at'] = gmdate('c');
        $log['user'] = get_current_user_id();
        $log['file'] = (string) ($stored['file'] ?? '');
        $log['rolled_back_at'] = '';
        self::saveLog($planId, $log);
        $s = $log['summary'];
        $type = $s['stale'] > 0 ? 'warning' : 'success';
        return [[$type, sprintf('Import terminé : %d fiche(s) mise(s) à jour (%d champ(s)), %d ignorée(s), %d modifiée(s) depuis l\'aperçu. Le retour arrière est disponible ci-dessous.', $s['applied'], $s['fields'], $s['skipped'], $s['stale'])]];
    }

    /** @param array<string,mixed> $in @return list<array{0:string,1:string}> */
    private static function doRollback(array $in): array
    {
        $id = isset($in['log_id']) && is_string($in['log_id']) && preg_match('/^[0-9a-f]{24}$/', $in['log_id']) === 1 ? $in['log_id'] : '';
        if ($id === '' || !self::nonceOk($in, 'massassi_import_rollback_' . $id)) {
            return [['error', 'Session expirée : rechargez la page.']];
        }
        $log = get_option('massassi_import_log_' . $id);
        if (!is_array($log) || empty($log['rows'])) {
            return [['error', 'Journal introuvable.']];
        }
        if (!empty($log['rolled_back_at'])) {
            return [['warning', 'Cet import a déjà été annulé.']];
        }
        $r = CatalogueCsv::rollback($log, new ProductStore());
        $log['rolled_back_at'] = gmdate('c');
        $log['rollback'] = $r;
        update_option('massassi_import_log_' . $id, $log, false);
        return [[$r['conflicts'] ? 'warning' : 'success', sprintf('Retour arrière : %d fiche(s) restaurée(s) (%d champ(s)). %d champ(s) modifié(s) depuis l\'import ont été conservés.', $r['restored'], $r['fields'], $r['conflicts'])]];
    }

    /** @param array<string,mixed> $plan */
    private static function renderPlan(array $plan, string $planId): void
    {
        $costs = current_user_can(Capabilities::VIEW_COSTS);
        $s = $plan['summary'];
        echo '<h2>Aperçu des modifications</h2>';
        echo '<p><strong>' . (int) $s['rows'] . '</strong> ligne(s) lue(s) : <strong>' . (int) $s['ok'] . '</strong> à appliquer (' . (int) $s['fields'] . ' champ(s)), '
            . '<strong>' . (int) $s['unchanged'] . '</strong> sans changement, <strong>' . (int) $s['error'] . '</strong> refusée(s).</p>';
        if (!empty($plan['ignored_columns'])) {
            echo '<p class="description">Colonnes ignorées : ' . esc_html(implode(', ', $plan['ignored_columns'])) . '.</p>';
        }
        echo '<table class="widefat striped"><thead><tr><th>Ligne</th><th>Code</th><th>Produit</th><th>Résultat</th><th>Modifications</th></tr></thead><tbody>';
        $labels = ['ok' => 'À appliquer', 'unchanged' => 'Sans changement', 'error' => 'Refusée'];
        foreach ($plan['rows'] as $r) {
            echo '<tr><td>' . (int) $r['line'] . '</td><td>' . esc_html((string) $r['code']) . '</td><td>' . esc_html((string) $r['name']) . '</td><td>' . esc_html($labels[$r['state']] ?? $r['state']) . '</td><td>';
            foreach ($r['changes'] as $field => [$before, $after]) {
                $private = in_array($field, ProductSpec::privateFields(), true);
                echo '<div>' . esc_html(ProductAdmin::fieldLabel($field)) . ' : ';
                echo $private && !$costs ? '<em>(valeur privée)</em>' : esc_html(self::show($before)) . ' → <strong>' . esc_html(self::show($after)) . '</strong>';
                echo '</div>';
            }
            foreach ($r['errors'] as $field => $err) {
                echo '<div class="massassi-err" style="color:#b32d2e">' . esc_html(($field === 'code' ? 'Code' : ProductAdmin::fieldLabel((string) $field))) . ' : ' . esc_html(self::errorText($err)) . '</div>';
            }
            foreach ($r['warnings'] as $w) {
                echo '<div style="color:#614a00">' . esc_html(self::warningText($w)) . '</div>';
            }
            echo '</td></tr>';
        }
        echo '</tbody></table>';
        if ($s['ok'] > 0) {
            echo '<form method="post" style="margin-top:16px">';
            wp_nonce_field('massassi_import_apply_' . $planId, 'massassi_nonce');
            echo '<input type="hidden" name="massassi_step" value="apply"><input type="hidden" name="plan_id" value="' . esc_attr($planId) . '">'
                . '<p><label><input type="checkbox" name="massassi_confirm" value="1"> J\'ai relu l\'aperçu ; j\'applique les <strong>' . (int) $s['ok'] . '</strong> ligne(s) valides'
                . ($s['error'] ? ' et j\'accepte que les ' . (int) $s['error'] . ' ligne(s) refusée(s) soient ignorées' : '') . '.</label></p>'
                . '<p><button type="submit" class="button button-primary">Appliquer l\'import</button> <a class="button" href="' . esc_url(admin_url('edit.php?post_type=product&page=' . self::SLUG)) . '">Annuler</a></p></form>';
        } else {
            echo '<p><a class="button" href="' . esc_url(admin_url('edit.php?post_type=product&page=' . self::SLUG)) . '">Nouvel essai</a></p>';
        }
    }

    private static function renderHistory(): void
    {
        $ids = get_option(self::LOG_INDEX, []);
        if (!is_array($ids) || !$ids) {
            return;
        }
        echo '<h2>Historique des imports</h2><table class="widefat striped"><thead><tr><th>Date (UTC)</th><th>Fichier</th><th>Résultat</th><th>État</th><th></th></tr></thead><tbody>';
        foreach (array_reverse($ids) as $id) {
            $log = get_option('massassi_import_log_' . $id);
            if (!is_array($log)) {
                continue;
            }
            $s = $log['summary'] ?? [];
            echo '<tr><td>' . esc_html((string) ($log['at'] ?? '')) . '</td><td>' . esc_html((string) ($log['file'] ?? '')) . '</td><td>'
                . esc_html(sprintf('%d fiche(s), %d champ(s)', (int) ($s['applied'] ?? 0), (int) ($s['fields'] ?? 0))) . '</td><td>'
                . (!empty($log['rolled_back_at']) ? 'Annulé' : 'Appliqué') . '</td><td>';
            if (empty($log['rolled_back_at']) && ($s['applied'] ?? 0) > 0) {
                echo '<form method="post" onsubmit="return confirm(\'Annuler cet import ? Les valeurs d\\\'avant seront restaurées.\');">';
                wp_nonce_field('massassi_import_rollback_' . $id, 'massassi_nonce');
                echo '<input type="hidden" name="massassi_step" value="rollback"><input type="hidden" name="log_id" value="' . esc_attr((string) $id) . '"><button type="submit" class="button">Annuler cet import</button></form>';
            }
            echo '</td></tr>';
        }
        echo '</tbody></table>';
    }

    /** @param array<string,mixed> $log */
    private static function saveLog(string $id, array $log): void
    {
        update_option('massassi_import_log_' . $id, $log, false);   // non chargé automatiquement : peut contenir des valeurs privées
        $ids = get_option(self::LOG_INDEX, []);
        $ids = is_array($ids) ? $ids : [];
        $ids[] = $id;
        while (count($ids) > self::MAX_LOGS) {
            delete_option('massassi_import_log_' . array_shift($ids));
        }
        update_option(self::LOG_INDEX, $ids, false);
    }

    /** @param array<string,mixed> $in */
    private static function nonceOk(array $in, string $action): bool
    {
        return isset($in['massassi_nonce']) && is_string($in['massassi_nonce']) && wp_verify_nonce($in['massassi_nonce'], $action) !== false;
    }

    private static function show(mixed $v): string
    {
        if (is_array($v)) {
            return $v ? implode(' ; ', array_map(fn ($t) => $t[0] . ':' . $t[1], $v)) : '—';
        }
        if (is_bool($v)) {
            return $v ? 'oui' : 'non';
        }
        $s = (string) $v;
        return $s === '' ? '—' : (isset(ProductSpec::STATUSES[$s]) ? ProductSpec::STATUSES[$s] : $s);
    }

    private static function errorText(string $code): string
    {
        return [
            'invalid_code' => 'Code invalide (attendu : MA-C-123).', 'unknown_code' => 'Code inconnu : aucun produit n\'est créé par l\'import.',
            'duplicate_in_file' => 'Code en double dans le fichier.', 'formula_not_allowed' => 'Cellule commençant par = ou @ refusée.',
        ][$code] ?? ProductSpec::message($code);
    }

    private static function warningText(string $code): string
    {
        return [
            'name_differs' => 'Le nom du fichier diffère de celui du produit : il n\'est pas modifié.',
            'label_not_interpreted' => 'Libellé de conditionnement conservé tel quel (unité et quantité non déduites).',
        ][$code] ?? ProductSpec::message($code);
    }
}
