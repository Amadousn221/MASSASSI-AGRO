# W3 — Recette distante du plugin `massassi-b2b` (0.1.0 puis 0.1.1)

Date : 19/12/2026 · Instance : WordPress 7.2 / WooCommerce 11.4.1 / PHP 8.3.38 (domaine temporaire Hostinger) · Code : `wordpress-backend/plugins/massassi-b2b/`
Statut : **recette technique W3 validée par le PO ; corrections d'ergonomie (0.1.1) installées et recettées ; données de test supprimées.**
**En attente de la validation du PO avant W4.** Le front Vercel n'est pas connecté ; aucun produit réel importé ; notifications désactivées ; aucune règle commerciale activée.

Respect du périmètre : toutes les interventions distantes ont été faites dans le seul répertoire WordPress de MASSASSI-AGRO et sa base dédiée. Aucun autre site, aucune autre base n'a été lu ni modifié. Aucun identifiant n'est reproduit ici.

## 1. Installation et compatibilité (0.1.0)

| Contrôle | Résultat |
|---|---|
| Sauvegarde avant installation | base + fichiers, sommes de contrôle OK, 56 tables, archive = site (17 582 entrées) |
| Syntaxe PHP sur le serveur | OK |
| Activation via WP-CLI | OK ; tables `wp_massassi_idempotency` (clé primaire + unicité de la référence) et `wp_massassi_audit` ; aucun `debug.log` |
| Compatibilité HPOS | `compatible: [massassi-b2b]`, aucun module incompatible ni incertain |
| Statut « À confirmer » (`wc-a-confirmer`) | enregistré, visible dans les listes |
| Rôles | `massassi_api` = lecture + 3 droits du plugin ; administrateur = droits de gestion ; gestionnaire de boutique, client, abonné : aucun |

## 2. API privée `massassi/v1` — preuves (compte technique, mot de passe d'application temporaire, révoqué)

| Cas | Résultat attendu et obtenu |
|---|---|
| Santé | 200 ; règles non configurées ; paliers désactivés |
| Création de commande / de devis | 201, statut serveur `a_confirmer` / `demande_recue`, `notified:false` |
| Rejeu, même clé et même contenu | 200 `replayed:true`, même référence, rien d'écrit |
| Même clé, contenu différent | 409 `massassi_key_reused` |
| Donnée invalide (téléphone, quantité, total, conditions non acceptées, clé interdite coût/marge/fournisseur) | 422 avec la liste des champs |
| Clé d'idempotence absente ou invalide, JSON invalide, corps > 64 Ko | 422 · 400 · 413 |
| Lecture par référence | liste blanche uniquement (référence, statut, dates, lignes, total, statut des prix) ; aucun contact, note, SKU ni motif de revue |
| Droits du compte technique | 403 sur `/wc/v3/orders`, `/wc/v3/products`, `/wp/v2/settings`, `/wp/v2/plugins`, création d'article, suppression de commande ; aucune route de liste ; sans authentification : 401 |
| Concurrence (volontairement limitée) | 4 requêtes simultanées de même clé → 1 création, 2 rejeux, 1 « en cours » ; 3 clés différentes → 3 références distinctes ; site 200 avant, pendant et après |

