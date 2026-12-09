# MASSASSI-AGRO — TASKS
Version 1.0 | 2026-12-09 | Responsable de validation : Product Owner

## Tableau de bord
- État global : DESIGN SYSTEM — DEV-01 validé avec réserves acceptées ; DEV-02 autorisé.
- Lot actif : DEV-02 ; CI et recette navigateur validées techniquement, revue visuelle PO en attente. Branche : dev-02-minimal.
- Lots validés : 1/12. DEV-01 validé avec réserves documentées ; DEV-00 non clôturé.
- Gouvernance : CLAUDE.md et ce registre initialisés.
- Dépôt public : ne publier aucune information confidentielle ; passage en privé à décider avant données sensibles.
- Sources : CLAUDE.md, README.md et documents métier locaux à inventorier.

Statuts autorisés : À FAIRE, EN COURS, BLOQUÉ, EN REVUE, VALIDÉ, REPORTÉ.
Une case cochée représente un résultat vérifié, pas une intention. Le PO valide la clôture. Un lot dépend du GO du précédent, sauf exception explicitement documentée.

## Roadmap de référence
| ID | Lot | Dépendances | Statut initial |
|---|---|---|---|
| DEV-00 | Cadrage MVP et décisions techniques | Aucune | BLOQUÉ |
| DEV-01 | Socle local et qualité | DEV-00 (GO démarrage PO) | VALIDÉ |
| DEV-02 | Design system et interfaces de référence | DEV-01 | EN REVUE |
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
- [ ] Comparer et faire approuver stack, versions, hébergement, coûts, UI et stratégie PWA. Candidat : monolithe modulaire Next.js/TypeScript/PostgreSQL/Supabase/pnpm.
- [ ] Définir modèle conceptuel, transitions, critères non fonctionnels et plan de tests ; documenter les décisions et questions ouvertes.
- [x] Écrire docs/reports/DEV-00.md avec verdict et critères de DEV-01.
Acceptation : MVP et architecture approuvés ; questions bloquantes identifiées ; aucun scaffold ni service cloud créé sans accord.

## DEV-01 — Socle local et qualité
- [x] Initialiser le projet selon ADR approuvé ; épingler runtime, gestionnaire et lockfile.
- [x] Organiser modules, scripts dev/build/test/lint/typecheck/format/verify ; config stricte.
- [x] Ajouter .gitignore, .env.example, README de démarrage Windows, données factices uniquement.
- [ ] Configurer tests unitaires et intégration, CI sans déploiement production, contrôle des secrets et dépendances.
- [x] Vérifier installation propre, build et route minimale (CI Linux ; Windows à vérifier séparément).
Acceptation : démarrage reproductible, commandes qualité vertes, aucun secret suivi, rapport DEV-01.

## DEV-02 — Design system
- [ ] Valider direction artistique, typographie, couleurs, logo ou placeholder explicite, composants et navigation.
- [ ] Maquetter accueil, catalogue, détail, panier, suivi client, tableau de bord administration.
- [ ] Construire composants accessibles et layouts mobile/tablette/desktop ; états vide/erreur/chargement.
- [ ] Tester responsive, clavier, contraste et budget de performance initial.
Acceptation : références visuelles approuvées par PO ; données de maquette signalées ; aucune logique commerciale fictive.

## DEV-03 — Données, identité et permissions
- [ ] Valider modèle relationnel, contraintes, cycles d'état et matrice permissions ; distinguer segment client et rôle.
- [ ] Créer migrations locales, seeds synthétiques, tests de rollback ou restauration ; interdire accès par défaut.
- [ ] Implémenter authentification, session, autorisations serveur et politiques RLS si retenues.
- [ ] Tester accès anonymes, clients A/B, opérations et admin, isolation des données, refus de droits et journalisation.
Acceptation : migrations reproductibles, tests d'accès négatifs et positifs passants, aucune clé privilégiée exposée.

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
| DEC-01 | Stack, versions, hébergement et budget | DEV-00 |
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
| 2026-12-09 | DEV-00 | GO PO et préparation de docs/missions/DEV-00.md | Mission prête ; exécution locale non vérifiée | Audit et livrables |
| 2026-12-09 | DEV-00 | ChatGPT reprend le développement et livre six documents | GO CONDITIONNEL ; audit Windows non réalisé | Validation du socle et périmètre par PO |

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

## Mise à jour DEV-01 — 2026-12-09
GO PO pour initialisation ; scaffold livré, lockfile et CI à vérifier. Aucun déploiement, aucun lot artificiellement clôturé.

### DEV-01B — Corrections du socle
- [x] Délimiter les contrôles au code du socle ; conserver Ambaz comme référence non intégrée.
- [x] Récupérer le lockfile généré par pnpm dans la CI et le versionner avec les corrections.
- [x] Confirmer installation frozen, format, lint, typecheck, tests, build, smoke et audit (CI 48325708162).
- [x] Revue finale et validation PO avant DEV-02 (GO explicite, réserves acceptées).

Résultat DEV-01B : CI SUCCESS (53f813a) ; 2 tests unitaires et smoke PASS, aucune vulnérabilité connue rapportée par pnpm audit. La tâche combinée de contrôle des secrets reste ouverte (pas de scan exhaustif). Vérification locale Windows et revue des licences Ambaz à prévoir. GO CONDITIONNEL DEV-02 soumis au PO. Aucun lot suivant lancé.

## GO DEV-02 — 2026-12-09
PO valide DEV-01 avec les réserves documentées et demande une direction minimaliste. Ambaz Grocery Shop est une référence ergonomique ; licence non attestée dans le dépôt, aucun code ou asset importé avant justificatif. Design original, données fictives uniquement, aucun déploiement. Travail sur dev-02-minimal ; DEV-03 non commencé.

## DEV-02 — Livraison initiale minimaliste
- [x] Examiner les composants Grocery Shop et documenter les principes réutilisables.
- [x] Créer tokens, composants originaux et maquettes navigables (sans importer Ambaz).
- [x] Vérifier CI, routes et tests (48328057020, commit 24110bf).
- [x] Recette Chromium responsive et parcours clavier/interaction (CI 48349282083).
- [ ] Validation visuelle PO et vérification accessibilité approfondie/appareils réels.
- [ ] Licence Ambaz reportée sur demande PO ; obligatoire avant copie de code/visuels et redistribution.
Rapport : docs/reports/DEV-02.md ; design : docs/design/DESIGN-SYSTEM-V1.md.

Recette DEV-02 : automatisation navigateur et captures ajoutées ; résultats en attente. Licence reportée, DEV-03 non commencé.

### DEV-02B — Recette finale
- [x] Corriger la synchronisation des assertions de navigation.
- [x] Vérifier CI stricte : 5 tests, 28 contrôles viewport, 4 parcours navigateur, 16 captures, aucun problème pageerror ni vulnérabilité connue signalée (run 48349282083).
- [ ] Validation visuelle PO ; fusion après accord. DEV-03 non commencé.
Réserves : licence Ambaz reportée, logo/illustrations provisoires, Windows/téléphone réel, audit accessibilité et secrets exhaustif non exécutés. Rapport docs/reports/DEV-02.md. GO CONDITIONNEL DEV-03.
