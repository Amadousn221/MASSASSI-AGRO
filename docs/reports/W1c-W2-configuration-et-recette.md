# W1c + W2 — Rapport de configuration et de recette

Date : 19/12/2026 · Cible : `https://tender-yellow-hamster-72.hostingersite.com` (répertoire `…/public_html` du seul site MASSASSI AGRO) · Méthode : SSH + WP-CLI, chemins absolus, aucun autre site ni base touchés, clé non lue, aucun secret affiché ni stocké dans Git.
Verdict : **GO CONDITIONNEL** pour W3 (conditions en §6). Validation PO : EN ATTENTE.

## 1. Sauvegarde (avant toute modification)

Dossier `…/domains/tender-yellow-hamster-72.hostingersite.com/backups-massassi/` (hors `public_html`, droits 700, fichiers 600).

| Élément | Résultat |
|---|---|
| Fichiers : `files-20261219-174203.tar.gz` (≈ 96 Mo) | SHA-256 vérifié ; archive lisible ; **17 581 entrées = site en direct** ; extraction temporaire puis `diff -rq` **identique** ; temporaire supprimé |
| Base dédiée : `db-20261219-174203.sql.gz` (≈ 58 Ko) | SHA-256 vérifié ; gzip OK ; en-queue « Dump completed » ; **56 tables** = base en direct |
| Copies avant modification | `avant-w1c/` : `wp-config.php`, `.htaccess`, mu-plugin v1 |
| Limite honnête | La **restauration de la base** n'a pas été rejouée (création d'une base de test non autorisée, donc non faite) : intégrité et complétude vérifiées, pas l'import. Restauration des fichiers vérifiée par extraction complète. Un instantané hPanel reste recommandé (l'API Hostinger ne l'expose pas : 404). |
| Incident de méthode | `wp db export` échoue silencieusement sur cet hébergement (code 255) : export fait avec `mysqldump` directement, identifiants lus en mémoire, jamais affichés. Une première commande de diagnostic a été déformée par un problème de guillemets de ma part (lettre « r » supprimée) : elle n'a rien écrit. |

## 2. Modifications effectuées (toutes réversibles)

