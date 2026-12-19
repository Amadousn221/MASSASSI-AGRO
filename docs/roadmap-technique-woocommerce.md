# Roadmap technique — WordPress, WooCommerce et adaptateur de stockage

Version 1.1 · 19/12/2026 · Statut : **principe W0 validé ; WordPress + WooCommerce hébergés sur Hostinger (backend permanent), Next.js sur Vercel.** Aucun environnement local, rien d'installé. L'intégration attend l'URL et les accès fournis par le PO. Aucune durée ni aucun coût ne sont estimés : à chiffrer avec le PO une fois l'hébergement choisi.

Documents liés : `docs/decisions/ADR-001..003`, `docs/architecture/architecture-woocommerce-headless.md`, `docs/architecture/audit-adr-woocommerce-v5.1.md`, `docs/architecture/gestion-regles-commerciales.md`, `docs/architecture/connexion-nextjs-wordpress.md`, `docs/MASSASSI_AGRO_Referentiel_V5.1.md`.

## 0. Déjà fait (côté Next.js, phase 1 du devis, validée le 19/12/2026)

- Interface `RecordStore` (`src/lib/massassi/store/`) : `create(kind, record, idempotencyKey)` et `get(kind, ref)` ; implémentation JSON pour les tests locaux ; `STORE_DRIVER=wordpress` renvoie une erreur explicite.
- `/api/devis` enregistre via ce store ; `/api/commandes` passe aussi par `persistOrder` → `RecordStore`.
- 28 tests automatisés (store, idempotence, validation, confidentialité).

## 1. Règles de conduite

- Une étape à la fois, avec une **porte de validation du PO** à la fin (critères ci-dessous).
- Pas de compte cloud, d'hébergement ni de service payant créé sans accord.
- Aucun déploiement Vercel en production ; **aucune écriture vers le WordPress Hostinger avant sauvegarde restaurable et accord du PO**, puis uniquement par le compte technique et sur des données `TEST-`.
- Secrets (URL, identifiants WordPress) en variables d'environnement serveur ; jamais dans Git, le navigateur ni les journaux.
- Aucune règle commerciale non validée n'est saisie (champs vides).
- Données synthétiques uniquement en recette ; jamais de données de clients réels.

## 2. Étapes

### W0 — Validation de l'architecture détaillée (PO) · prérequis de tout le reste
Livrables : décisions D-ARCH-1 à D-ARCH-7 (audit §4) ; comparatif d'hébergement WordPress (isolation, sauvegarde, restauration testable, accès SSH, PHP, coûts, localisation, support) — **sans choisir à la place du PO** ; liste des versions cibles (WordPress, WooCommerce, PHP) à figer à ce moment ; modèle du devis (ADR-003, option 2 ou 3).
**Porte :** le PO valide par écrit ; ADR passés de PROPOSITION à CONFIRMÉ.

### W1 — Raccordement à WordPress sur Hostinger (remplace « environnement local », abandonné le 19/12/2026)
Contexte : WordPress est un **backend de production permanent**. On teste donc par isolement de l'intégration (interrupteurs, variables Vercel « Preview » seulement, données `TEST-`), voir `connexion-nextjs-wordpress.md` §3.
**W1a — Préparatoire, sans accès (FAIT)** : module de configuration serveur et ses tests (35 tests au total), `.env.example`, architecture de connexion, interrupteurs `WP_INTEGRATION_ENABLED` et `WP_PRODUCTION_GO`.
**W1b — Constat en lecture seule (dès réception de l'URL)** : version de WordPress et de PHP, extensions et thèmes actifs, présence et version de WooCommerce, stockage des commandes, état des sauvegardes, accès SSH/staging selon le plan, protection de `wp-admin` ; aucune écriture. Livrable : rapport de constat.
**W1c — Sécurisation avant tout changement** : sauvegarde complète + **restauration testée**, création du compte technique à capacités minimales, noindex, vérification de la surface REST exposée.
**Porte :** rapport W1b et plan de modification validés par le PO ; rien n'est installé avant.

### W2 — Configuration WooCommerce (sans règle commerciale), sur l'instance Hostinger
Mêmes réglages qu'avant (XOF sans décimales, Africa/Dakar, aucune passerelle, taxes et transport non configurés, coupons désactivés, produits variables, statut « À confirmer », rôles deny-by-default), **appliqués seulement après sauvegarde, et sur staging si le plan en offre un**. Si WooCommerce est déjà configuré, on **audite** sans écraser.
Les vérifications natives (statut personnalisé et stockage haute performance, **stock non décrémenté à « À confirmer »**, réservation et décrémentation) sont exécutées sur des commandes `TEST-` : protocole dans `docs/architecture/verification-stock-et-prix.md`.
**Porte :** liste « natif / à vérifier » de l'audit tranchée sur la version réellement installée.

### W3 — Plugin `massassi-b2b`, socle (sans moteur de règles)
Structure du plugin versionnée ; tables et capacités ; journal d'audit ; API `massassi/v1` avec authentification ; **création de commande « À confirmer » idempotente** (contrainte d'unicité) ; modèle de devis (phase 1 : demande reçue). Aucune règle.
Tests PHP : capacités positives et négatives, idempotence sous concurrence, non-fuite des coûts.
**Porte :** tests verts ; revue de sécurité de l'API ; aucune fuite de coût vérifiée.

