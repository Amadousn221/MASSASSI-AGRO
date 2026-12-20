<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

use Massassi\B2B\Domain\Capabilities;
use Massassi\B2B\Domain\ProductSpec;

/**
 * Administration du catalogue (0.2.0) : fiche commerciale dans l'écran produit WooCommerce, colonnes, filtres, recherche, actions groupées.
 * Composants natifs de WordPress. Les champs privés (achat, marge, fournisseur, notes) exigent la capacité massassi_view_costs :
 * sans elle ils ne sont ni affichés, ni lus depuis le formulaire, ni modifiables.
 */
final class ProductAdmin
{
    private const FILTERS = ['massassi_cstatus', 'massassi_check', 'massassi_priced'];
    private const NONCE_ACTION = 'massassi_product_save_';

    public static function hooks(): void
    {
        add_filter('query_vars', [self::class, 'queryVars']);
        add_action('pre_get_posts', [self::class, 'adjustQuery']);
        add_filter('posts_search', [self::class, 'search'], 10, 2);
        // WooCommerce remplace la recherche native par une liste d'identifiants (post__in) : on capture le terme avant
        // lui (priorité 1) puis on y ajoute les produits trouvés par code ou noms d'origine (priorité 20).
        add_filter('request', [self::class, 'captureSearch'], 1);
        add_filter('request', [self::class, 'mergeSearch'], 20);
        add_filter('manage_edit-product_columns', [self::class, 'columns'], 20);
        add_filter('default_hidden_columns', [self::class, 'hiddenColumns'], 20, 2);
        add_action('manage_product_posts_custom_column', [self::class, 'cell'], 10, 2);
        add_filter('manage_edit-product_sortable_columns', [self::class, 'sortable']);
        add_action('restrict_manage_posts', [self::class, 'filterBar'], 10, 2);
        add_filter('bulk_actions-edit-product', [self::class, 'bulkActions']);
        add_filter('handle_bulk_actions-edit-product', [self::class, 'handleBulk'], 10, 3);
        add_action('add_meta_boxes_product', [self::class, 'metaBoxes']);
        add_action('save_post_product', [self::class, 'save'], 20, 2);
        add_action('admin_notices', [self::class, 'notices']);
        add_action('admin_head', [self::class, 'css']);
    }

    // ---------------------------------------------------------------- liste

    /** @param list<string> $vars @return list<string> */
    public static function queryVars(array $vars): array
    {
        return array_merge($vars, self::FILTERS);
    }

    public static function adjustQuery(\WP_Query $q): void
    {
        if (!is_admin() || !$q->is_main_query() || $q->get('post_type') !== 'product') {
            return;
        }
        $meta = [];
        $cs = (string) $q->get('massassi_cstatus');
        if ($cs !== '' && isset(ProductSpec::STATUSES[$cs])) {
            $meta[] = ['key' => ProductStore::PREFIX . 'commercial_status', 'value' => $cs];
        }
        if ((string) $q->get('massassi_check') === '1') {
            // « Nom à vérifier » : indicateur explicite, ou (produits importés en W5.1) note de vérification renseignée.
            $meta[] = [
                'relation' => 'OR',
                ['key' => ProductStore::PREFIX . 'name_check', 'value' => '1'],
                ['relation' => 'AND', ['key' => ProductStore::PREFIX . 'name_check', 'compare' => 'NOT EXISTS'], ['key' => ProductStore::PREFIX . 'to_verify', 'value' => '', 'compare' => '!=']],
            ];
        }
        $pr = (string) $q->get('massassi_priced');
        if ($pr === 'yes') {
            $meta[] = ['key' => ProductStore::PREFIX . 'sale_price_fcfa', 'value' => '', 'compare' => '!='];
        } elseif ($pr === 'no') {
            $meta[] = ['relation' => 'OR', ['key' => ProductStore::PREFIX . 'sale_price_fcfa', 'compare' => 'NOT EXISTS'], ['key' => ProductStore::PREFIX . 'sale_price_fcfa', 'value' => '']];
        }
        if ($meta) {
            $existing = $q->get('meta_query');
            $q->set('meta_query', array_merge(is_array($existing) ? $existing : [], $meta));
        }
        $orderby = (string) $q->get('orderby');
        if ($orderby === 'massassi_code') {
            $q->set('meta_key', ProductStore::CODE);
            $q->set('orderby', 'meta_value');
        } elseif ($orderby === 'massassi_cstatus') {
            $q->set('meta_key', ProductStore::PREFIX . 'commercial_status');
            $q->set('orderby', 'meta_value');
        }
    }