| # | Action | Retour arrière |
|---|---|---|
| 1 | Extensions `hostinger-ai-assistant` et `hostinger-reach` **désactivées** (non supprimées). Seules références croisées : cartes d'accueil de Hostinger Hub (interface) | `wp plugin activate …` |
| 2 | `/mcp` et Abilities : origine = adaptateur MCP embarqué dans `hostinger-ai-assistant` ; les routes exigeaient déjà une authentification (401) ; l'API Abilities du noyau WordPress et celle de WooCommerce restent, mais protégées par la garde ci-dessous | réactiver l'extension |
| 3 | `wp-config.php` : `WP_ENVIRONMENT_TYPE=production`, `DISALLOW_FILE_EDIT`, `FORCE_SSL_ADMIN`, `AUTOMATIC_UPDATER_DISABLED=true`, `WP_AUTO_UPDATE_CORE=false` ; droits **640** | copie dans `avant-w1c/` |
| 4 | `.htaccess` : bloc `MASSASSI-SECURITY` avant le bloc WordPress : en-têtes (HSTS 24 h, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, `X-Robots-Tag: noindex, nofollow`), refus de `readme.html`, `license.txt`, `wp-config-sample.php`, `xmlrpc.php`, pas de listing de dossiers | copie dans `avant-w1c/` |
| 5 | mu-plugin `massassi-hardening.php` v1.1.1 (copie versionnée : `wordpress-backend/mu-plugins/`) : **toute requête REST exige un utilisateur authentifié** (y compris l'API Store de WooCommerce), XML-RPC off, version de WordPress et lien REST masqués ; WP-CLI exclu | supprimer le fichier |
| 6 | Réglages généraux : fuseau **Africa/Dakar**, **noindex** (`blog_public=0`), format de date français, semaine commençant le lundi | options |
| 7 | WooCommerce : pays **SN**, devise **XOF**, **0 décimale**, séparateurs français, coupons **désactivés**, gestion de stock **désactivée**, taxes désactivées, HPOS **conservé**, suivi d'usage désactivé | options |
| 8 | Compte `massassi-tech` : rôle **`massassi_api`** (capacité `read` uniquement) au lieu d'administrateur ; `admin` reste le seul administrateur | `wp user set-role` |

Mises à jour contrôlées : la stratégie est **manuelle** (noyau, WooCommerce, plugin métier) : sauvegarde vérifiée, mise à jour d'abord sur copie ou en heure creuse, recette (statut « À confirmer », API), puis seulement mise à jour. Hostinger désactivait déjà les mises à jour automatiques via un mu-plugin ; nos constantes doublent cette protection.

## 3. Recette (preuves mesurées après modification)

| Contrôle | Résultat |
|---|---|
| Accueil, `wp-login.php` | 200 (site fonctionnel) |
| `/wp-json/`, `/wp-json/mcp`, `/wp-abilities/v1`, `/wc/store/v1/products`, `/wc/v3/products` sans authentification | **401** partout (avant : 200 sur `/wp-json/`, `/mcp`, `/abilities`, `/store`) |
| `xmlrpc.php`, `readme.html`, `license.txt`, `uploads/` | **403** |
| `wp-config.php` via le web | 200 mais corps **vide** (0 octet) ; droits 640 |
| En-têtes | HSTS, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, noindex présents ; `X-Powered-By` et lien REST retirés |
| Authentification par mot de passe d'application (créé, testé, **révoqué**, 0 restant) | compte `massassi-tech` : `users/me` **200** ; liste des produits Woo **403** ; réglages **403** ; mauvais mot de passe **401**. L'en-tête d'autorisation traverse bien le CDN |
| Devise / pays / décimales | XOF · SN · 0 ; exemple 12 500 CFA |
| Fuseau / langue / environnement | Africa/Dakar · fr_FR · production |
| Coupons / stock / taxes | désactivés / désactivé / désactivées |
| HPOS | actif |
| Paiements | 0 passerelle activée, 0 disponible |
| Contenu | 0 produit, 0 commande, 0 zone de livraison |
| Intégrité | noyau WordPress et WooCommerce vérifiés contre les sommes de contrôle officielles ; pas de `debug.log` |
| Sauvegardes toujours intactes | SHA-256 revérifié à la fin |

## 4. Limites et écarts restants

1. **`robots.txt`** est servi par l'infrastructure Hostinger du domaine temporaire (aucun fichier ni code côté WordPress ; il interdit seulement Googlebot). Le noindex est garanti par l'en-tête `X-Robots-Tag` et `blog_public=0`. À réexaminer au passage au domaine définitif.
2. **Mu-plugin Hostinger `preview-domain`** : réécrit `home_url`/`site_url`, filtre `wp_mail`, `wp_redirect` et certaines mises à jour d'options. Il peut **réécrire les e-mails sortants** (impact sur la centralisation des notifications) et **bloquer un changement de `siteurl`**. À étudier avant W3 (e-mails) et avant le changement de domaine.
3. Hors de mon périmètre vérifié : instantanés hPanel, pare-feu/CDN Hostinger, SPF/DKIM du futur domaine d'envoi.
4. La page « boutique / panier / paiement / mon compte » de WooCommerce reste publique côté WordPress (thème `ipsum`) : sans produit, sans paiement. À neutraliser ou remplacer par une page vide en W3.
5. Thèmes inutiles et extensions Hostinger Hub : conservés (aucune suppression sans votre accord).
6. Aucun mot de passe d'application durable n'existe : à créer **au moment du raccordement**, par vous ou en ma présence, nommé et révocable.

## 5. Ce que je n'ai pas fait (conformément aux consignes)

Aucun produit importé ; aucune règle commerciale activée ; aucune passerelle de paiement ; aucun statut « À confirmer » (plugin, W3) ; aucune connexion avec Vercel ; aucun changement DNS/domaine ; aucun autre site ni base touchés.

## 6. Conditions avant W3 et manipulations manuelles éventuelles

| # | Condition ou action | Qui | Interface |
|---|---|---|---|
| a | Instantané complet des sauvegardes (recommandé) | PO | hPanel > Sites web > ce site > Sauvegardes : vérifier qu'une sauvegarde du 19/12/2026 existe ou en lancer une. Résultat attendu : une ligne datée du jour |
| b | Décision sur l'envoi d'e-mails (SMTP du domaine définitif ou celui de Hostinger) et analyse du mu-plugin `preview-domain` | PO + moi | Décision en W3 |
| c | Validation de ce rapport et accord pour démarrer W3 (plugin `massassi-b2b`, statut « À confirmer », type de contenu devis, API `massassi/v1`) | PO | Réponse dans le chat |

Aucun blocage manuel n'a été rencontré sur W1c et W2.