### W4 — Connexion frontend ↔ WordPress (réalisé en preview, en attente de validation PO)
`WordPressStore` (Next.js) implémente `RecordStore` ; `STORE_DRIVER=wordpress` = **mode strict** : aucun repli JSON ni e-mail, erreurs explicites 502/503. Clé d'idempotence dérivée du contenu (un rejeu renvoie la référence d'origine). Reprises limitées sur erreurs transitoires seulement. Événements métier publiés **après** enregistrement (voir `architecture/evenements-et-brevo.md`). Audit des formulaires : `architecture/audit-formulaires-et-parcours.md`. Plugin 0.1.2 (événements, profils alignés).
**Porte :** recette en Vercel **Preview** uniquement, rapport `reports/W4-connexion-frontend-backend.md`, validation du PO. Aucune activation en production.

### W4.1 — Brevo transactionnel (préparé, **non activé**)
Envoi par gabarits, notification interne + confirmation client, boîte d'envoi durable côté WordPress (Action Scheduler), suivi, déduplication. Prérequis PO : compte, domaine d'envoi authentifié, gabarits.

### W4.2 — Brevo CRM (préparé, **non activé**)
Contacts et entreprises, segmentation B2B, opportunités et pipeline, attribution et relances. Pas de CRM maison dans WordPress.

### W4.3 — Brevo marketing (préparé, **non activé**)
Newsletter en double confirmation, consentement marketing explicite, prix de la semaine, nouveaux arrivages, campagnes segmentées, fidélisation.

### W5 — Tarification dynamique et panier B2B intelligent (cadrage : `architecture/roadmap-w5-tarification-dynamique.md`)
W5.1 catalogue et conditionnements · W5.2 moteur de tarification dynamique (paliers, cumul de produits compatibles) · W5.3 protection de marge · W5.4 panier B2B intelligent · W5.5 administration commerciale WordPress. Selon `gestion-regles-commerciales.md` pour le versionnage des règles. **Valeurs saisies seulement après validation par le responsable ; exemples = hypothèses.**
**Porte :** recette métier avec le responsable sur données synthétiques.

### W6 — Recette intégrée et préparation de la mise en ligne (pas de mise en ligne)
Parcours complets (panier → commande, panier → devis, formulaire → devis) sur un déploiement Vercel **Preview** branché à WordPress (variables Production inchangées) ; sauvegarde et **restauration testées** ; supervision ; journalisation ; plan de retour arrière ; accessibilité et mobile.
**Porte :** dossier de recette ; GO production **distinct**, décidé par le PO. Hors de cette roadmap.

### Phases 2 et 3 du devis (non démarrées)
PDF, back-office de traitement, versions, durée de validité, acceptation, conversion unique : à planifier **après W5**, sur validation séparée du PO.

## 3. Risques et parades

| ID | Risque | Parade |
|---|---|---|
| R1 | Second système à héberger, sécuriser, sauvegarder (ADR-001) | Hébergement comparé en W0 ; restauration testée en W6 ; mises à jour planifiées |
| R2 | WordPress indisponible = panier non chiffrable | Message clair, repli e-mail, supervision, cache catalogue ; pas de prix inventé |
| R3 | Fuite de coût ou de marge par l'API | Table dédiée + capacité ; tests de non-fuite à chaque étape ; comptes techniques minimaux |
| R4 | Commande dupliquée (double clic, nouvel essai) | Clé d'idempotence + contrainte d'unicité ; tests de concurrence |
| R5 | Règles divergentes entre PHP et TypeScript | Source unique (D-ARCH-1) ; suppression du repli navigateur |
| R6 | Statut « À confirmer » incompatible avec une mise à jour de WooCommerce | Test à chaque mise à jour ; compatibilité vérifiée en W2 |
| R7 | Valeurs commerciales saisies avant validation | Champs vides ; publication bloquée sans simulation ; journal d'audit |
| R8 | Prix importés d'une origine non documentée (CSV + 500 F) | Lever la question avant l'import des 19 produits |
| R9 | Perte de commandes pendant la transition | Aucune bascule en production sans GO ; JSON jamais utilisé en production |

## 4. Décisions que seul le PO peut prendre

Plan Hostinger (staging, sauvegardes, SSH) ; versions cibles ; modèle du devis ; usage du stock WooCommerce ; source unique de notification ; origine des prix ; arbitrage « tarifs dégressifs » (accueil) contre « sans palier » (FAQ) ; calendrier des phases 2 et 3.