    private static string $capturedSearch = '';

    /** @param array<string,mixed> $vars @return array<string,mixed> */
    public static function captureSearch(array $vars): array
    {
        self::$capturedSearch = '';
        if (is_admin() && ($vars['post_type'] ?? '') === 'product' && !empty($vars['s']) && is_string($vars['s'])
            && current_user_can(Capabilities::MANAGE_CATALOGUE)) {
            self::$capturedSearch = trim($vars['s']);
        }
        return $vars;
    }

    /** @param array<string,mixed> $vars @return array<string,mixed> */
    public static function mergeSearch(array $vars): array
    {
        global $wpdb;
        $term = self::$capturedSearch;
        self::$capturedSearch = '';
        if ($term === '' || empty($vars['product_search'])) {
            return $vars;
        }
        $like = '%' . $wpdb->esc_like(mb_strtolower($term)) . '%';
        $ids = $wpdb->get_col($wpdb->prepare(
            "SELECT DISTINCT p.ID FROM {$wpdb->posts} p
             LEFT JOIN {$wpdb->postmeta} sm ON sm.post_id = p.ID AND sm.meta_key IN (%s, %s)
             WHERE p.post_type = 'product' AND (p.post_title LIKE %s OR sm.meta_value LIKE %s) LIMIT 500",
            ProductStore::CODE,
            ProductStore::PREFIX . 'source_names',
            $like,
            $like
        ));
        $existing = is_array($vars['post__in'] ?? null) ? $vars['post__in'] : [];
        $merged = array_values(array_unique(array_map('intval', array_merge($existing, is_array($ids) ? $ids : []))));
        $vars['post__in'] = $merged ?: [0];
        return $vars;
    }

    /** Recherche : nom, code MASSASSI, noms d'origine. Tous les termes doivent correspondre. */
    public static function search(string $search, \WP_Query $q): string
    {
        global $wpdb;
        if (!is_admin() || !$q->is_main_query() || $q->get('post_type') !== 'product') {
            return $search;
        }
        $terms = preg_split('/\s+/u', trim((string) $q->get('s')), -1, PREG_SPLIT_NO_EMPTY) ?: [];
        if (!$terms) {
            return $search;
        }
        $sql = '';
        foreach (array_slice($terms, 0, 8) as $term) {
            $like = '%' . $wpdb->esc_like(mb_strtolower($term)) . '%';
            $sql .= $wpdb->prepare(
                " AND ({$wpdb->posts}.post_title LIKE %s OR EXISTS (SELECT 1 FROM {$wpdb->postmeta} sm WHERE sm.post_id = {$wpdb->posts}.ID AND sm.meta_key IN (%s, %s) AND sm.meta_value LIKE %s))",
                $like,
                ProductStore::CODE,
                ProductStore::PREFIX . 'source_names',
                $like
            );
        }
        return $sql;
    }

    /** @param array<string,string> $cols @return array<string,string> */
    public static function columns(array $cols): array
    {
        if (!current_user_can(Capabilities::MANAGE_CATALOGUE)) {
            return $cols;
        }
        unset($cols['price'], $cols['featured']);   // le prix de référence est celui de la fiche MASSASSI
        $out = [];
        foreach ($cols as $k => $label) {
            $out[$k] = $label;
            if ($k === 'name') {
                $out['massassi_code'] = 'Code';
                $out['massassi_cstatus'] = 'Statut';
                $out['massassi_price'] = 'Prix de vente';
                $out['massassi_pack'] = 'Conditionnement';
                $out['massassi_min'] = 'Minimum';
                if (current_user_can(Capabilities::VIEW_COSTS)) {
                    $out['massassi_margin'] = 'Marge';
                }
                $out['massassi_check'] = 'À vérifier';
            }
        }
        return $out;
    }