**Non-régression après 0.1.1** : mêmes résultats (201, 200 rejeu, 409, 422 interdit, 403 ×3, 401, concurrence 3 requêtes de même clé → 1×201 + 2×200), site 200. Tests PHP : 38/38 (32 d'origine + 6 nouveaux).

## 3. Vérifications en base (0.1.0, données de test)

- Idempotence réelle : la contrainte de clé primaire et l'unicité de la référence rejettent un doublon direct ; `INSERT IGNORE` sur une clé existante n'ajoute rien et conserve le hachage d'origine.
- Commandes : statut `wc-a-confirmer`, devise XOF, **0 ligne rattachée à un produit** (lignes libres), 0 référence en double.
- Devis : type privé (non public, hors API REST native), métadonnées privées.
- **Stock** : 0 produit, gestion du stock désactivée ; 0 commande avec stock réduit ; transitions `processing`, `completed`, `cancelled` testées sans réduction de stock. Recontrôlé après 0.1.1 : 0 commande avec stock réduit, 0 ligne liée à un produit.
- **E-mails** : création et changements de statut testés en processus avec un filtre bloquant et comptant les envois : 0 e-mail tenté. Action Scheduler : aucune tâche liée aux e-mails.
- **Journal d'audit** : actions `created`, `replayed`, `create_conflict`, `create_rejected` avec acteur, référence et résultat ; 0 donnée personnelle (contrôle par expression régulière : nom, e-mail, téléphone, marqueur de test → 0 ligne, recontrôlé après 0.1.1).

## 4. Anomalies d'ergonomie constatées sur 0.1.0 et corrections (0.1.1)

Captures : `docs/reports/captures-w3/` (01 à 03 = avant ; 04 à 10 = après).

| # | Anomalie (0.1.0) | Correction (0.1.1) | Preuve |
|---|---|---|---|
| 1 | Fiche de devis vide : titre et bloc « Publier » seulement, contenu invisible | Fiche en lecture seule : **Client** (nom, entreprise, profil, téléphone et e-mail cliquables), **Modalités et date souhaitée** (besoin, retrait/livraison, adresse, date), **Produits demandés** (produit, conditionnement, prix unitaire, quantité, total, total indicatif, besoin hors catalogue), **Commentaires et revue manuelle** (commentaire, note, code promo, motifs en français) ; colonne latérale « Traitement » (référence, statut métier, date de réception, origine, avertissement sur les prix) et « Actions » | captures 06 à 08 |
| 2 | Liste réduite à Titre et Date | Colonnes Référence, Client (+ téléphone), Entreprise, Statut (+ « Revue manuelle »), Montant indicatif, Reçue le, Date souhaitée ; tri sur référence, montant, date de réception, date souhaitée ; vues par statut avec compteurs ; filtres Statut, Retrait/Livraison, Date souhaitée (7 jours, dépassée, sans date) ; recherche par référence, nom, entreprise, téléphone, e-mail, besoin, lieu et produits (tous les mots saisis doivent correspondre) | captures 04, 05 ; tests ci-dessous |
| 3 | « Privé », « Visibilité », « Publier », titre modifiable, éditeur, actions en masse « Modifier », filtre par mois : inutiles à la gestion commerciale | Supprimés pour ce type ; le devis **reste privé** (statut WordPress inchangé) ; libellés français (Consulter, Rechercher une demande, Mettre à la corbeille…) | contrôle HTML sur 4 fiches : 0 champ titre, 0 éditeur, 0 bloc « Publier », 0 mention « Privé / Visibilité » |
| 4 | Libellés bruts `_massassi_sku`, `_massassi_variant` sur les lignes de commande | « Référence produit », « Variante », « Prix unitaire du site (à vérifier) » ; boîte en lecture seule **Commande MASSASSI** (référence, retrait/livraison, lieu, profil, prix « à vérifier » et rappel que le stock n'est pas modifié) | capture 09 |
| 5 | Écran WooCommerce en anglais (Orders, Add order…) | Cause : pack de langue WooCommerce fr_FR obsolète. Mise à jour via WP-CLI (`wp language plugin install woocommerce fr_FR`) ; écran des commandes en français. Aucun code du plugin concerné | capture 10 |

Tests fonctionnels de la liste, exécutés avec 4 devis de test : filtre « date dans 7 jours » → 1 résultat attendu ; « date dépassée » → 1 ; « sans date » → 2 ; livraison → 1 ; retrait → 2 ; statut « Demande reçue » → 4 ; statut « Accepté » → 0 ; tri par montant décroissant et par date souhaitée croissante conformes ; recherche par nom d'entreprise, par téléphone, par référence en minuscules, par produit + lieu, et recherche sans résultat conformes.

**Sécurité de l'affichage** : un devis de test contenait `<script>alert(1)</script>` et `<img onerror=…>` dans le nom, l'entreprise et le besoin. Dans la liste et la fiche, ils s'affichent comme du texte (aucune balise active dans le HTML ; contrôle automatique : 0 occurrence brute). Les fichiers d'administration n'écrivent rien (pas de `update_post_meta`, `wp_insert_post`, requête d'écriture, route REST) : test automatique.

## 5. Défaut trouvé et corrigé pendant la recette 0.1.1

`supports => []` ne retire pas le titre ni l'éditeur : WordPress remet ses valeurs par défaut. Constaté par lecture des fonctionnalités du type sur le serveur, corrigé (`supports => false`) et couvert par un test. Le premier déploiement a donc été suivi d'un second, sans impact sur les données.

## 6. Sauvegarde, rollback, nettoyage

- Avant 0.1.1 : base (58 tables, archive vérifiée) + archive du plugin 0.1.0 + sommes de contrôle, hors du dossier web, droits 600/700 : `backups-massassi/avant-w3-0.1.1/`. Le dossier de l'ancienne version (0.1.0) y est conservé (`old-0.1.0`).
- **Retour arrière** : `wp plugin deactivate massassi-b2b`, puis remettre `old-0.1.0` à la place du dossier du plugin ; ou restaurer la base depuis l'archive. Désactiver le plugin ne supprime ni les tables ni les enregistrements.
- Aucune migration de base dans 0.1.1 (les index de recherche sont des métadonnées ajoutées aux nouveaux devis). Limite : un devis créé avec 0.1.0 s'affiche correctement mais n'apparaîtrait pas dans les tris et filtres ; il n'en existe aucun en production (toutes les données de test ont été supprimées).
- **Nettoyage final** : 1 commande et 4 devis de test supprimés (contrôle du marqueur `TEST-W3-RECETTE` avant chaque suppression), tables d'idempotence et d'audit vidées (créées pour la recette), métadonnées `_massassi*` : 0, mots de passe d'application temporaires : 0. Comptes : `admin` (administrateur) et `massassi-tech` (rôle technique). Plugin 0.1.1 actif, mu-plugin de durcissement 1.1.1 présent, site 200, pas de `debug.log`.

## 7. Limites et points ouverts

- Stock et e-mails avec **vrais produits et vrais clients** : non testables avant l'import du catalogue (W5) ; scénarios S1 à S8 dans `docs/architecture/verification-stock-et-prix.md`.
- Solutions transitoires toujours actives (prix transmis par Next.js « à vérifier », lignes libres, aucune règle, notifications vides) : voir `docs/architecture/solutions-transitoires-w3.md`.
- La fiche de devis est en lecture seule : pas de changement de statut, PDF, négociation, acceptation ni conversion (phases 2 et 3, non développées sur instruction du PO).
- Pendant la recette, la navigation a d'abord été faite avec une session non administrative (page « Vous n'avez pas l'autorisation » sur la liste des devis), puis refaite avec le compte `admin`. La liste des comptes ne montre aucun autre utilisateur : l'origine de cette première session n'a pas été élucidée ; à ne pas considérer comme un défaut du plugin (refus attendu pour un compte sans droits).
- Une capture d'écran montre le domaine temporaire et des données de test fictives (adresses en `example.invalid`) ; aucune donnée réelle.

## 8. Décision demandée

Valider W3 (recette technique + ergonomie 0.1.1) pour autoriser **W4** : adaptateur `WordPressStore` côté Next.js, connexion Vercel uniquement en « Preview », interrupteurs `WP_INTEGRATION_ENABLED` / `WP_PRODUCTION_GO`. Rien de W4 n'a été commencé.
