# W3 — Plugin `massassi-b2b` : développement local et plan d'installation

Date : 19/12/2026 · Code : `wordpress-backend/plugins/massassi-b2b/` · Contrat : `docs/architecture/api-massassi-v1.md`
Statut : **développé et testé en local ; NON installé sur Hostinger.** Verdict : GO CONDITIONNEL pour l'installation (conditions en §5). Validation PO : EN ATTENTE.

## 1. Restaurabilité des sauvegardes (prérequis demandé)

| Contrôle | Résultat |
|---|---|
| Fichiers (`files-20261219-174203.tar.gz`) | checksum OK, extraction complète, `diff -rq` identique au site, 17 581 entrées |
| Base (`db-20261219-174203.sql.gz`) | checksum OK ; **import réel** sous préfixe `rt_` dans la base dédiée : 56 tables importées sans erreur, utilisateurs et `siteurl` conformes ; comparaison des lignes table par table : 52 identiques, 4 écarts (options +3, usermeta +1, planificateur +1 et +3) **expliqués par l'activité postérieure à la sauvegarde** (nos réglages W1c/W2) ; tables `rt_` supprimées, 56 tables `wp_` intactes |
| Incident | La première exécution a ouvert plus de 100 connexions en boucle : la base a refusé les connexions environ 30 secondes et le site a répondu 500, puis tout est revenu seul. Erreur de méthode de ma part, corrigée (une seule session pour la comparaison). Aucune donnée perdue |
| Sauvegardes Hostinger | automatiques quotidiennes + sauvegarde manuelle après W1c/W2 : **déclarées par le PO**, non vérifiables par l'API |
Limite : la restauration du **site complet sur un autre serveur** n'a pas été jouée (pas de second environnement).

## 2. Ce qui est développé

- **Domaine** (PHP pur, sans WordPress) : validateur (coût/marge/fournisseur refusés à toute profondeur, cohérence des totaux, bornes), références générées côté serveur, création idempotente (réservation atomique, conflit, requête en cours, réservation abandonnée récupérée, libération sur échec), vue publique en liste blanche, capacités à refus par défaut.
- **WordPress** : tables d'idempotence et d'audit, rôle `massassi_api`, statut de commande « À confirmer » (`wc-a-confirmer`), type de contenu « Devis B2B » réservé aux administrateurs, API `massassi/v1` (health, création et lecture de commandes et devis), notifications centralisées (destinataires vides par défaut), déclaration de compatibilité HPOS.
- **Hors périmètre, non fait** : règles commerciales, paliers (désactivés), import du catalogue, produits, PDF, back-office de traitement des devis, conversion devis → commande, phases 2 et 3, adaptateur Next.js (W4).

## 3. Tests (32 sur 32 réussis, `php tests/run.php`)

Références (2) ; validation commandes (6) et devis (2) ; création idempotente (11 : rejeu, conflit, clés non partagées entre comptes, échec d'écriture, requête simultanée, réservation abandonnée, collision de référence, échec de notification) ; **concurrence réelle : 8 processus PHP, même clé → 1 création, 1 écriture, 1 référence** ; capacités (3) ; non-fuite (2) ; contrôles statiques (4 : syntaxe de tous les fichiers, permission explicite sur chaque route, aucune superglobale ni exécution dynamique, SQL préparé).

**Ce que ces tests NE prouvent PAS** (à vérifier sur l'instance, jamais présumé) :
1. La contrainte d'unicité MariaDB (`INSERT IGNORE` sur clé primaire) : testée par un équivalent verrouillé, pas par la vraie base.
2. Création effective d'une `WC_Order` avec lignes libres et statut `a-confirmer` sous HPOS, et sa recherche par méta (`_massassi_ref`).
3. Absence de réduction de stock au statut « À confirmer » (S1, S7) ; comportement sur transitions de statut (S2, S3).
4. Affichage du statut et des écrans d'administration ; droits réels de `massassi_api` via l'API (403 attendus).
5. Effet du mu-plugin Hostinger `preview-domain` sur `wp_mail`.
6. `php -l` local = PHP 8.3 ; l'hébergement est en 8.3.38 : cohérent.

## 4. Plan d'installation distante (à exécuter seulement après votre accord)

1. Vérifier à nouveau : site en 200, sauvegarde du jour présente (hPanel), aucune table `rt_` ; **nouvelle sauvegarde SSH** (`backups-massassi/avant-w3`).
2. Copier le plugin (`massassi-b2b/`, sans `tests/`) dans `public_html/wp-content/plugins/` ; `php -l` sur place ; **ne pas l'activer** automatiquement.
3. Activer par WP-CLI ; contrôler `health`, le journal d'erreurs PHP et l'accueil (200).
4. Recette `TEST-` avec un mot de passe d'application éphémère : création de commande et de devis, rejeu (200), conflit (409), 422, 403 sur routes interdites, vérification en base (statut, méta, ligne libre, devise XOF, **stock inchangé**), audit sans donnée personnelle ; puis **suppression des enregistrements de test** et révocation du mot de passe.
5. Rapport de recette ; scénarios de stock S1 à S3, S7 consignés dans `verification-stock-et-prix.md`.
**Retour arrière** : `wp plugin deactivate massassi-b2b` (les tables et enregistrements restent), puis suppression du dossier ; restauration complète depuis `avant-w3` si nécessaire.

## 5. Conditions et décisions

| # | Point | Qui |
|---|---|---|
| a | Accord pour l'installation distante selon §4 | PO |
| b | Destinataires des notifications (`massassi_notify_to`) : à fournir, **laissé vide** d'ici là | PO |
| c | Acceptez-vous un statut de revue du code PHP (revue indépendante) avant la mise en production ? | PO |
| d | Données `TEST-` : les enregistrements de recette seront créés puis supprimés ; confirmez que ce passage temporaire dans la base de production est acceptable | PO |