    /**
     * Colonnes WooCommerce inutiles pour une activité B2B de gros : masquées PAR DÉFAUT (réaffichables dans « Options de l'écran »).
     * N'agit que pour les utilisateurs qui n'ont pas enregistré leur propre choix.
     *
     * @param list<string> $hidden @return list<string>
     */
    public static function hiddenColumns(array $hidden, $screen): array
    {
        if (is_object($screen) && ($screen->id ?? '') === 'edit-product' && current_user_can(Capabilities::MANAGE_CATALOGUE)) {
            return array_values(array_unique(array_merge($hidden, ['sku', 'global_unique_id', 'is_in_stock', 'product_tag', 'taxonomy-product_brand', 'date', 'product_type'])));
        }
        return $hidden;
    }

    public static function cell(string $column, int $postId): void
    {
        if (strpos($column, 'massassi_') !== 0 || !current_user_can(Capabilities::MANAGE_CATALOGUE)) {
            return;
        }
        $v = ProductStore::read($postId);
        switch ($column) {
            case 'massassi_code':
                echo esc_html((string) get_post_meta($postId, ProductStore::CODE, true) ?: '—');
                break;
            case 'massassi_cstatus':
                $s = (string) $v['commercial_status'];
                echo '<span class="massassi-cs massassi-cs-' . esc_attr($s) . '">' . esc_html(ProductSpec::STATUSES[$s] ?? $s) . '</span>';
                break;
            case 'massassi_price':
                echo $v['sale_price_fcfa'] === '' ? '<span aria-label="Aucun prix">—</span>' : esc_html(self::money((int) $v['sale_price_fcfa']));
                break;
            case 'massassi_pack':
                echo esc_html(self::packText($v) ?: '—');
                break;
            case 'massassi_min':
                echo $v['min_order_qty'] === '' ? '—' : esc_html((string) $v['min_order_qty']);
                break;
            case 'massassi_margin':
                echo esc_html(self::marginText($v) ?: '—');
                break;
            case 'massassi_check':
                echo $v['name_check'] ? '<span class="massassi-check" title="' . esc_attr((string) $v['to_verify']) . '">À vérifier</span>' : '';
                break;
        }
    }

    /** @param array<string,string> $cols @return array<string,string> */
    public static function sortable(array $cols): array
    {
        $cols['massassi_code'] = 'massassi_code';
        $cols['massassi_cstatus'] = 'massassi_cstatus';
        return $cols;
    }

    public static function filterBar(string $postType, string $which = 'top'): void
    {
        if ($postType !== 'product' || $which !== 'top' || !current_user_can(Capabilities::MANAGE_CATALOGUE)) {
            return;
        }
        $sel = static function (string $name, string $all, array $options): void {
            $cur = (string) get_query_var($name);
            echo '<select name="' . esc_attr($name) . '" aria-label="' . esc_attr($all) . '"><option value="">' . esc_html($all) . '</option>';
            foreach ($options as $v => $l) {
                echo '<option value="' . esc_attr((string) $v) . '"' . selected($cur, (string) $v, false) . '>' . esc_html($l) . '</option>';
            }
            echo '</select>';
        };
        $sel('massassi_cstatus', 'Tous les statuts', ProductSpec::STATUSES);
        $sel('massassi_priced', 'Prix : tous', ['yes' => 'Avec prix de vente', 'no' => 'Sans prix de vente']);
        $sel('massassi_check', 'Noms : tous', ['1' => 'Nom à vérifier']);
    }

