<?php
declare(strict_types=1);

namespace Massassi\B2B\Wp;

use Massassi\B2B\Domain\Capabilities;

/** Activation : contrôle des prérequis, tables, capacités. N'écrit aucune règle commerciale et ne touche à aucun réglage WooCommerce. */
final class Installer
{
    public const DB_VERSION = '1';
    public const OPTION_DB_VERSION = 'massassi_b2b_db_version';

    public static function activate(): void
    {
        if (version_compare(PHP_VERSION, '8.1', '<') || !class_exists('WooCommerce')) {
            deactivate_plugins(plugin_basename(MASSASSI_B2B_FILE));
            wp_die('Massassi B2B exige PHP 8.1 ou plus et WooCommerce actif.', 'Prérequis manquants', ['back_link' => true]);
        }
        self::migrate();
        self::syncCapabilities();
    }

    /** Appelé aussi au chargement : rattrape une mise à jour du plugin sans réactivation. */
    public static function maybeUpgrade(): void
    {
        if (get_option(self::OPTION_DB_VERSION) !== self::DB_VERSION) {
            self::migrate();
        }
        self::syncCapabilities();
    }

    private static function migrate(): void
    {
        global $wpdb;
        require_once ABSPATH . 'wp-admin/includes/upgrade.php';
        $charset = $wpdb->get_charset_collate();
        $idem = $wpdb->prefix . 'massassi_idempotency';
        $audit = $wpdb->prefix . 'massassi_audit';

        // key_hash = clé primaire : c'est la contrainte d'unicité qui garantit l'idempotence sous concurrence.
        dbDelta("CREATE TABLE {$idem} (
            key_hash CHAR(64) NOT NULL,
            request_hash CHAR(64) NOT NULL,
            kind VARCHAR(10) NOT NULL,
            ref VARCHAR(32) NOT NULL,
            state VARCHAR(10) NOT NULL DEFAULT 'pending',
            created_at DATETIME NOT NULL,
            PRIMARY KEY  (key_hash),
            UNIQUE KEY ref (ref)
        ) {$charset};");

        dbDelta("CREATE TABLE {$audit} (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
            created_at DATETIME NOT NULL,
            actor BIGINT UNSIGNED NOT NULL DEFAULT 0,
            action VARCHAR(40) NOT NULL,
            kind VARCHAR(10) NOT NULL,
            ref VARCHAR(32) NOT NULL,
            result VARCHAR(20) NOT NULL,
            PRIMARY KEY  (id),
            KEY ref (ref),
            KEY created_at (created_at)
        ) {$charset};");

        update_option(self::OPTION_DB_VERSION, self::DB_VERSION, false);
    }

    /** Ajoute les capacités du plugin aux rôles prévus ; ne retire rien d'autre. Le rôle technique est créé s'il manque. */
    public static function syncCapabilities(): void
    {
        foreach (Capabilities::roleMap() as $role => $caps) {
            $r = get_role($role);
            if (!$r && $role === Capabilities::ROLE_API) {
                $r = add_role($role, 'Massassi API (technique)', []);
            }
            if (!$r) {
                continue;
            }
            foreach ($caps as $cap) {
                if (empty($r->capabilities[$cap])) {
                    $r->add_cap($cap);
                }
            }
        }
    }
}
