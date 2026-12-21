<?php
/**
 * Plugin Name: Massassi B2B
 * Description: Backend headless MASSASSI-AGRO : commandes « À confirmer », demandes de devis, API privée massassi/v1, journal d'audit. Administration du catalogue, contrôle serveur des commandes, catalogue en lecture seule pour le site (0.3.0).
 * Version: 0.3.0
 * Requires at least: 7.0
 * Requires PHP: 8.1
 * Requires Plugins: woocommerce
 * Author: MASSASSI-AGRO
 * License: Proprietary
 * Text Domain: massassi-b2b
 */
if (!defined('ABSPATH')) {
    exit;
}

define('MASSASSI_B2B_VERSION', '0.3.0');
define('MASSASSI_B2B_FILE', __FILE__);

require_once __DIR__ . '/src/autoload.php';
foreach (['Installer', 'WpdbIdempotencyRepository', 'WpdbAuditLog', 'OrderStatus', 'QuotePostType', 'QuoteAdmin', 'OrderAdmin', 'RecordRepository', 'EmailNotifier', 'EventPublisher', 'AdminInput', 'ProductStore', 'ProductAdmin', 'CatalogueImportPage', 'ReferencePriceAdmin', 'RestController'] as $massassi_c) {
    require_once __DIR__ . '/src/Wp/' . $massassi_c . '.php';
}
unset($massassi_c);

register_activation_hook(__FILE__, ['Massassi\\B2B\\Wp\\Installer', 'activate']);

// Compatibilité avec le stockage haute performance des commandes (HPOS) : à déclarer avant l'initialisation de WooCommerce.
add_action('before_woocommerce_init', function () {
    if (class_exists('\\Automattic\\WooCommerce\\Utilities\\FeaturesUtil')) {
        \Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility('custom_order_tables', __FILE__, true);
    }
});

add_action('plugins_loaded', function () {
    if (!class_exists('WooCommerce')) {
        return; // WooCommerce absent : le plugin reste inerte
    }
    Massassi\B2B\Wp\Installer::maybeUpgrade();
    Massassi\B2B\Wp\OrderStatus::hooks();
    Massassi\B2B\Wp\QuotePostType::hooks();
    if (is_admin()) {
        Massassi\B2B\Wp\QuoteAdmin::hooks();
        Massassi\B2B\Wp\OrderAdmin::hooks();
        Massassi\B2B\Wp\ProductAdmin::hooks();
        Massassi\B2B\Wp\CatalogueImportPage::hooks();
        Massassi\B2B\Wp\ReferencePriceAdmin::hooks();
    }
    Massassi\B2B\Wp\RestController::hooks();
}, 20);