    /** @param array<string,string> $actions @return array<string,string> */
    public static function bulkActions(array $actions): array
    {
        if (current_user_can(Capabilities::MANAGE_CATALOGUE)) {
            // Actions volontairement prudentes : on ne passe jamais un lot en « commande directe » sans contrôle fiche par fiche.
            $actions['massassi_to_quote'] = 'MASSASSI : passer en « Prix sur demande »';
            $actions['massassi_to_unavailable'] = 'MASSASSI : passer en « Indisponible »';
            $actions['massassi_check_on'] = 'MASSASSI : marquer « Nom à vérifier »';
            $actions['massassi_check_off'] = 'MASSASSI : retirer « Nom à vérifier »';
        }
        return $actions;
    }

    /** @param array<int,int|string> $ids */
    public static function handleBulk(string $redirect, string $action, array $ids): string
    {
        $map = [
            'massassi_to_quote' => ['commercial_status' => ProductSpec::STATUS_QUOTE],
            'massassi_to_unavailable' => ['commercial_status' => ProductSpec::STATUS_UNAVAILABLE],
            'massassi_check_on' => ['name_check' => true],
            'massassi_check_off' => ['name_check' => false],
        ];
        if (!isset($map[$action]) || !current_user_can(Capabilities::MANAGE_CATALOGUE)) {
            return $redirect;
        }
        $done = 0;
        foreach ($ids as $id) {
            $id = (int) $id;
            if ($id > 0 && get_post_type($id) === 'product' && current_user_can('edit_post', $id)) {
                $r = ProductSpec::apply(ProductStore::read($id), $map[$action]);
                if (!$r['errors'] && $r['changed']) {
                    ProductStore::write($id, array_map(fn ($c) => $c[1], $r['changed']));
                    $done++;
                }
            }
        }
        self::flash('success', sprintf('%d fiche(s) mise(s) à jour.', $done));
        return $redirect;
    }

    // ---------------------------------------------------------------- fiche

    public static function metaBoxes(): void
    {
        if (current_user_can(Capabilities::MANAGE_CATALOGUE)) {
            add_meta_box('massassi_product', 'Fiche commerciale MASSASSI', [self::class, 'box'], 'product', 'normal', 'high');
        }
    }

