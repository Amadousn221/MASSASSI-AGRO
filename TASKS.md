# MASSASSI-AGRO — TASKS
Version 1.0 | 2026-12-09 | Responsable de validation : Product Owner

## Tableau de bord
- État global : CADRAGE TECHNIQUE.
- Lot actif proposé : DEV-00 ; autorisation d'exécution à confirmer par le PO.
- Lots validés : 0/12. Aucun développement applicatif confirmé.
- Gouvernance : CLAUDE.md et ce registre initialisés.
- Dépôt public : ne publier aucune information confidentielle ; passage en privé à décider avant données sensibles.
- Sources : CLAUDE.md, README.md et documents métier locaux à inventorier.

Statuts autorisés : À FAIRE, EN COURS, BLOQUÉ, EN REVUE, VALIDÉ, REPORTÉ.
Une case cochée représente un résultat vérifié, pas une intention. Le PO valide la clôture. Un lot dépend du GO du précédent, sauf exception explicitement documentée.

## Roadmap de référence
| ID | Lot | Dépendances | Statut initial |
|---|---|---|---|
| DEV-00 | Cadrage MVP et décisions techniques | Aucune | À FAIRE |
| DEV-01 | Socle local et qualité | DEV-00 | À FAIRE |
| DEV-02 | Design system et interfaces de référence | DEV-01 | À FAIRE |
| DEV-03 | Données, identité et permissions | DEV-02 | À FAIRE |
| DEV-04 | Site public | DEV-03 | À FAIRE |
| DEV-05 | Catalogue et référentiels | DEV-04 | À FAIRE |
| DEV-06 | Espace client et commandes | DEV-05 | À FAIRE |
| DEV-07 | Achats, disponibilité et préparation | DEV-06 | À FAIRE |
| DEV-08 | Regroupement, tournées et livraison | DEV-07 | À FAIRE |
| DEV-09 | Règlements, administration et pilotage | DEV-08 | À FAIRE |
| DEV-10 | PWA, performance et recette intégrée | DEV-09 | À FAIRE |
| DEV-11 | Déploiement pilote et exploitation | DEV-10 | À FAIRE |

La séquence est une proposition initiale révisable par le PO ; pas de dates ni d'estimations inventées.

## DEV-00 — Cadrage MVP et décisions techniques
Objectif : décider ce qui sera construit et éviter une architecture fondée sur des hypothèses métier.
- [ ] Inventorier le dépôt local, les documents métier, versions d'outils et état Git ; signaler les écarts avec GitHub.
- [ ] Définir personas, parcours et périmètre MVP (site public, commande B2B, back-office).
- [ ] Formaliser les règles indispensables : unités et conditionnements, devis ou commande ferme, tarif, disponibilité, modalités de validation, annulation, livraison, règlement, responsabilité opérationnelle.
- [ ] Cartographier rôles et droits, données sensibles et flux principaux.
- [ ] Faire approuver l'architecture détaillée, versions, hébergement, coûts, UI et stratégie PWA. Stack décidée par le PO le 19/12/2026 : Next.js/TypeScript (frontend) + WordPress Headless/WooCommerce (backend) ; Supabase écarté (voir docs/decisions/ADR-001 à 003 et docs/roadmap-technique-woocommerce.md).
- [ ] Définir modèle conceptuel, transitions, critères non fonctionnels et plan de tests ; documenter les décisions et questions ouvertes.
- [ ] Écrire docs/reports/DEV-00.md avec verdict et critères de DEV-01.
Acceptation : MVP et architecture approuvés ; questions bloquantes identifiées ; aucun scaffold ni service cloud créé sans accord.

## DEV-01 — Socle local et qualité
- [ ] Initialiser le projet selon ADR approuvé ; épingler runtime, gestionnaire et lockfile.
- [ ] Organiser modules, scripts dev/build/test/lint/typecheck/format/verify ; config stricte.
- [ ] Ajouter .gitignore, .env.example, README de démarrage Windows, données factices uniquement.
- [ ] Configurer tests unitaires et intégration, CI sans déploiement production, contrôle des secrets et dépendances.
- [ ] Vérifier installation propre, build et route minimale.
Acceptation : démarrage reproductible, commandes qualité vertes, aucun secret suivi, rapport DEV-01.

