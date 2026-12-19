<?php
/**
 * Plugin Name: Massassi Hardening
 * Description: Backend headless : toute requête REST exige un utilisateur authentifié (cookie + nonce ou mot de passe d'application). XML-RPC désactivé. Aucune règle commerciale.
 * Version: 1.1.1
 *
 * Copie versionnée du fichier installé dans wp-content/mu-plugins/ sur l'hébergement (W1c, 19/12/2026).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

add_filter( 'xmlrpc_enabled', '__return_false' );

// Garde centrale : s'applique à tous les espaces de noms (y compris wc/store), quelle que soit l'authentification résolue en amont.
add_filter( 'rest_pre_dispatch', function ( $result, $server, $request ) {
	if ( null !== $result ) { return $result; }
	if ( ( defined( 'WP_CLI' ) && WP_CLI ) || is_user_logged_in() ) { return $result; }
	return new WP_Error( 'massassi_rest_auth_required', 'Authentification requise.', array( 'status' => 401 ) );
}, 1, 3 );

// Ne pas annoncer l'API REST ni la version de WordPress aux visiteurs.
remove_action( 'wp_head', 'rest_output_link_wp_head' );
remove_action( 'template_redirect', 'rest_output_link_header', 11 );
remove_action( 'wp_head', 'wp_generator' );
add_filter( 'the_generator', '__return_empty_string' );
