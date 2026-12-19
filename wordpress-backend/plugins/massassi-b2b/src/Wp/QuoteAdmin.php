<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

use Massassi\B2B\Domain\QuoteView;

/**
 * Interface d'administration des demandes de devis (v0.1.1) : liste exploitable au quotidien et fiche en lecture seule.
 * Composants natifs de WordPress uniquement (tableau de liste, boîtes « postbox », vues, filtres).
 *
 * Périmètre volontairement limité : consultation, recherche, filtres, mise à la corbeille.
 * Ni PDF, ni négociation, ni acceptation, ni conversion en commande (phases 2 et 3).
 * Le statut « Privé » de WordPress (confidentialité du devis) n'est ni modifié ni exposé : on affiche le statut métier.
 */
final class QuoteAdmin
{
    private const FILTERS = ['massassi_status', 'massassi_mode', 'massassi_when'];

    public static function hooks(): void
    {
        $t = QuotePostType::TYPE;
        add_filter('query_vars', [self::class, 'queryVars']);
        add_action('pre_get_posts', [self::class, 'adjustQuery']);
        add_filter('posts_search', [self::class, 'search'], 10, 2);

        add_filter("manage_{$t}_posts_columns", [self::class, 'columns']);
        add_action("manage_{$t}_posts_custom_column", [self::class, 'cell'], 10, 2);
        add_filter("manage_edit-{$t}_sortable_columns", [self::class, 'sortable']);
        add_filter('list_table_primary_column', [self::class, 'primaryColumn'], 10, 2);
        add_filter("views_edit-{$t}", [self::class, 'views']);
        add_filter("bulk_actions-edit-{$t}", [self::class, 'bulkActions']);
        add_filter('post_row_actions', [self::class, 'rowActions'], 10, 2);
        add_filter('display_post_states', [self::class, 'postStates'], 10, 2);
        add_filter('months_dropdown_results', [self::class, 'monthsDropdown'], 10, 2);
        add_action('restrict_manage_posts', [self::class, 'filterBar'], 10, 2);

        add_action("add_meta_boxes_{$t}", [self::class, 'metaBoxes']);
        add_action('admin_head', [self::class, 'css']);
    }

    // ---------------------------------------------------------------- requête

    /** @param list<string> $vars @return list<string> */
    public static function queryVars(array $vars): array
    {
        return array_merge($vars, self::FILTERS);
    }

    public static function adjustQuery(\WP_Query $q): void
    {
        if (!is_admin() || !$q->is_main_query() || $q->get('post_type') !== QuotePostType::TYPE) {
            return;
        }
        $meta = [];

        $status = (string) $q->get('massassi_status');
        if ($status !== '' && isset(QuoteView::STATUSES[$status])) {
            $meta[] = ['key' => RecordRepository::META_STATUS, 'value' => $status];
        }
        $mode = (string) $q->get('massassi_mode');
        if (in_array($mode, ['retrait', 'transport'], true)) {
            $meta[] = ['key' => '_massassi_q_mode', 'value' => $mode];
        }
        $today = current_time('Y-m-d');
        switch ((string) $q->get('massassi_when')) {
            case 'week':
                $meta[] = ['key' => '_massassi_q_desired', 'value' => [$today, gmdate('Y-m-d', strtotime($today . ' +7 days'))], 'compare' => 'BETWEEN', 'type' => 'DATE'];
                break;
            case 'past':
                $meta[] = ['key' => '_massassi_q_desired', 'value' => $today, 'compare' => '<', 'type' => 'DATE'];
                $meta[] = ['key' => '_massassi_q_desired', 'value' => '', 'compare' => '!='];
                break;
            case 'none':
                $meta[] = ['key' => '_massassi_q_desired', 'value' => '', 'compare' => '='];
                break;
        }
        if ($meta) {
            $meta['relation'] = 'AND';
            $q->set('meta_query', $meta);
        }

        switch ((string) $q->get('orderby')) {
            case 'massassi_total':
                $q->set('meta_key', '_massassi_q_total');
                $q->set('orderby', 'meta_value_num');
                break;
            case 'massassi_desired':
                $q->set('meta_key', '_massassi_q_desired');
                $q->set('orderby', 'meta_value');
                break;
        }
    }