## DEV-02 — Design system
- [ ] Valider direction artistique, typographie, couleurs, logo ou placeholder explicite, composants et navigation.
- [ ] Maquetter accueil, catalogue, détail, panier, suivi client, tableau de bord administration.
- [ ] Construire composants accessibles et layouts mobile/tablette/desktop ; états vide/erreur/chargement.
- [ ] Tester responsive, clavier, contraste et budget de performance initial.
Acceptation : références visuelles approuvées par PO ; données de maquette signalées ; aucune logique commerciale fictive.

## DEV-03 — Données, identité et permissions
- [ ] Valider le modèle de données WooCommerce et du plugin `massassi-b2b`, cycles d'état et matrice rôles/capacités WordPress ; distinguer segment client et rôle.
- [ ] Créer la configuration WordPress reproductible (export, scripts, seeds synthétiques), tests de restauration ; interdire l'accès par défaut.
- [ ] Implémenter authentification, session, autorisations serveur et capacités WordPress (deny-by-default).
- [ ] Tester accès anonymes, clients A/B, opérations et admin, isolation des données, refus de droits et journalisation.
Acceptation : configuration reproductible, tests d'accès négatifs et positifs passants, aucune clé privilégiée exposée.

## DEV-04 — Site public
- [ ] Créer accueil, présentation, fonctionnement, offres, contact et accès commande.
- [ ] Intégrer contenus validés, métadonnées, sitemap et règles d'indexation ; exclure zones privées.
- [ ] Tester responsive, formulaires, navigation, accessibilité et performance.
Acceptation : site utilisable sans connexion, contenu vérifié, aucun chiffre, témoignage ou prix inventé.

## DEV-05 — Catalogue et référentiels
- [ ] Gérer catégories, produits, unités/conditionnements, clients, zones et tarifs selon règles approuvées.
- [ ] Gérer disponibilité publiée, dates de validité des prix et accès aux tarifs/coûts par rôle.
- [ ] Construire catalogue mobile, recherche, filtres, détail produit et interfaces admin.
- [ ] Tester unités, prix, quantités limites, inactifs et autorisations.
Acceptation : publication contrôlée, données cohérentes et coûts non exposés au client.

## DEV-06 — Espace client et commandes
- [ ] Implémenter compte client, panier/demande, validation serveur et historique.
- [ ] Calculer montants XOF côté serveur et conserver instantané prix/unité.
- [ ] Gérer références uniques, transitions, doublons, annulation et notification selon décisions métier.
- [ ] Tester changement de prix, quantités invalides, concurrence, réseau interrompu, accès croisé.
Acceptation : commande complète de bout en bout ; aucune confirmation trompeuse de stock ; aucune commande dupliquée lors d'un retry.

## DEV-07 — Achats, disponibilité et préparation
- [ ] Gérer fournisseurs internes, besoins agrégés et achats ; distinguer stock, réservation, disponibilité et réception.
- [ ] Enregistrer quantités reçues, écarts, pertes ou substitutions selon règles validées.
- [ ] Gérer allocation et préparation ; opérations atomiques et traçables.
- [ ] Tester réception partielle, stock insuffisant, annulation, concurrence, écarts et confidentialité des coûts.
Acceptation : rapprochement quantités commandées/achetées/reçues/préparées vérifiable.

## DEV-08 — Regroupements et livraisons
- [ ] Gérer zones, créneaux, dates limites et capacité selon règles validées.
- [ ] Regrouper commandes éligibles en lots/tournées sans fusionner les commandes individuelles.
- [ ] Préparer manifeste de livraison et affectation ; suivi livré/partiel/échec/retour selon transitions validées.
- [ ] Tester zone inconnue, limite horaire Africa/Dakar, annulation, regroupements multiples et livraison partielle.
Acceptation : traçabilité commande → lot → livraison ; pilote configurable sans zone codée en dur.

## DEV-09 — Règlements et pilotage
- [ ] Gérer suivi des règlements selon modalités approuvées, rapprochements et accès aux opérations sensibles.
- [ ] Calculer chiffres d'affaires, coûts, marges et volumes à partir des données réelles ; documenter formules et statuts retenus.
- [ ] Ajouter dashboard opérationnel, filtres, exports autorisés et audit.
- [ ] Tester paiements partiels, doubles saisies, corrections, annulations et cohérence des KPI.
Acceptation : montants réconciliables, droits vérifiés ; aucune intégration de paiement ni crédit sans autorisation spécifique.