    public static function box(\WP_Post $post): void
    {
        $id = (int) $post->ID;
        $flash = get_transient('massassi_form_' . get_current_user_id() . '_' . $id);
        $v = ProductStore::read($id);
        if (is_array($flash) && isset($flash['input'])) {          // réaffichage après erreur : la saisie n'est pas perdue
            $v = array_replace($v, $flash['input']);
            delete_transient('massassi_form_' . get_current_user_id() . '_' . $id);
        }
        $costs = current_user_can(Capabilities::VIEW_COSTS);
        wp_nonce_field(self::NONCE_ACTION . $id, 'massassi_product_nonce');
        $code = (string) get_post_meta($id, ProductStore::CODE, true);
        $f = static fn (string $k): string => esc_attr(is_array($v[$k] ?? null) ? '' : (string) ($v[$k] ?? ''));
        echo '<div class="massassi-box">';
        echo '<p class="description">Code catalogue : <strong>' . esc_html($code ?: 'non attribué') . '</strong>. '
            . 'Aucune valeur n\'est pré-remplie : un produit n\'est vendable en direct que si le prix, le conditionnement et le minimum sont renseignés <em>et</em> que le produit est publié. '
            . 'Les champs « Privé » ne sont jamais envoyés au site public.</p>';

        echo '<h4>Vente</h4><table class="form-table massassi-table"><tbody>';
        self::row('Statut commercial', self::select('commercial_status', ProductSpec::STATUSES, (string) $v['commercial_status']));
        self::row('Disponibilité', self::select('availability', ProductSpec::AVAILABILITY, (string) $v['availability']));
        self::row('Précision de disponibilité', '<input type="text" name="massassi[availability_note]" value="' . $f('availability_note') . '" maxlength="200" class="regular-text" placeholder="ex. de juin à septembre">');
        echo '</tbody></table>';

        echo '<h4>Prix et conditionnement</h4><table class="form-table massassi-table"><tbody>';
        self::row('Prix de vente (FCFA)', '<input type="text" inputmode="numeric" name="massassi[sale_price_fcfa]" value="' . $f('sale_price_fcfa') . '" class="small-text" autocomplete="off"> FCFA par unité de vente <span class="description">(entier strictement positif)</span>');
        self::row('Conditionnement', self::select('pack_unit', ['' => '— à renseigner —'] + ProductSpec::UNITS, (string) $v['pack_unit'])
            . ' <input type="text" name="massassi[pack_unit_other]" value="' . $f('pack_unit_other') . '" maxlength="40" placeholder="si « Autre », précisez" class="regular-text">');
        self::row('Quantité par conditionnement', '<input type="text" inputmode="decimal" name="massassi[pack_qty]" value="' . $f('pack_qty') . '" class="small-text" autocomplete="off"> '
            . self::select('pack_content_unit', ['' => '—'] + ProductSpec::CONTENT_UNITS, (string) $v['pack_content_unit']));
        self::row('Libellé du conditionnement', '<input type="text" name="massassi[pack_label]" value="' . $f('pack_label') . '" maxlength="120" class="regular-text" placeholder="texte affiché, ex. Sac de 25 kg">');
        self::row('Quantité minimale de commande', '<input type="text" inputmode="numeric" name="massassi[min_order_qty]" value="' . $f('min_order_qty') . '" class="small-text" autocomplete="off"> unité(s) de vente');
        echo '</tbody></table>';

        echo '<h4>Paliers de prix dégressifs</h4><p class="description">Enregistrés mais <strong>non appliqués</strong> tant que le moteur de tarification (W5.2) n\'est pas validé. Quantités croissantes, prix décroissants et inférieurs au prix de vente.</p>';
        echo '<table class="widefat massassi-tiers"><thead><tr><th>À partir de (quantité)</th><th>Prix unitaire (FCFA)</th></tr></thead><tbody>';
        $tiers = is_array($v['tiers']) ? array_values($v['tiers']) : [];
        for ($i = 0; $i < ProductSpec::MAX_TIERS; $i++) {
            $q = isset($tiers[$i]) ? (string) ($tiers[$i][0] ?? '') : '';
            $p = isset($tiers[$i]) ? (string) ($tiers[$i][1] ?? '') : '';
            echo '<tr><td><input type="text" inputmode="numeric" name="massassi[tiers][' . $i . '][0]" value="' . esc_attr($q) . '" class="small-text" aria-label="Quantité du palier ' . ($i + 1) . '"></td>'
                . '<td><input type="text" inputmode="numeric" name="massassi[tiers][' . $i . '][1]" value="' . esc_attr($p) . '" class="small-text" aria-label="Prix du palier ' . ($i + 1) . '"></td></tr>';
        }
        echo '</tbody></table>';

        echo '<h4>Informations produit</h4><table class="form-table massassi-table"><tbody>';
        self::row('Origine', '<input type="text" name="massassi[origin]" value="' . $f('origin') . '" maxlength="80" class="regular-text">');
        self::row('Calibre / qualité', '<input type="text" name="massassi[grade]" value="' . $f('grade') . '" maxlength="80" class="regular-text">');
        echo '</tbody></table>';

        echo '<h4>Contrôle du nom</h4><table class="form-table massassi-table"><tbody>';
        self::row('Nom à vérifier', '<label><input type="checkbox" name="massassi[name_check]" value="1"' . checked((bool) $v['name_check'], true, false) . '> Le nom (souvent local) reste à confirmer avant publication</label>');
        self::row('Note de vérification', '<input type="text" name="massassi[to_verify]" value="' . $f('to_verify') . '" maxlength="400" class="large-text">');
        echo '</tbody></table>';

        if ($costs) {
            echo '<h4 class="massassi-private">Privé — jamais exposé publiquement</h4><table class="form-table massassi-table massassi-private"><tbody>';
            self::row('Prix d\'achat (FCFA)', '<input type="text" inputmode="numeric" name="massassi[purchase_price_fcfa]" value="' . $f('purchase_price_fcfa') . '" class="small-text" autocomplete="off">');
            $m = self::marginText($v);
            self::row('Marge calculée', '<span>' . esc_html($m ?: 'Renseignez prix de vente et prix d\'achat') . '</span>');
            self::row('Marge cible (%)', '<input type="text" inputmode="decimal" name="massassi[margin_target_pct]" value="' . $f('margin_target_pct') . '" class="small-text" autocomplete="off">');
            self::row('Fournisseur', '<input type="text" name="massassi[supplier]" value="' . $f('supplier') . '" maxlength="120" class="regular-text">');
            self::row('Date du relevé', '<input type="date" name="massassi[survey_date]" value="' . $f('survey_date') . '">');
            self::row('Source du relevé', '<input type="text" name="massassi[survey_source]" value="' . $f('survey_source') . '" maxlength="200" class="regular-text">');
            self::row('Notes internes', '<textarea name="massassi[internal_notes]" rows="3" maxlength="2000" class="large-text">' . esc_textarea((string) $v['internal_notes']) . '</textarea>');
            echo '</tbody></table>';
        }
        echo '</div>';
    }

