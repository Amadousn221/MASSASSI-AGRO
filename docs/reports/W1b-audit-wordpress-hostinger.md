# W1b — Audit en lecture seule du WordPress Hostinger

Date : 19/12/2026 · Cible : `https://tender-yellow-hamster-72.hostingersite.com` (domaine temporaire) · Méthode : SSH (clé non lue, chemins absolus, `--path` explicite), WP-CLI en lecture, requêtes HTTP GET publiques, API Hostinger en lecture. **Aucune écriture, aucun mot de passe d'application créé, aucun autre site consulté.** Les coordonnées SSH ne sont pas reproduites ici.

Périmètre vérifié : le répertoire `…/domains/tender-yellow-hamster-72.hostingersite.com/public_html` est un unique WordPress ; la base est **dédiée** (56 tables, toutes `wp_*`, aucune autre).

## 1. Constats (preuves)

| Domaine | Constat | Verdict |
|---|---|---|
| Versions | WordPress 7.2 (fr_FR), WooCommerce 11.4.1 (= version épinglée en W0), PHP 8.3.38, WP-CLI 2.12.0, base 3 Mo, site 420 Mo | OK |
| Contenu | **0 produit, 0 commande**, pages Woo standard (Shop, Cart, Checkout, My account) publiées | OK (site vierge) |
| Extensions | `hostinger`, `hostinger-ai-assistant`, `hostinger-easy-onboarding`, `hostinger-reach` actifs ; mu-plugins `hostinger-preview-domain` et `hostinger-auto-updates`. Thème actif `ipsum` + 3 thèmes par défaut inactifs. Aucune mise à jour en attente | À simplifier (§2) |
| Utilisateurs | `admin` et `massassi-tech`, **tous deux administrateurs** | **Écart** : le compte technique doit avoir des capacités minimales |
| Mots de passe d'application | Disponibles ; **aucun créé** | OK |
| Stockage des commandes | **HPOS actif** | OK (compatible avec notre plan) |
| Réglages Woo | Devise **USD**, 2 décimales, pays **US:CA**, taxes off, coupons **actifs**, gestion de stock **active**, retenue de stock 60 min, invité autorisé, mode « bientôt disponible » **oui**, suivi d'usage non | À configurer en W2 |
| Paiement / livraison | Passerelles `bacs`, `cheque`, `cod` présentes (non activées d'après la liste), une seule zone de livraison « reste du monde », aucune méthode | OK, à garder désactivées |
| Statuts de commande | Natifs seulement (pending, processing, on-hold, completed, cancelled, refunded, failed, draft) ; pas de « À confirmer » | À créer (W3, plugin) |
| Fuseau / langue | `timezone_string` vide (UTC+0), langue fr_FR, permaliens `/%postname%/` | Fuseau Africa/Dakar à régler |
| Indexation | `blog_public=1`, `robots.txt` : Googlebot interdit, **tous les autres robots autorisés** | **Écart** : passer en noindex complet avant toute publication |
| Config PHP | `WP_DEBUG` faux ; `WP_ENVIRONMENT_TYPE`, `DISALLOW_FILE_EDIT`, `FORCE_SSL_ADMIN` **non définis** ; mises à jour de noyau mineures seules | À durcir |
| Permissions | dossiers 755 ; `wp-config.php` et `.htaccess` en **644** (600/640 recommandé) | Mineur |
| HTTPS / en-têtes | HTTPS actif ; seul `Content-Security-Policy: upgrade-insecure-requests` ; **pas de HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy** ; `X-Powered-By: PHP/8.3.38` visible | À durcir (via CDN/Hostinger ou plugin métier) |
| Exposition publique | `wp/v2/users` 403 ; `wc/v3/products` 401 ; `xmlrpc.php` 405 ; `.git`, `debug.log`, `uploads/` 403 ; **`readme.html` public** ; `wp-json/` public ; **`/wp-json/mcp` et `/wp-json/wp-abilities/v1` listent leurs routes sans authentification** (route d'un plugin Hostinger ; les actions exigent a priori une authentification : à confirmer) ; `wc/store/v1/products` public (vide) | À restreindre / vérifier |
| Authentification en en-tête | `.htaccess` transmet `HTTP_AUTHORIZATION` à PHP : **les mots de passe d'application fonctionneront** | OK |
| Sauvegardes | **Non vérifiables par moi** : l'API Hostinger renvoie 404 sur la liste des instantanés ; aucun fichier de sauvegarde dans le site. | **BLOQUANT pour W1c** : preuve à fournir par le PO |
| Cron | WP-Cron et Action Scheduler actifs, rien d'anormal ; `jetpack_clean_nonces` présent (composant de connexion de WooCommerce) | OK |
| Mises à jour automatiques | Gérées par le mu-plugin Hostinger (`auto_update_plugin`, `auto_update_theme` filtrés) | À comprendre avant d'ajouter notre plugin (risque : mise à jour automatique de WooCommerce sans test) |

Écarts à signaler sur mes propres limites : je n'ai pas vérifié la présence de stockage de session, de cache objet, ni la configuration du CDN ; la liste des commandes WP-CLI `wc` exige un utilisateur, j'ai utilisé `massassi-tech` en lecture seule.

## 2. Configuration nécessaire au modèle Headless B2B

| Besoin | Natif WordPress / WooCommerce | Action |
|---|---|---|
| Compte technique à capacités minimales | Rôles et capacités natifs | Créer le rôle `massassi_api` (W3) ; rétrograder `massassi-tech` ; créer un mot de passe d'application nommé, révocable |
| API privée | API REST native + plugin `massassi-b2b` (W3) | Espace `massassi/v1` ; ne pas utiliser `wc/v3` comme API de façade |
| Désactiver ce qui ne sert pas | Natif | Supprimer thèmes inutiles ; désactiver `hostinger-ai-assistant` et `hostinger-reach` **si le PO confirme** ; neutraliser `readme.html` ; limiter l'API publique `wc/store` (panier public WooCommerce non utilisé) |
| Pas de vitrine publique | `woocommerce_coming_soon`, noindex natifs | Mode noindex complet, page d'accueil sans contenu |
| Devise, pays, décimales | Natif | XOF, 0 décimale, SN, Africa/Dakar (W2) |
| Stock | Natif | Gestion de stock **à désactiver** jusqu'aux scénarios S1–S8 (`verification-stock-et-prix.md`) ; coupons désactivés |
| Statut « À confirmer » | Natif via code (enregistrement de statut) | W3 ; compatible HPOS à tester |
| Devis | Type de contenu dédié (décision PO) | W3 |
| Notifications | E-mails WooCommerce natifs + e-mail du plugin | W3 ; vérifier l'expéditeur et le SPF/DKIM du domaine définitif |
| Mises à jour | Auto-updates | Désactiver pour WooCommerce et le plugin métier ; mises à jour manuelles après sauvegarde et recette |
| Durcissement | `wp-config.php` | `WP_ENVIRONMENT_TYPE=production`, `DISALLOW_FILE_EDIT`, `FORCE_SSL_ADMIN` ; 640 sur `wp-config.php` |

## 3. Anticiper le passage du domaine temporaire au domaine définitif

- **Ne rien coder en dur** : l'URL passe uniquement par `WP_API_BASE_URL` (Vercel) ; aucune URL de WordPress dans le code ou les contenus.
- Dans WordPress : `siteurl` et `home` ; remplacement des URL en base par `wp search-replace --dry-run` d'abord, **après sauvegarde**, en gérant les données sérialisées (WP-CLI le fait).
- Le mot de passe d'application est lié à l'utilisateur, pas au domaine : il survit au changement, mais le certificat HTTPS du nouveau domaine doit être actif avant la bascule.
- Le mu-plugin `hostinger-preview-domain` gère le domaine d'aperçu : comprendre son effet (redirections, noindex) avant de pointer le domaine définitif.
- Préparer les variables Vercel en doublon (ancienne et nouvelle URL), valider en Preview, puis basculer ; DNS et domaine : **uniquement avec votre autorisation explicite**.
- Redirection de l'ancien domaine temporaire vers le définitif, ou arrêt de son exposition.

## 4. Plan W1c (à valider avant exécution — aucune modification faite)

Pré-requis bloquant : **preuve d'une sauvegarde complète récente et restaurable** (hPanel > Sauvegardes) ou autorisation que je fasse un export de base en dehors de `public_html`.
1. Sauvegarde : export de la base (`wp db export`) vers un dossier hors du web, + instantané hPanel. Restauration testée sur une copie si le plan le permet.
2. Rétrograder `massassi-tech` en rôle minimal ; **le rôle exact sera créé par le plugin (W3)** : d'ici là, le compte ne sert qu'à la lecture.
3. Noindex complet (`blog_public=0`) et vérification du `robots.txt`.
4. Durcissement `wp-config.php` (3 constantes) et permissions 640 : modifier ce fichier est sensible, donc copie de sauvegarde et test immédiat.
5. Désactivation des extensions Hostinger inutiles et suppression de `readme.html` **si vous le confirmez**.
6. Pas de mot de passe d'application avant l'étape 2.

## 5. Plan W2 (après W1c)

Devise XOF 0 décimale, pays SN, fuseau Africa/Dakar ; stock désactivé ; coupons désactivés ; taxes et livraison non configurées ; passerelles désactivées ; mode noindex ; pages Woo inutiles retirées ; statut « À confirmer » préparé dans le plugin ; **aucun produit importé, aucune règle activée** ; scénarios de stock S1–S8 sur commandes `TEST-` (sur copie si possible).

## 6. Prochaines actions recommandées

1. **Vous** : confirmer la sauvegarde (preuve ou autorisation d'export de base par moi).
2. **Vous** : décider le sort des extensions Hostinger (assistant IA, Reach) et de `readme.html`.
3. **Vous** : confirmer que `/wp-json/mcp` (Hostinger) peut être restreint ou désactivé.
4. **Moi, sur votre « go »** : W1c, étapes 1 à 4 ; puis rapport de vérification.
5. **Moi, sans accès distant** : spécification du plugin `massassi-b2b` (capacités, routes `massassi/v1`, statut, type de contenu) pour revue avant écriture.