## DEV-10 — PWA et recette intégrée
- [ ] Ajouter manifest, icônes, stratégie service worker et installation mobile.
- [ ] Tester réseau lent/interrompu, reprise et absence de cache privé ; pas de commande hors ligne envoyée silencieusement.
- [ ] Exécuter parcours complets client → commande → achats → regroupement → livraison → règlement.
- [ ] Vérifier performance, accessibilité, navigateurs, permissions, secrets et vulnérabilités ; tester restauration.
- [ ] Organiser recette PO, anomalies et correctifs.
Acceptation : toutes les exigences MUST vérifiées ; aucun défaut bloquant ; dossier de recette et verdict documentés.

## DEV-11 — Déploiement pilote et exploitation
- [ ] Confirmer périmètre terrain, zone, fournisseurs, conditions commerciales et critères de réussite.
- [ ] Valider confidentialité dépôt, budget, hébergement, domaine, environnements, accès, données personnelles et obligations applicables.
- [ ] Préparer migration, sauvegarde, monitoring, logs, support, plan de rollback et procédures.
- [ ] Déployer en recette ; tester puis demander GO explicite pour production.
- [ ] Documenter exploitation, formation, feedback terrain et backlog V2.
Acceptation : GO production distinct, reprise testée, responsables identifiés, fonctionnement pilote vérifié. Ne pas déclarer pilote commercial réussi avant données terrain.

## Registre des décisions ouvertes
| ID | Décision | Échéance logique |
|---|---|---|
| DEC-01 | Stack : **décidée le 19/12/2026 (WordPress Headless + WooCommerce)**. Restent à valider : versions, hébergement WordPress, budget, modélisation du devis | DEV-00 |
| DEC-02 | Périmètre MVP et parcours devis/commande | DEV-00 |
| DEC-03 | Rôles, droits et gestion des données | DEV-03 (principes DEV-00) |
| DEC-04 | Tarifs, unités, minimums et disponibilité | DEV-05 |
| DEC-05 | Annulations, stock, achats et substitutions | DEV-06/07 |
| DEC-06 | Zone pilote, regroupements, seuils, jours et frais | DEV-08 |
| DEC-07 | Modes de paiement et règles de rapprochement | DEV-06/09 |
| DEC-08 | Confidentialité dépôt, charte, marque et contenus | Avant publication sensible / DEV-02 |
Les éléments métier nécessaires à un lot sont des prérequis bloquants de ce lot ; aucun défaut de décision ne doit être masqué.

## Journal de suivi
| Date | Lot | Action | Résultat | Prochain pas |
|---|---|---|---|---|
| 2026-12-09 | Gouvernance | Initialisation CLAUDE.md et TASKS.md | Cadre proposé ; aucun lot validé | Autoriser DEV-00 |
| 2026-12-19 | Devis B2B phase 1 | Formulaire de devis, reprise du panier, interface de stockage `RecordStore` (JSON local), V5.1 | VALIDÉ par le PO le 19/12/2026 (tests : voir docs/reports/devis-b2b-phase-1.md) | Valider l'architecture détaillée WordPress ; phases 2 et 3 du devis non démarrées |
| 2026-12-19 | Architecture | Décision WordPress Headless + WooCommerce ; Supabase écarté ; documents actifs mis à jour | VALIDÉ (principe) ; architecture détaillée en attente | Validation de docs/roadmap-technique-woocommerce.md |

## Modèle obligatoire de clôture
- Lot / date / branche / commit (si disponible)
- Objectif et périmètre autorisé
- Tâches réalisées et preuves
- Fichiers et décisions modifiés
- Commandes réellement exécutées et résultats (PASS/FAIL/NON EXÉCUTÉ)
- Critères d'acceptation, anomalies, risques, décisions ouvertes
- Procédure de rollback
- Verdict technique : GO / GO CONDITIONNEL / NO GO
- Validation PO : EN ATTENTE / VALIDÉ / REFUSÉ (date et décision)
- Prochaine action autorisée

Enregistrer le rapport dans docs/reports/DEV-XX.md et reporter son chemin ici. Ne jamais modifier rétroactivement une preuve ni marquer un lot validé sans accord.

| 2026-12-19 | W1 réorienté | PO : WordPress hébergé sur **Hostinger** (backend permanent), Next.js sur Vercel. Environnement local Docker abandonné (jamais installé, fichiers supprimés). Préparé : `src/lib/massassi/wordpress/config.ts` + 7 tests (35/35), `.env.example`, `docs/architecture/connexion-nextjs-wordpress.md`, `verification-stock-et-prix.md`, roadmap v1.1. **En attente : URL WordPress et accès fournis par le PO.** Aucune connexion, installation ni écriture. |