    public static function save(int $postId, \WP_Post $post): void
    {
        if ((defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) || wp_is_post_revision($postId)) {
            return;
        }
        $in = AdminInput::post();
        if (!isset($in['massassi_product_nonce']) || !is_string($in['massassi_product_nonce']) || !wp_verify_nonce($in['massassi_product_nonce'], self::NONCE_ACTION . $postId)) {
            return;
        }
        if (!current_user_can('edit_post', $postId) || !current_user_can(Capabilities::MANAGE_CATALOGUE)) {
            return;
        }
        $raw = isset($in['massassi']) && is_array($in['massassi']) ? $in['massassi'] : [];
        $allowed = array_keys(ProductSpec::FIELDS);
        if (!current_user_can(Capabilities::VIEW_COSTS)) {
            // Un compte sans ce droit ne peut ni lire ni écrire les champs privés, hormis l'indicateur et la note de vérification du nom.
            $allowed = array_values(array_diff($allowed, ProductSpec::privateFields()));
            $allowed[] = 'name_check';
            $allowed[] = 'to_verify';
        }
        $input = [];
        foreach ($allowed as $field) {
            if ($field === 'name_check') {
                $input[$field] = isset($raw['name_check']) ? '1' : '0';
            } elseif (array_key_exists($field, $raw)) {
                $input[$field] = $raw[$field];
            }
        }
        $current = ProductStore::read($postId);
        $res = ProductSpec::apply($current, $input);
        if ($res['errors']) {
            set_transient('massassi_form_' . get_current_user_id() . '_' . $postId, ['input' => self::displayable($input)], 300);
            $msgs = [];
            foreach ($res['errors'] as $f => $e) {
                $msgs[] = self::fieldLabel($f) . ' : ' . ProductSpec::message($e);
            }
            self::flash('error', 'Fiche MASSASSI non enregistrée. ' . implode(' ', $msgs));
            return;
        }
        ProductStore::write($postId, array_map(fn ($c) => $c[1], $res['changed']));
        foreach ($res['warnings'] as $w) {
            $missing = array_filter(explode(',', substr($w, (int) strpos($w, ':') + 1)));
            self::flash('warning', ProductSpec::message($w) . ' Champs manquants : ' . implode(', ', array_map([self::class, 'fieldLabel'], $missing)) . '.');
        }
    }

    // ---------------------------------------------------------------- aides

    /** @param array<string,mixed> $input @return array<string,mixed> */
    private static function displayable(array $input): array
    {
        $out = [];
        foreach ($input as $k => $v) {
            $out[$k] = is_array($v) ? $v : (string) $v;
        }
        if (isset($out['tiers']) && is_array($out['tiers'])) {
            $out['tiers'] = array_values(array_filter($out['tiers'], 'is_array'));
        }
        if (isset($out['name_check'])) {
            $out['name_check'] = $out['name_check'] === '1';
        }
        return $out;
    }