    /**
     * Recherche : référence, nom, entreprise, téléphone, e-mail, besoin, lieu, noms de produits
     * (index `_massassi_search`, en minuscules). Chaque mot saisi doit se retrouver (ET).
     */
    public static function search(string $search, \WP_Query $q): string
    {
        global $wpdb;
        if (!is_admin() || !$q->is_main_query() || $q->get('post_type') !== QuotePostType::TYPE) {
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
                " AND ({$wpdb->posts}.post_title LIKE %s OR EXISTS (SELECT 1 FROM {$wpdb->postmeta} sm WHERE sm.post_id = {$wpdb->posts}.ID AND sm.meta_key = %s AND sm.meta_value LIKE %s))",
                $like,
                '_massassi_search',
                $like
            );
        }
        return $sql;
    }

    // ---------------------------------------------------------------- liste

    /** @param array<string,string> $cols @return array<string,string> */
    public static function columns(array $cols): array
    {
        return [
            'cb'               => $cols['cb'] ?? '<input type="checkbox" />',
            'massassi_ref'     => 'Référence',
            'massassi_client'  => 'Client',
            'massassi_company' => 'Entreprise',
            'massassi_status'  => 'Statut',
            'massassi_total'   => 'Montant indicatif',
            'massassi_received' => 'Reçue le',
            'massassi_desired' => 'Date souhaitée',
        ];
    }

    /** @param array<string,mixed> $cols @return array<string,mixed> */
    public static function sortable(array $cols): array
    {
        return [
            'massassi_ref'      => ['title', false],
            'massassi_total'    => ['massassi_total', true],
            'massassi_received' => ['date', true],
            'massassi_desired'  => ['massassi_desired', true],
        ];
    }

    public static function primaryColumn(string $default, string $screenId): string
    {
        return $screenId === 'edit-' . QuotePostType::TYPE ? 'massassi_ref' : $default;
    }

    public static function cell(string $column, int $postId): void
    {
        $s = QuoteView::summary(self::payload($postId));
        switch ($column) {
            case 'massassi_ref':
                $ref = (string) get_post_meta($postId, RecordRepository::META_REF, true) ?: get_the_title($postId);
                printf('<strong><a class="row-title" href="%s">%s</a></strong>', esc_url((string) get_edit_post_link($postId)), esc_html($ref));
                break;
            case 'massassi_client':
                echo esc_html($s['name'] !== '' ? $s['name'] : '—');
                if ($s['phone'] !== '') {
                    echo '<br><span class="description">' . esc_html($s['phone']) . '</span>';
                }
                break;
            case 'massassi_company':
                echo esc_html($s['company'] !== '' ? $s['company'] : '—');
                break;
            case 'massassi_status':
                $code = (string) get_post_meta($postId, RecordRepository::META_STATUS, true);
                printf('<span class="massassi-status massassi-status-%s">%s</span>', esc_attr($code), esc_html(QuoteView::statusLabel($code)));
                if ($s['manualReview']) {
                    echo '<br><span class="description">Revue manuelle</span>';
                }
                break;
            case 'massassi_total':
                echo $s['total'] > 0 ? esc_html(QuoteView::money($s['total'])) : '—';
                break;
            case 'massassi_received':
                echo esc_html(get_the_date('d/m/Y', $postId)) . '<br><span class="description">' . esc_html(get_the_time('H:i', $postId)) . '</span>';
                break;
            case 'massassi_desired':
                echo esc_html(QuoteView::date($s['desiredDate']));
                break;
        }
    }

    /** @param array<string,string> $views @return array<string,string> */
    public static function views(array $views): array
    {
        global $wpdb;
        $rows = $wpdb->get_results($wpdb->prepare(
            "SELECT m.meta_value AS s, COUNT(*) AS n FROM {$wpdb->postmeta} m INNER JOIN {$wpdb->posts} p ON p.ID = m.post_id
             WHERE m.meta_key = %s AND p.post_type = %s AND p.post_status <> 'trash' GROUP BY m.meta_value",
            RecordRepository::META_STATUS,
            QuotePostType::TYPE
        ));
        $counts = [];
        $total = 0;
        foreach ((array) $rows as $r) {
            $counts[(string) $r->s] = (int) $r->n;
            $total += (int) $r->n;
        }
        $base = admin_url('edit.php?post_type=' . QuotePostType::TYPE);
        $cur = (string) get_query_var('massassi_status');
        $inTrash = (string) get_query_var('post_status') === 'trash';
        $out = [];
        $out['all'] = sprintf('<a href="%s"%s>Toutes <span class="count">(%d)</span></a>', esc_url($base), $cur === '' && !$inTrash ? ' class="current" aria-current="page"' : '', $total);
        foreach (QuoteView::STATUSES as $code => $label) {
            if (empty($counts[$code])) {
                continue;
            }
            $out['massassi_' . $code] = sprintf(
                '<a href="%s"%s>%s <span class="count">(%d)</span></a>',
                esc_url(add_query_arg('massassi_status', $code, $base)),
                $cur === $code ? ' class="current" aria-current="page"' : '',
                esc_html($label),
                $counts[$code]
            );
        }
        if (isset($views['trash'])) {
            $out['trash'] = $views['trash'];
        }
        return $out;
    }

    /** @param array<string,string> $actions @return array<string,string> */
    public static function bulkActions(array $actions): array
    {
        unset($actions['edit']); // rien à modifier en masse : les demandes sont en lecture seule
        return $actions;
    }

    /** @param array<string,string> $actions @return array<string,string> */
    public static function rowActions(array $actions, \WP_Post $post): array
    {
        if ($post->post_type !== QuotePostType::TYPE) {
            return $actions;
        }
        unset($actions['inline hide-if-no-js'], $actions['view']);
        if (isset($actions['edit'])) {
            $actions['edit'] = str_replace('>Modifier<', '>Consulter<', $actions['edit']);
        }
        return $actions;
    }

    /** @param array<string,string> $states @return array<string,string> */
    public static function postStates(array $states, \WP_Post $post): array
    {
        if ($post->post_type === QuotePostType::TYPE) {
            unset($states['private']); // la confidentialité reste « privée » ; seul le statut métier est affiché
        }
        return $states;
    }

    /** @param mixed $months @return mixed */
    public static function monthsDropdown($months, string $postType)
    {
        return $postType === QuotePostType::TYPE ? [] : $months;
    }

    public static function filterBar(string $postType, string $which = 'top'): void
    {
        if ($postType !== QuotePostType::TYPE || $which !== 'top') {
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
        $sel('massassi_status', 'Tous les statuts', QuoteView::STATUSES);
        $sel('massassi_mode', 'Retrait et livraison', ['retrait' => 'Retrait sur place', 'transport' => 'Livraison']);
        $sel('massassi_when', 'Toutes les dates souhaitées', ['week' => 'Dans les 7 jours', 'past' => 'Date dépassée', 'none' => 'Sans date souhaitée']);
    }

    // ---------------------------------------------------------------- fiche

    public static function metaBoxes(): void
    {
        $t = QuotePostType::TYPE;
        remove_meta_box('submitdiv', $t, 'side'); // « Publier / Visibilité : Privée » n'a aucun sens ici
        add_meta_box('massassi_summary', 'Traitement', [self::class, 'boxSummary'], $t, 'side', 'high');
        add_meta_box('massassi_actions', 'Actions', [self::class, 'boxActions'], $t, 'side', 'default');
        add_meta_box('massassi_customer', 'Client', [self::class, 'boxCustomer'], $t, 'normal', 'high');
        add_meta_box('massassi_terms', 'Modalités et date souhaitée', [self::class, 'boxTerms'], $t, 'normal', 'default');
        add_meta_box('massassi_lines', 'Produits demandés', [self::class, 'boxLines'], $t, 'normal', 'default');
        add_meta_box('massassi_notes', 'Commentaires et revue manuelle', [self::class, 'boxNotes'], $t, 'normal', 'default');
    }

    public static function boxSummary(\WP_Post $post): void
    {
        $code = (string) get_post_meta($post->ID, RecordRepository::META_STATUS, true);
        $s = QuoteView::summary(self::payload($post->ID));
        $ref = (string) get_post_meta($post->ID, RecordRepository::META_REF, true) ?: $post->post_title;
        echo '<p><strong style="font-size:15px">' . esc_html($ref) . '</strong></p>';
        echo '<p><span class="massassi-status massassi-status-' . esc_attr($code) . '">' . esc_html(QuoteView::statusLabel($code)) . '</span></p>';
        echo '<p>Reçue le ' . esc_html(get_the_date('d/m/Y', $post)) . ' à ' . esc_html(get_the_time('H:i', $post)) . '<br>Origine : ' . esc_html(QuoteView::sourceLabel($s['source'])) . '</p>';
        echo '<p class="description">Les prix sont ceux du catalogue du site au moment de la demande. Ils restent <strong>à vérifier</strong> : aucun devis ferme n’est émis automatiquement.</p>';
    }

    public static function boxActions(\WP_Post $post): void
    {
        echo '<p><a href="' . esc_url(admin_url('edit.php?post_type=' . QuotePostType::TYPE)) . '">&larr; Retour à la liste</a></p>';
        if (current_user_can('delete_post', $post->ID)) {
            echo '<p><a class="submitdelete" style="color:#b32d2e" href="' . esc_url((string) get_delete_post_link($post->ID)) . '">Mettre à la corbeille</a></p>';
        }
        echo '<p class="description">La fiche est en lecture seule. Le suivi (analyse, envoi, acceptation) viendra dans une prochaine phase.</p>';
    }

    public static function boxCustomer(\WP_Post $post): void
    {
        $s = QuoteView::summary(self::payload($post->ID));
        $phone = $s['phone'] !== '' ? '<a href="' . esc_url('tel:' . preg_replace('/[^\d+]/', '', $s['phone'])) . '">' . esc_html($s['phone']) . '</a>' : '—';
        $mail = $s['email'] !== '' ? '<a href="' . esc_url('mailto:' . $s['email']) . '">' . esc_html($s['email']) . '</a>' : '—';
        self::kv([
            'Nom' => esc_html($s['name'] ?: '—'),
            'Entreprise' => esc_html($s['company'] ?: '—'),
            'Profil' => esc_html(QuoteView::profileLabel($s['profile'])),
            'Téléphone' => $phone,
            'E-mail' => $mail,
        ]);
    }

    public static function boxTerms(\WP_Post $post): void
    {
        $s = QuoteView::summary(self::payload($post->ID));
        $rows = [
            'Besoin exprimé' => nl2br(esc_html($s['need'] !== '' ? QuoteView::needLabel($s['need']) : '—')),
            'Retrait ou livraison' => esc_html(QuoteView::fulfilmentLabel($s['fulfilment'])),
        ];
        if ($s['fulfilment'] === 'transport' || $s['deliveryPlace'] !== '') {
            $rows['Adresse ou zone de livraison'] = nl2br(esc_html($s['deliveryPlace'] ?: '—'));
        }
        $rows['Date souhaitée'] = esc_html(QuoteView::date($s['desiredDate']));
        self::kv($rows);
    }

    public static function boxLines(\WP_Post $post): void
    {
        $s = QuoteView::summary(self::payload($post->ID));
        if (!$s['lines']) {
            echo '<p>Aucun produit du catalogue dans cette demande.</p>';
        } else {
            echo '<table class="widefat striped"><thead><tr><th>Produit</th><th>Conditionnement</th><th style="text-align:right">Prix unitaire</th><th style="text-align:right">Quantité</th><th style="text-align:right">Total</th></tr></thead><tbody>';
            foreach ($s['lines'] as $l) {
                $l = is_array($l) ? $l : [];
                printf(
                    '<tr><td>%s%s</td><td>%s</td><td style="text-align:right">%s</td><td style="text-align:right">%s</td><td style="text-align:right">%s</td></tr>',
                    esc_html((string) ($l['name'] ?? '')),
                    !empty($l['sku']) ? '<br><span class="description">Réf. ' . esc_html((string) $l['sku']) . '</span>' : '',
                    esc_html((string) (($l['pack'] ?? '') !== '' ? $l['pack'] : '—')),
                    esc_html(QuoteView::money((int) ($l['unitPrice'] ?? 0))),
                    esc_html((string) (int) ($l['qty'] ?? 0)),
                    esc_html(QuoteView::money((int) ($l['lineTotal'] ?? 0)))
                );
            }
            echo '</tbody><tfoot><tr><th colspan="4" style="text-align:right">Total indicatif</th><th style="text-align:right">' . esc_html(QuoteView::money($s['total'])) . '</th></tr></tfoot></table>';
        }
        if ($s['offCatalogNeed'] !== '') {
            echo '<h4 style="margin:16px 0 4px">Besoin hors catalogue</h4><p>' . nl2br(esc_html($s['offCatalogNeed'])) . '</p>';
        }
    }

    public static function boxNotes(\WP_Post $post): void
    {
        $s = QuoteView::summary(self::payload($post->ID));
        $review = $s['manualReview']
            ? '<ul style="margin:0;list-style:disc;padding-left:18px"><li>' . implode('</li><li>', array_map(static fn ($c) => esc_html(QuoteView::reviewLabel($c)), $s['manualReview'])) . '</li></ul>'
            : 'Aucun motif.';
        self::kv([
            'Commentaire du client' => nl2br(esc_html($s['message'] ?: '—')),
            'Note sur la commande' => nl2br(esc_html($s['orderNote'] ?: '—')),
            'Code promotionnel saisi' => esc_html($s['couponCode'] ?: '—'),
            'Motifs de revue manuelle' => $review,
        ]);
    }

    /** @param array<string,string> $rows étiquette => HTML déjà échappé */
    private static function kv(array $rows): void
    {
        echo '<table class="form-table massassi-kv" role="presentation"><tbody>';
        foreach ($rows as $label => $html) {
            echo '<tr><th scope="row">' . esc_html($label) . '</th><td>' . $html . '</td></tr>';
        }
        echo '</tbody></table>';
    }

    // ---------------------------------------------------------------- style

    public static function css(): void
    {
        $screen = function_exists('get_current_screen') ? get_current_screen() : null;
        if (!$screen || !in_array($screen->id, ['edit-' . QuotePostType::TYPE, QuotePostType::TYPE], true)) {
            return;
        }
        echo '<style>
.massassi-status{display:inline-block;padding:2px 8px;border:1px solid #c3c4c7;border-radius:3px;background:#f6f7f7;font-weight:600;font-size:12px;line-height:1.5}
.massassi-status-demande_recue{border-color:#2271b1;color:#135e96;background:#f0f6fc}
.massassi-status-accepte,.massassi-status-converti{border-color:#00a32a;color:#007017;background:#edfaef}
.massassi-status-refuse,.massassi-status-annule,.massassi-status-expire{border-color:#a7aaad;color:#50575e}
.column-massassi_ref{width:150px}.column-massassi_ref .row-title{white-space:nowrap}
.column-massassi_status{width:125px}.column-massassi_total{width:120px;text-align:right;white-space:nowrap}
.column-massassi_received{width:90px}.column-massassi_desired{width:100px;white-space:nowrap}
.column-massassi_client,.column-massassi_company{overflow-wrap:anywhere}
.massassi-kv th{width:200px;padding:10px 10px 10px 0}.massassi-kv td{padding:10px 0}
#massassi_summary .inside p:first-child{margin-top:0}
</style>';
    }

    /** @return array<string,mixed> */
    private static function payload(int $postId): array
    {
        $d = json_decode((string) get_post_meta($postId, RecordRepository::META_PAYLOAD, true), true);
        return is_array($d) ? $d : [];
    }
}