| 2026-12-19 | W1b/W1c/W2 réalisés | WordPress Hostinger audité (lecture seule) puis configuré : sauvegarde vérifiée hors public_html, durcissement (wp-config, .htaccess, mu-plugin REST), extensions Hostinger AI/Reach désactivées, XOF/SN/Africa/Dakar, coupons et stock off, compte technique rôle `read`. Rapports : `docs/reports/W1b-audit-wordpress-hostinger.md`, `W1c-W2-configuration-et-recette.md`. **Attente validation PO avant W3.** |

| 2026-12-19 | W3 local | Plugin `massassi-b2b` 0.1.0 développé dans `wordpress-backend/plugins/massassi-b2b/` (32 tests PHP verts dont concurrence à 8 processus), contrat `docs/architecture/api-massassi-v1.md`, rapport `docs/reports/W3-plugin-massassi-b2b-local.md`. Restauration de la base testée (import réel sous préfixe rt_). **Non installé** : attente du feu vert du PO pour l installation distante. |
| 2026-12-19 | W3 recette distante + ergonomie 0.1.1 | Plugin 0.1.0 installé et recetté sur Hostinger (API, idempotence réelle, droits, stock, e-mails, audit). PO valide la recette technique ; anomalies d'ergonomie corrigées en 0.1.1 : fiche de devis en lecture seule, liste (colonnes, tris, filtres, recherche, vues par statut), « Privé/Publier » masqués (devis toujours privé), boîte « Commande MASSASSI », libellés FR (pack de langue WooCommerce mis à jour). Sauvegarde avant redéploiement, 38 tests PHP verts, non-régression API OK, données de test supprimées. Rapport : `docs/reports/W3-recette-distante.md`. **Attente validation PO avant W4.** Front Vercel non connecté. |
| 2026-12-19 | W4 connexion frontend ↔ WordPress (preview, en attente de validation PO) | `WordPressStore` strict (sans repli), idempotence par contenu, routes devis/commande, plugin 0.1.2 (événements, profils), architecture d'événements et préparation Brevo **inactive** (69 tests Next.js, 42 tests PHP). Audit : `docs/architecture/audit-formulaires-et-parcours.md`. Rapport : `docs/reports/W4-connexion-frontend-backend.md` (recette preview faite, validation PO en attente). Aucune activation en production. |
| 2026-12-19 | Accueil : « Prix de la semaine » | Catégorie retirée au-dessus du nom, conditionnement réel sous le nom, mention « Tarifs dégressifs selon volume » seulement si un palier est actif, note « prix indicatifs ». |
| À planifier | W4.1 / W4.2 / W4.3 Brevo | Transactionnel, CRM, marketing : `docs/architecture/evenements-et-brevo.md`. Prérequis PO : compte, domaine d'envoi, gabarits, pipeline, consentements. |
| À planifier | W5.1–W5.5 | Tarification dynamique et panier B2B intelligent : `docs/architecture/roadmap-w5-tarification-dynamique.md`. Décisions PO requises avant tout développement. |
| Réserves W3 restantes | — | Stock et e-mails non testables avec des produits réels avant l'import du catalogue (W5.1) ; solutions transitoires T1–T9 actives ; session non-admin inexpliquée lors de la recette ; notifications WordPress désactivées. |
| 2026-12-20 | W5.1 audit catalogue de référence (Thiaroye) | 274 références brutes, 125 écartées, 77 fiches uniques (56 retenues, 21 à arbitrer). Rapport `docs/reports/W5.1-audit-catalogue-thiaroye.md`, CSV d'étude `docs/catalogue/etude-de-marche-W5.1.csv`. **Aucune écriture WordPress** ; import en attente de validation PO. |
| 2026-12-20 | W5.1 import en brouillon | 73 produits créés (56 retenus + 17 complémentaires), brouillon, sans prix, `prix_sur_demande` ; sauvegarde vérifiée, simulation OK, 0 erreur, contrôles OK, retour arrière testé à blanc. Rapport `docs/reports/W5.1-import-catalogue-brouillon.md`. Prochain lot à valider : administration du catalogue (plugin), route catalogue, affichage « Prix sur demande ». |