    public static function flash(string $type, string $message): void
    {
        $key = 'massassi_notice_' . get_current_user_id();
        $all = get_transient($key);
        $all = is_array($all) ? $all : [];
        $all[] = [$type, $message];
        set_transient($key, array_slice($all, -5), 300);
    }

    public static function notices(): void
    {
        $key = 'massassi_notice_' . get_current_user_id();
        $all = get_transient($key);
        if (!is_array($all) || !$all) {
            return;
        }
        delete_transient($key);
        foreach ($all as [$type, $msg]) {
            $class = in_array($type, ['error', 'warning', 'success'], true) ? $type : 'info';
            echo '<div class="notice notice-' . esc_attr($class) . ' is-dismissible"><p>' . esc_html((string) $msg) . '</p></div>';
        }
    }

    private static function row(string $label, string $control): void
    {
        // $control est produit par ce fichier uniquement, avec des valeurs déjà échappées.
        echo '<tr><th scope="row">' . esc_html($label) . '</th><td>' . $control . '</td></tr>';
    }

    /** @param array<string,string> $options */
    private static function select(string $field, array $options, string $current): string
    {
        $h = '<select name="massassi[' . esc_attr($field) . ']">';
        foreach ($options as $v => $l) {
            $h .= '<option value="' . esc_attr((string) $v) . '"' . selected($current, (string) $v, false) . '>' . esc_html((string) $l) . '</option>';
        }
        return $h . '</select>';
    }

    public static function fieldLabel(string $f): string
    {
        return [
            'commercial_status' => 'Statut commercial', 'sale_price_fcfa' => 'Prix de vente', 'pack_unit' => 'Conditionnement', 'pack_unit_other' => 'Unité « autre »',
            'pack_qty' => 'Quantité par conditionnement', 'pack_content_unit' => 'Unité du contenu', 'pack_label' => 'Libellé du conditionnement', 'min_order_qty' => 'Quantité minimale',
            'tiers' => 'Paliers', 'availability' => 'Disponibilité', 'availability_note' => 'Précision de disponibilité', 'origin' => 'Origine', 'grade' => 'Calibre / qualité',
            'purchase_price_fcfa' => 'Prix d\'achat', 'supplier' => 'Fournisseur', 'margin_target_pct' => 'Marge cible', 'internal_notes' => 'Notes internes', 'to_verify' => 'Note de vérification',
            'name_check' => 'Nom à vérifier', 'survey_date' => 'Date du relevé', 'survey_source' => 'Source du relevé',
        ][$f] ?? $f;
    }

    public static function money(int $n): string
    {
        return number_format($n, 0, ',', "\u{202F}") . "\u{00A0}FCFA";
    }

    /** @param array<string,mixed> $v */
    public static function packText(array $v): string
    {
        $unit = $v['pack_unit'] === 'autre' ? (string) $v['pack_unit_other'] : (string) (ProductSpec::UNITS[$v['pack_unit']] ?? '');
        if ($unit === '') {
            return (string) $v['pack_label'];
        }
        $qty = $v['pack_qty'] !== '' ? ' de ' . $v['pack_qty'] . ' ' . (ProductSpec::CONTENT_UNITS[$v['pack_content_unit']] ?? '') : '';
        return trim($unit . $qty);
    }

    /** @param array<string,mixed> $v */
    public static function marginText(array $v): string
    {
        if (!is_int($v['sale_price_fcfa']) || !is_int($v['purchase_price_fcfa'])) {
            return '';
        }
        $m = $v['sale_price_fcfa'] - $v['purchase_price_fcfa'];
        return self::money($m) . ' (' . number_format($m / $v['sale_price_fcfa'] * 100, 1, ',', '') . ' %)';
    }

    public static function css(): void
    {
        $screen = function_exists('get_current_screen') ? get_current_screen() : null;
        if (!$screen || !in_array($screen->id, ['edit-product', 'product'], true)) {
            return;
        }
        echo '<style>
.massassi-box h4{margin:18px 0 6px;font-size:13px}.massassi-box h4.massassi-private{color:#8a2424}
.massassi-table th{width:230px;padding:8px 10px 8px 0}.massassi-table td{padding:6px 0}
.massassi-private{border-left:3px solid #d63638;padding-left:10px}.massassi-tiers{max-width:420px}.massassi-tiers td,.massassi-tiers th{padding:4px 8px}
.massassi-cs{display:inline-block;padding:2px 8px;border:1px solid #c3c4c7;border-radius:3px;background:#f6f7f7;font-weight:600;font-size:12px;line-height:1.5;white-space:nowrap}
.massassi-cs-commande_directe{border-color:#00a32a;color:#007017;background:#edfaef}.massassi-cs-prix_sur_demande{border-color:#2271b1;color:#135e96;background:#f0f6fc}.massassi-cs-indisponible{border-color:#a7aaad;color:#50575e}
.massassi-check{display:inline-block;padding:1px 6px;border:1px solid #dba617;border-radius:3px;background:#fcf9e8;color:#614a00;font-size:12px}
/* Liste des produits : tableau compact, largeurs fixes pour les colonnes MASSASSI, lignes basses. */
.post-type-product .wp-list-table th.column-thumb,.post-type-product .wp-list-table td.column-thumb{width:52px;padding-left:4px;padding-right:4px}
.post-type-product .wp-list-table td.column-thumb img{width:34px;height:34px;object-fit:cover;border-radius:3px}
.post-type-product .wp-list-table td,.post-type-product .wp-list-table tbody th.column-name,.post-type-product .wp-list-table tbody th.check-column{padding-top:7px;padding-bottom:7px;vertical-align:middle;line-height:1.3}
.post-type-product .wp-list-table tbody th.check-column{padding-left:3px}
.post-type-product .wp-list-table .column-name{position:relative;height:1px;vertical-align:top!important}
.post-type-product .wp-list-table .column-name .row-actions{position:absolute;left:-9999em;bottom:1px;padding:0;margin:0}
.post-type-product .wp-list-table tr:hover .column-name .row-actions,.post-type-product .wp-list-table .column-name .row-actions.visible{left:10px}
.post-type-product .wp-list-table .column-name strong{display:block}
.post-type-product .wp-list-table{table-layout:auto}
.post-type-product .wp-list-table th.column-name{min-width:200px}
.post-type-product .wp-list-table .column-name .row-title{font-weight:600}
.column-massassi_code,.column-massassi_cstatus,.column-massassi_pack,.column-massassi_check{white-space:nowrap}
.column-massassi_price,.column-massassi_margin,.column-massassi_min{white-space:nowrap;text-align:right}
.post-type-product .wp-list-table th.column-product_cat,.post-type-product .wp-list-table td.column-product_cat{min-width:120px}
.post-type-product .wp-list-table td.column-date,.post-type-product .wp-list-table td.column-product_tag{white-space:nowrap}
/* Filtres sur une seule ligne, sans les filtres WooCommerce inutiles en B2B de gros (type, stock, visibilité, marque). */
.post-type-product .tablenav.top .actions{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center;padding:0}
.post-type-product .tablenav.top .actions select{max-width:170px;margin:0}
.post-type-product .tablenav.top select[name=product_type],.post-type-product .tablenav.top select[name=stock_status],.post-type-product .tablenav.top select[name=catalog_visibility],.post-type-product .tablenav.top select[name=product_brand]{display:none}
@media (max-width:1180px){#posts-filter{overflow-x:auto}.post-type-product .wp-list-table th,.post-type-product .wp-list-table td{padding-left:6px;padding-right:6px}.post-type-product .wp-list-table th.column-product_cat,.post-type-product .wp-list-table td.column-product_cat,.post-type-product .wp-list-table th.column-massassi_check,.post-type-product .wp-list-table td.column-massassi_check{display:none}}
#woocommerce-product-data .options_group.pricing,#woocommerce-product-data ._regular_price_field,#woocommerce-product-data ._sale_price_field{display:none}
</style>';
    }
}
