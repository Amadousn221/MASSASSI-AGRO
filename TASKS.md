# MASSASSI-AGRO — TASKS
Version 1.0 | 2026-12-09 | Responsable de validation : Product Owner

## Tableau de bord
- État global : DESIGN SYSTEM — DEV-01 validé avec réserves acceptées ; DEV-02 autorisé.
- Lot actif : DEV-07 ; poursuite PO 2026-12-10. Branche de travail : dev-07-procurement. Prototype indépendant dev-02-minimal archivé, non fusionné.
- Lots validés : 6/12 (DEV-01 à DEV-06, périmètres et réserves documentés). DEV-01 validé avec réserves documentées ; DEV-00 non clôturé.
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
| DEV-02 | Design system et interfaces de référence | DEV-01 | VALIDÉ |
| DEV-03 | Données, identité et permissions | DEV-02 | VALIDÉ |
| DEV-04 | Site public | DEV-03 | VALIDÉ |
| DEV-05 | Catalogue et référentiels | DEV-04 | VALIDÉ |
| DEV-06 | Espace client et commandes | DEV-05 | VALIDÉ |
| DEV-07 | Achats, disponibilité et préparation | DEV-06 | EN COURS |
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
PO valide DEV-01 avec les réserves documentées et demande une direction minimaliste. Ambaz Grocery Shop est la base UI obligatoire. Licence à vérifier ultérieurement sur instruction PO ; aucun déploiement ou nouvelle redistribution. Travail sur dev-02-ambaz ; DEV-03 non commencé.

## Réorientation DEV-02 — PO, 2026-12-09
Le PO demande une adaptation directe du template Ambaz existant, et non des composants recréés. Le prototype indépendant dev-02-minimal est conservé sans fusion et ses tests ne valent pas validation du template. Priorité : modifier les composants existants dans ambaz-nextjs-v2-[Updated]/, conserver structure, styles, icônes, responsive et comportements, simplifier par composition et retirer éléments B2C inutiles. Nouveaux composants visuels interdits si un équivalent existe ; toute exception à faire valider par PO. Le socle technique et les contrôles sécurité restent distincts.
- [x] Inventaire et première adaptation : page Grocery Shop, hero, catégories, réassurance, navigation desktop.
- [ ] Adapter header complet, footer, mobile, catalogue, cartes, détails, panier et compte en réutilisant les fichiers existants. Retirer prix/avis/promotions fictifs avant toute mise en service.
- [ ] Vérifier build et recette du vrai template avec son environnement et dépendances ; CI racine ne couvre pas Ambaz.
- [ ] Examiner droits de réutilisation/distribution avant mise en service ; report demandé par PO.
- [ ] Valider direction visuelle et plan d'intégration au socle ; DEV-03 non commencé.

### DEV-02-AMBAZ — Adaptation navigation
- [x] Accueil redirigé vers Grocery Shop ; header, logo provisoire via Logo existant, annonce, catégories, navigation mobile, recherche et métadonnées adaptés en place.
- [x] Footer simplifié ; désactivation de l'envoi de commande et des champs de connexion de démonstration ; retrait des overlays newsletter/comparaison.
- [ ] Vérifier build et audit du template avec son package-lock npm existant (CI dédiée).
- [ ] Adapter cartes, filtres, prix, détails produit, panier et autres formulaires ; aucune donnée de démonstration à considérer comme une offre réelle.

### DEV-02-AMBAZ — Catalogue et fiche produit
- [x] Adapter GroceryProductCard et ProductDetailContent existants : retirer promotions, compteurs, avis, prix USD visibles et garanties fictives du parcours catalogue ; fiche inconnue renvoie 404 ; données structurées commerciales de démonstration retirées.
- [x] Adapter FilterSidebar et MobileFilterDrawer existants : familles agricoles, recherche, tri par nom, état vide, masquer filtres non pertinents.
- [x] Adapter panier et tiroir existants en aperçu non transactionnel. Données et conditionnements non validés, aucune saisie de commande réelle.
- [x] Corriger configuration ESLint héritée (FlatCompat incompatible) ; vérifier résultat CI, erreurs héritées à traiter.
- [ ] BLOQUANT avant mise en service : corriger 20 vulnérabilités détectées dans CI Ambaz 48368353042 (2 critiques, 8 hautes, 9 modérées, 1 faible), revue et mise à jour contrôlée package-lock npm, nouveau build et audit. Ne pas utiliser npm audit fix --force sans revue.
- [ ] Recette navigateur réelle du template ; vérifier formulaires et routes de démonstration résiduelles, identité complète et données commerciales. DEV-03 non commencé.

### DEV-02-AMBAZ — Recette et sécurisation de l’aperçu
- [x] Build du template PASS sur 78f8218 (CI 48369827658, étape build ; audit/lint distincts).
- [x] Adapter les formulaires Ambaz d’inscription et réinitialisation, sans saisie ni envoi ; route checkout temporairement redirigée vers panier.
- [x] Borner pagination du catalogue et ajouter smoke HTTP/API dédié au template (résultat à confirmer).
- [ ] Mettre à jour dépendances sur branche de sécurité séparée, conserver lockfile reproductible, valider build/audit avant intégration.
- [ ] Recette visuelle et contrôles exhaustifs ; données métier et fonctionnalités réelles restent à compléter ensuite.

### DEV-02-AMBAZ — Dette technique
- [x] Tester mise à niveau candidate : audit 0 vulnérabilité connue et build/smoke PASS (48370476817), mais lint FAIL.
- [x] Corriger le workflow d'export du lock candidat (artefact initial absent).
- [x] Corriger plusieurs défauts React du catalogue et des accordéons existants ; validation CI en attente.
- [ ] Intégrer manifeste/lock exacts testés, relancer installation reproductible, build, smoke, lint et audit sur branche principale de travail.
- [ ] Recette navigateur réelle Ambaz et traitement de la dette lint résiduelle. Aucun lot validé sur une CI rouge.

### DEV-02-AMBAZ — Intégration de sécurité
- [x] Intégrer package.json et package-lock.json exacts de la CI candidate 48371596285 (commit c4d919d, audit candidat 0 vulnérabilité connue).
- [x] Ajouter recette Chromium du véritable template : 7 pages × 4 largeurs, parcours de recherche/fiche et garde-fous, captures 390/1280 px. Résultats à confirmer.
- [ ] Valider la CI après intégration, examiner captures, corriger anomalies et lint. DEV-03 reste conditionné à cette recette ; aucun environnement distant modifié.

### DEV-02 — Contrôle du 10 décembre 2026
- [x] Intégrer manifeste et lockfile candidat exacts (c4d919d).
- [x] Valider npm ci, build, smoke HTTP/API, Chromium 28/28 et 4/4, audit 0 vulnérabilité connue, sur commit a275159 (CI 48500950796).
- [x] Générer 14 captures à 390/1280 px ; premières captures (CI 48500629642) examinées : placeholders d'images, libellés anglais et accent orange résiduel, à compléter ultérieurement.
- [ ] Lint global : 31 erreurs / 28 avertissements restants (44/31 initialement). Ne pas déclarer CI verte. Corriger ou isoler les anciennes démos avec décision d'architecture explicite et contrôles non contournés.
- [ ] Finaliser choix application unique, visuels et contenu, recette physique/contraste et licence avant mise en service.
- [x] Préparer DEV-03A sur branche dev-03-preparation, commit 8af2188 : brouillon SQL identité/catalogue, matrice RLS, plan Auth SSR. Aucun SQL exécuté, aucune migration créée/appliquée, aucun projet cloud modifié. DEV-02 reste actif ; DEV-03 non validé ni lancé en exécution.

### DEV-02 — Clôture technique en cours
- Corrections des 31 erreurs du dernier rapport sur 22 fichiers Ambaz existants : commits bc29919, 76050d4, 8246e92 ; résultat final de la CI 48502305474 à confirmer. Aucun changement de règles ESLint.
- ADR-002 proposé : application cible Ambaz directement exécutable, socle racine temporaire, convergence avant intégration fonctionnelle DEV-03. README et lanceur local Windows ajoutés ; lanceur non testé sur Windows.
- DEV-03A reste préparé séparément, aucune migration appliquée.

### GO DEV-03 — 2026-12-10
- [x] DEV-02 validé avec réserves : CI 48502563098 PASS, 0 erreur ESLint (25 avertissements), build/smoke, 28 contrôles responsive, 4 parcours navigateur, audit 0 vulnérabilité connue. Finitions, licence, Windows/appareils physiques et anciennes démos non recettées reportés ; NO GO production.
- [x] Reprendre les trois documents préparatoires DEV-03A et adopter Ambaz comme cible unique de développement (ADR-002).
- [x] Ajouter workflow de génération CLI et recette isolée Supabase locale : identité, catalogue et refus d'écriture. Tests non encore vérifiés.
- [ ] Récupérer config et migration générées et vérifiées ; intégrer avec noms CLI authentiques. Aucun cloud.
- [ ] Intégrer SDK SSR épinglés, contrôles session/membership, formulaires Ambaz, tests auth applicatifs, advisors et rollback ; pas de production.

### DEV-03 — Migration générée
- [x] CLI 3.1.0 et génération de la première migration ; SQL appliqué lors du premier reset (CI 48503960091). Redémarrage Storage FAIL (DNS Docker) ; Auth/RLS non testés.
- [x] Versionner config et migration issues de la génération CLI ; correction de la recette isolée, sans service Storage/Edge/analytics non requis ; contrôler ports loopback.
- [ ] Vérifier nouvelle CI de reconstruction, JWT, RLS et advisors. Auth SSR Ambaz reste en attente.

### DEV-03 — Recette RLS intermédiaire
- [x] Recréer le stack jetable depuis migration versionnée et confirmer bindings loopback (48504619060).
- [x] RLS01–18 et AUTH04 : vérifications Data API réelles PASS ; refus d'inscription 422 détecté, assertion trop restrictive à corriger.
- [ ] Confirmer refus d'inscription sans création utilisateur, JWT falsifié et advisors (nouvelle CI).
- [ ] Valider et intégrer SDKs Auth et endpoint SSR candidats (branche dev-03-auth-candidate, 48504847301) ; login réel et tests de session encore à réaliser.

### DEV-03 — Auth SSR intégrée
- [x] CI base locale 48504998197 SUCCESS : 18 scénarios RLS, AUTH03/04/07, reconstruction, advisors.
- [x] SDKs épinglés et lock exact intégré après CI 48504847301 SUCCESS.
- [x] Route session serveur GET/POST/DELETE et formulaire de connexion Ambaz adapté (local uniquement, inscriptions fermées).
- [ ] Valider CI combinée réelle Auth+DB+Ambaz : cookies, CSRF, isolation, révocation et logout. Recette navigateur, refresh session, MFA/personnel et durcissement production restent à faire.

### DEV-03 — Recette navigateur et locale
- [x] CI 48505832787 SUCCESS : Auth SSR HTTP réelle, isolation, cookies, CSRF, révocation, logout, build/lint/audit/advisors.
- [x] Adapter état de chargement du formulaire existant ; ajouter recette Chromium desktop/mobile et guide Windows non destructif.
- [ ] Confirmer nouvelle CI navigateur ; tester Windows physique, refresh explicite et permissions personnel. Pas de GO production.

### DEV-03 — Contrôles internes candidats
- [x] CI navigateur 48506452229 SUCCESS : connexion, isolation et révocation en desktop/mobile.
- [x] Préparer migration et sonde personnel sur dev-03-staff-candidate : rôles distincts, AAL2 en RLS, aucun accès métier ; recette TOTP + refresh explicite.
- [ ] Valider candidate réelle, intégrer migration générée et code, recetter enrôlement/challenge MFA UI avant activation personnel. Windows et production restent hors validation.

### DEV-03 — Intégration staff
- [x] CI candidate 48507410322 SUCCESS : STAFF01–04, MFA TOTP réel, refresh explicite, refus croisés, révocation, Chromium/RLS clients.
- [x] Intégrer migration CLI versionnée et fichiers testés sur dev-03-local sans fusion ; nouvelle CI requise.
- [ ] Implémenter et tester le parcours personnel MFA dans le formulaire Ambaz existant ; expiration naturelle, Windows et production restent ouverts.

### DEV-03 — Parcours personnel
- [x] Migration staff générée intégrée (7d214ab), CI candidate 48507410322 verte.
- [x] Mode personnel dans le formulaire Ambaz existant avec challenge TOTP pré-enrôlé ; test STAFF05 ajouté.
- [ ] Confirmer CI intégrée, documenter enrôlement/récupération contrôlés et limites ; pas de back-office ni de production.

### DEV-04 — GO PO
- [x] DEV-03 : CI 48510391881 SUCCESS, parcours personnel MFA réel. GO PO pour poursuivre, réserves production, enrôlement/récupération et Windows maintenues.
- [x] Adapter accueil, à propos, offres, fonctionnement, FAQ, contact et navigation à partir des composants/pages existants Ambaz. Aucun nouveau composant visuel. Envoi contact désactivé, données et visuels provisoires.
- [ ] Recette responsive/navigation, métadonnées et garde d'indexation, inventaire routes de démo, choix canal contact et validation métier. Aucune publication.

### DEV-04 — Recette publique
- [x] Adapter navigation desktop, liens fonctionnement, labels contact et garde noindex (robots et en-tête).
- [x] Ajouter recette 36 contrôles responsive et 8 parcours (dont 4 publics), captures 18 ; conserver CI DEV-03 sur nouvelle branche.
- [ ] Vérifier CI, captures, isolation des routes démo et budget performance ; coordonnées/contact, images, SEO final et métier à valider.

### DEV-04 — Contrôles de finition
- [x] CI 48511566481 : 36/36 responsive, 8/8 parcours, 18 captures ; CI Auth et socle vertes.
- [x] Implémenter isolation des routes démo et améliorer lanceur local avec cache contrôlé. Tests ajoutés, résultats en attente.
- [ ] Vérifier CI, finitions visuelles, performance, canal contact et licence. DEV-05 non démarré.

### DEV-05 — GO PO
- DEV-04 : GO pour poursuite après CI publique 48511566481 et socle/Auth verts ; dernière CI durcissement 48513047323 (build, cache lanceur et smoke PASS, reste en attente lors de la reprise), réserves visuelles, contact, licence et Windows. Pas de GO production.
- Implémenter brouillon SQL conditionnements, prix datés XOF, visibilité en cascade RLS et API réelle en lecture seule ; recette jetable via CLI. À valider avant intégration définitive de la migration.
- Catalogue Ambaz encore démonstration : remplacer ses trois endpoints et la fiche après validation de la source de données, sans valeur fictive ni fallback silencieux en mode connecté. Aucun DEV-06 avant GO.

### DEV-05 — Recette SQL initiale
- [x] CI 48513649986 : SQL/RLS, prix datés, API catalogue Supabase et régression Auth PASS.
- [x] Intégrer migration générée par CLI, verrouiller sa présence dans CI.
- [ ] Corriger format du script DEV-05 (socle 48513649990), connecter UI et valider CI complète.

### DEV-05 — Raccordement UI
- [x] Implémenter lecture Supabase sur les 3 API Ambaz et affichage conditionnements/prix dans les composants d'origine ; migration déjà intégrée.
- [ ] Vérifier build, tests navigateur connecté, absence de fallback et format socle ; données commerciales à valider. Aucun DEV-06 sans GO.

### DEV-05 — Recette connectée
- [x] CI 48516943028 SUCCESS : catalogue réel, RLS, API et Chromium 390/1280, régression Auth/MFA. CI Ambaz 48516943038 verte.
- [x] Intégrer format exact Prettier 3.6.2 du script de recette.
- [ ] Confirmer CI socle post-format et clôture technique ; données réelles et licence restent réservées.

### DEV-06 — GO PO
- [x] DEV-05 recette catalogue connectée et socle format corrigé/CI 48518420476 verte ; réserves documentées. Autres CI post-format encore en cours à la reprise.
- [ ] Valider migration candidate demandes non engageantes, API locale et tests isolation/idempotence/concurrence/prix. Aucun panier ni commande ferme activés.
- [ ] Intégrer migration vérifiée, réutiliser panier Ambaz, historique et recette navigateur ; arbitrer confirmation, annulation, notification, frais et conditions métier avant mise en service.

### DEV-06 — Intégration SQL
- [x] CI 48518964929 SUCCESS : SQL, API, concurrence, isolation, repricing et révocation.
- [x] Intégrer migration CLI vérifiée. CI post-intégration et panier/historique à tester.

### DEV-06 — Panier candidat
- [x] Implémenter raccordement produit/panier/historique à la demande locale avec flag, brouillon séparé et reprise idempotente par onglet.
- [ ] Valider compilation et recette réelle navigateur, perte réseau, reprise, historique et isolement. Clôture DEV-06 non acquise.

### DEV-06 — Correction recette
- [x] Identifier erreur lint 48522396704, corriger chargement asynchrone du pending et ajouter refus acteur divergent.
- [ ] Confirmer les trois CI et la recette Chromium connectée ; DEV-07 reste non démarré.

### DEV-07 — Première tranche
- [x] DEV-06 : CI 48523264750, 48523264719 et 48523264726 SUCCESS ; périmètre demandes non engageantes, réserves maintenues. Poursuite métier demandée par PO.
- [ ] Recette SQL/API du référentiel fournisseurs et intentions internes, ADR-007 proposé ; coût protégé par Operations AAL2 ; aucun achat ferme/stock.
- [ ] Intégrer migration validée ; concevoir confirmation, réception, mouvements et allocation avec règles métier, puis interface back-office. Ne pas intervenir sur design accueil Astra.

### DEV-07 — Recette initiale
- [x] CI 48525262266, 48525262242, 48525262173 SUCCESS : fournisseurs, intentions, coûts et isolation MFA.
- [x] Intégrer migration CLI vérifiée ; CI post-intégration requise.
- [ ] Préparer registre des achats et réceptions avec contrôle de concurrence, sans engagement externe ni allocation client.

### DEV-07 — Réception candidate
- [x] Développer SQL et API achats enregistrés/réceptions, séquence unique, rapprochement accepté/rejeté/reliquat ; ADR-008 proposé.
- [ ] Confirmer CI et intégrer la migration générée ; définir stock/sorties/allocation après confirmation client. Aucun DEV-08.

### DEV-07 — Correctif recette et stock
- [x] Identifier TS2345 dans CI 48527101132 et corriger les select littéraux séparés ; test concurrent de même clé renforcé.
- [x] Documenter ADR-009 modèle stock/allocation proposé, règles ouvertes et critères de recette.
- [ ] Confirmer CI achats/réceptions, intégrer migration générée uniquement après PASS ; ensuite implémenter stock. Ne pas démarrer DEV-08.

### DEV-07 — Origines de stock
- [x] CI build Ambaz 48528362682 et socle 48528362763 SUCCESS ; recette DB 48528362704 encore en cours au moment du changement.
- [x] Développer projection interne des réceptions acceptées avec filtre, pagination et tests rejet total ; aucun stock disponible calculé.
- [ ] Valider CI réceptions, intégrer migration CLI ; confirmer projection. Puis moteur journal et allocation après confirmation client.

### DEV-07 — Réceptions validées
- [x] CI 48528362704 SUCCESS : réception partielle, rejet, concurrence, rejeu et confidentialité.
- [x] Migration CLI réception intégrée et vérifiée par SHA blob.
- [ ] CI post-intégration et projection received-lots ; préparer ensuite journal de stock et confirmation de commande avant allocation.

### DEV-07 — Stock physique candidat
- [x] Implémenter candidat SQL pertes et projection physique reçus moins pertes, API et tests concurrence/rôles ; aucun mouvement réel.
- [ ] Recette de la projection reçus et du stock candidat ; intégrer migration CLI seulement après PASS. Confirmation client, réservation et sortie atomiques restent à développer.

### DEV-07 — Stock physique validé
- [x] CI 48529270395, 48529270269, 48529270359 SUCCESS : projection lots, pertes, solde physique et concurrence.
- [x] Migration CLI stock intégrée et vérifiée.
- [ ] Confirmation des commandes avec accord client et réservation atomique ; CI post-intégration.

### DEV-07 — Confirmation candidate
- [x] Développer offre explicite et acceptation distincte, prix/conditions immuables et unique commande, API locale et tests. ADR-010 proposé.
- [ ] Valider CI et intégrer migration générée ; interface et journal atomique stock/allocation restent à réaliser. Pas de DEV-08.

### DEV-07 — Confirmation validée
- [x] CI 48536074438, 48536074496, 48536074398 SUCCESS ; intégrer migration CLI confirmée.
- [ ] Journal unifié stock et allocation ; interface et recette post-intégration.

### DEV-07 — Allocation candidate
- [x] Implémenter journal unifié SQL/API pour réservations, libérations et sorties, avec protections lot/ligne et tests ; migration candidat uniquement.
- [ ] Valider et intégrer migration CLI après CI verte ; vérifier historique des pertes, puis interface opérateur/client et recette globale. DEV-08 non démarré.

### DEV-07 — Allocation validée (reprise)
- [x] CI 48537172985, 48537172915 et 48537173002 SUCCESS sur 338f801 : journal, réservations, libérations, sorties, concurrence lot/ligne, pertes historiques, rôles et régressions.
- [x] Migration CLI supabase/migrations/20261210113713_stock_allocation.sql intégrée à partir du contenu exporté par CI, comparé à l'identique au brouillon (blob 022c941834abf530daf2b07014dc4068a5073a59). Workflow exige désormais la migration committée.
- [ ] Confirmer CI post-intégration, puis inventorier les composants Ambaz et réaliser interface opérateur/client avec recette permissions, erreurs et rejeu. Pas de DEV-08 avant GO PO. Annulation, retour et péremption restent à arbitrer.

### DEV-07 — Espace opérations candidat
- [x] Composition de page /staff/operations en lecture seule avec Button/Pagination Ambaz, tables fournisseurs/intentions/achats/réceptions/stocks, flag local et refus API ; lien personnel Opérations uniquement.
- [ ] Confirmer CI post-intégration et recette Chromium réelle des rôles, révocation, mobile/desktop. Ajouter mutations et confirmation client après validation ; aucune nouvelle règle commerciale.

### DEV-07 — Premières écritures opérateur candidates
- [x] CI 48539302774, 48539302804, 48539302868 SUCCESS ; interface de consultation validée.
- [x] Formulaires fournisseur, achat depuis intention existante, réception, perte. Réutilisation Input/Button, liaison acteur vérifié, tentative identique en mémoire si résultat incertain, aucune relance automatique.
- [ ] Confirmer nouvelle CI, tester reprise inter-session (non disponible), puis saisie intentions, allocation, libération, sorties et confirmation client. Pas de DEV-08.

### DEV-07 — Intentions et mouvements candidats
- [x] Formulaire intention depuis fournisseur actif et conditionnement publié ; coût estimé facultatif. Formulaire mouvement sur lot et commande confirmée compatible, réutilise journal et contrôle de rejeu existants.
- [ ] Confirmer CI précédente et CI combinée, puis liste historique des mouvements et interface offres/acceptation. Sélection limitée aux 100 premières références et 100 dernières commandes ; pas de FIFO/FEFO automatique. Pas de DEV-08.

### DEV-07 — Correctif de recette achats
- [x] CI socle/Ambaz vertes sur 7100718 et 92cce2a ; CI DB 48544744757 et 48545269862 en échec sur le scénario navigateur achat. L'intention noCost avait déjà été transformée en rejectBuy : unicité intention/achat attendue.
- [x] Utiliser l'intention fraîche créée dans le parcours navigateur, exposer recorded_purchase_id sur la liste interne et remplacer l'action par « Déjà enregistré » si achat existant ; assertion HTTP explicite.
- [ ] Confirmer nouvelle CI complète ; aucun GO production. PO délègue les décisions techniques et la poursuite des lots, sans autoriser dépenses, cloud ou déploiement implicites.

### DEV-07 — Historique des mouvements candidat
- [x] GET stock-history par lot (100 derniers mouvements, pertes historiques incluses) et consultation dans la page opérations ; contrôles rôles et parcours navigateur ajoutés.
- [ ] CI combinée à vérifier ; offres/acceptation UI et recette globale restent ouvertes.

### DEV-07 — Offres et confirmation UI candidates
- [x] Liste interne des demandes, état commercial dérivé, page offre partagée opérateur/client avec contrôle rôle ou appartenance, prix et frais explicites, date Dakar et acceptation volontaire. Liens depuis opérations et historique panier.
- [ ] CI complète (inclut navigateur opérateur et client), corrections éventuelles, recette DEV-07 globale. Offre unique non révisable, reprise en mémoire, aucun paiement, aucune notification. Pas de cloud.

### DEV-07 — Stabilisation de la recette
- [x] CI 48546397707 bloquée à Playwright install --with-deps (Ubuntu 26.04, paquets de polices indisponibles), avant les tests DEV-07 ; build, lint et audit réussis. Épingler Ubuntu 24.04 pour la recette Supabase/navigateur, sans supprimer de contrôles.
- [ ] Vérifier CI sur runner épinglé, et corriger tout échec réel. DEV-07 non clôturé.

### DEV-07 — Clôture technique
- [x] CI 48546981612, 48546981429, 48546981455 SUCCESS sur 01a7173 : intégration navigateur offres/acceptation, mouvements et historique, régressions et Advisors. GO technique pour DEV-08 en branche indépendante. Aucun GO production ; limites documentées.

### DEV-08A — Planification candidate
- [x] Zones, tournées brouillon avec créneaux explicites et affectations à commandes confirmées, unicité inter-tournées, RLS Ops AAL2, API locale flag désactivé par défaut. Tests d'accès et de concurrence ajoutés ; CI DEV-08 rejoue DEV-05/06/07.
- [ ] Valider migration générée en CI et la versionner ; ajouter UI, retrait/réaffectation historisés, départ et preuve de livraison. Aucune mutation de stock par planification.

### DEV-08A — Interface de planification candidate
- [x] Page /staff/logistics, création zone/créneau/tournée et affectation depuis choix de commandes confirmées non encore affectées ; lecture des listes et refus des rôles non Ops. Tests Chromium ajoutés. CI Ambaz déclenchée en DEV-08, runner 24.04.
- [ ] Valider CI, intégrer migration CLI, puis réaffectation et préparation/livraison. Limites de 100 références et brouillons immuables maintenues.

### DEV-08A — Validé
- [x] CI 48560556907, 48560556872, 48560556780 SUCCESS ; logs DEV08 LOGISTICS UI PASS et DEV08 PLANNING PASS, Advisors OK. Migration CLI supabase/migrations/20261210134946_delivery_planning.sql intégrée par réutilisation du blob df6cf99181383b24dda690d396d067d688984a93, export base64 comparé à l'identique.
- [ ] CI post-intégration ; DEV-08B préparation et transitions. Pas de cloud.

### DEV-08B — Projection de préparation candidate
- [x] Vue security_invoker par ligne confirmée et affectation, quantités réservées/sorties et reliquats, aucune mutation. GET interne et page de détail en lecture seule. Tests de confidentialité, exactitude et navigateur.
- [ ] CI et intégration du second fichier CLI ; retirer/réaffecter avec historique et concurrence, départ puis livraisons dans tranches distinctes. Aucune clôture implicite.

### DEV-08B — Synthèse de préparation candidate
- [x] Projection existante par ligne conservée ; synthèse par tournée avec compteurs de commandes, couverture des lignes et sortie complète, drill-down. Accès Opérations AAL2 et refus client/finance/admin/anonyme. Lecture indicative seulement, aucun départ autorisé.
- [ ] Recette intégrée ; migration préparation à intégrer depuis export CLI validé ; départ et réaffectation restent à concevoir avec transitions atomiques. Limite de 100 commandes/tournée pour synthèse, refus explicite plutôt que calcul tronqué.

### DEV-08B — Migration préparation intégrée
- [x] CI 48563316230, 48563316085, 48563316137 SUCCESS sur 365a795. Export CLI vérifié octet par octet et migration intégrée (20261210140403_delivery_preparation.sql). Recette synthèse et post-intégration à confirmer.

### DEV-08C — Changements d’affectation candidats
- [x] CI 48564397663, 48564397252, 48564397279 SUCCESS sur 0c6d06a ; préparation et synthèse validées.
- [x] Journal append-only de retrait/réaffectation/restauration sur tournées brouillon, révision attendue et unicité par ordre/séquence, projection d’affectation courante, API, UI et tests API. Stock inchangé.
- [ ] CI et intégration migration candidate ; recette navigateur des nouveaux formulaires et départ atomique à réaliser. Aucun départ ni livraison autorisés.

- [x] Recette navigateur DEV-08C étendue : retrait, restauration motivée, historique, mobile ; exécution à confirmer.

### DEV-08C — Correctif de typage
- [x] CI 48566766430 et 48566766270 FAIL au build TS2538 (resource potentiellement null après élargissement du payload). Définir discriminant WriteResource et request_key string, conserver null exclusivement possible pour champs métier, aucun cast de contournement.
- [ ] Rejouer CI, vérifier scénario navigateur et exporter migration uniquement après PASS.

### DEV-08C — Validé et migration intégrée
- [x] CI 48568290074, 48568290112, 48568290097 SUCCESS sur 4ba6748. DEV08 ASSIGNMENT UI PASS et DEV08 ASSIGNMENT CHANGES PASS ; export CLI vérifié octet pour octet, migration 20261210142912_delivery_assignment_changes.sql intégrée. Départ candidat indépendant à raccorder.

### DEV-08D — Départ candidat
- [x] DEV-08C migration intégrée ; moteur SQL invoker, verrou transactionnel logistique, manifeste exact attendu et généré, état partie, affectations gelées. API et formulaire de confirmation depuis synthèse ; recette concurrence départ/retrait, rejet manifeste périmé/vide, rejeu et rôles ajoutés.
- [ ] CI, navigateur départ et tests d'autres interleavings (insertion initiale, destination, isolation et multi-lignes) obligatoires avant intégration du candidat. Livraisons et suivi restent hors tranche.

- [x] Recette navigateur départ physique et disparition des actions de mutation ; commande confirmée non sortie refusée, insertion initiale et destination partie refusées. Exécution à confirmer ; interleavings directs et multi-lignes restent à compléter.

### DEV-08D — Migration départ intégrée
- [x] CI 48575122808, 48575122850, 48575122745 SUCCESS sur 1c6802e ; DEV08 DEPARTURE UI PASS et DEV08 DEPARTURE PASS. Export CLI vérifié octet pour octet, migration 20261210150219_delivery_departure.sql intégrée.
- [ ] Contrôles complémentaires de concurrence et isolation avant GO pilote ; recette post-intégration. Aucun cloud.

### DEV-08E — Journal livraison candidat
- [x] SQL append-only par ligne de manifeste : livraison partielle/cumulée, incident sans quantité, plafond sorti, verrou transactionnel partagé, clôture intégrale seulement. API interne et tests concurrence/rejeu/permissions ajoutés.
- [ ] CI et intégration migration, UI, suivi client et traitement des reliquats non livrés. Clôture avec écarts volontairement interdite tant que traitement/retour distinct non défini. Aucun mouvement stock ni notification.

### DEV-08E — Interface livraisons candidate
- [x] Synthèse par tournée et commandes (sans addition de conditionnements), livraison ou incident par ligne, journal, clôture explicite et états lecture seule. Parcours navigateur ajouté ; recette moteur et UI à confirmer.

### DEV-08E — Migration livraison intégrée
- [x] CI 48579066158, 48579065761, 48579066364 SUCCESS sur 8e3d50b ; DEV08 DELIVERY UI PASS et DEV08 DELIVERY PASS. Export CLI vérifié octet pour octet, migration 20261210152056_delivery_ledger.sql intégrée. Suivi client et recette post-intégration à réaliser.

### DEV-08F — Suivi client candidat
- [x] Projection minimale des quantités et dates par commande, RLS membre actif, écriture uniquement par triggers privés après validation des événements. Aucun accès manifeste, motifs, coordonnées, coûts ni autres commandes. GET confirmation et UI existante étendus, tests inter-client, révocation, partiel/complet et navigateur ajoutés.
- [ ] CI, revue sécurité des deux triggers SECURITY DEFINER privés et intégration migration candidate. Pas de suivi des tournées par les clients ni de notification automatique.

### DEV-08F — Correctif de compilation
- [x] CI Ambaz 48585819152/job 149291817756 FAIL TS18047 : offer.data nullable dans callback. Projection snapshot locale unknown et narrowing Array.isArray, contrôle de correspondance maintenu. Nouvelle recette requise.

### DEV-08F — Migration suivi client intégrée
- [x] CI 48586344483, 48586344574, 48586344665 SUCCESS sur 90a6848. DEV08 CUSTOMER TRACKING PASS (isolation, départ/partiel/complet, projection immuable, mobile). Export CLI vérifié octet pour octet, migration 20261210155626_customer_delivery_tracking.sql intégrée.
- [ ] CI post-intégration et revue sécurité finale des projections privilégiées ; tests supplémentaires de concurrence départ/affectations et traitement des reliquats avant pilote. Aucun GO production.

### DEV-09A — Finance SQL en recette isolée
- [x] Base DEV-08F 90a6848 validée et migration committée sur 5c1477e ; branche finance synchronisée sans fusion main. Déclenchement CI avec toutes régressions DEV03–08. Projection de confirmation et journal finance append-only, tests REST directs et plafonds concurrence.
- [ ] CI, Advisors, backfill peuplé, cas d'isolation et contrôles interleavings supplémentaires ; API/rejeu HTTP et UI à réaliser. Aucun GO pilote ni cloud.

### DEV-09A — Migration financière intégrée
- [x] CI 48589184539, 48589184894, 48589184735 SUCCESS sur 34790f0. DEV09 FINANCE SQL PASS ; migration CLI 20261210160950_finance_reconciliation.sql intégrée après comparaison octet par octet. DEV-08 post-intégration 48588884665, 48588884550, 48588884556 SUCCESS.
- [ ] Recette post-intégration, backfill peuplé et tests de concurrence complémentaires ; API et UI à développer. Aucun GO pilote ni déploiement.

### DEV-09A — API et interface de rapprochement
- [x] API locale staff finance AAL2, soldes en texte décimal exact, recherche par référence, journal 100 dernières écritures, saisie encaissement/correction et confirmation, rejeu par acteur, lien depuis espace personnel. Tests API et navigateur ajoutés.
- [ ] CI API/UI, correction navigateur, backfill peuplé et revue finale ; coûts et marges à traiter séparément. Aucun mouvement financier réel.

### DEV-09A — Correctif de compilation API/UI
- [x] CI 48593323730/job 149318992272 et 48593323800/job 149318990872 FAIL TS2737, littéraux BigInt incompatibles avec cible TypeScript existante. Remplacement par BigInt(chaîne), sans changement global ni approximation. Recette à rejouer.

### DEV-09A — Correctif recette navigateur
- [x] CI 48595864061 et 48595864297 SUCCESS ; CI DB 48595864169/job 149328191358 FAIL sur locator strict Playwright, bouton Rechercher partagé avec menu mobile. Libellé explicite Rechercher la commande, test adapté sans réduction des assertions. API et régressions DEV08 ont passé les étapes précédentes. Recette complète à rejouer.

### DEV-09B — Coûts et marges en recette
- [x] SQL candidat b5683c4 intégré uniquement au runner jetable, trois projections finance AAL2 et calcul conservateur des marges. Tests de coût 720/800, livraison partielle ambiguë, complète connue, rôle/AAL, immutabilité et révocation ajoutés.
- [ ] Exécution CI, backfill peuplé, vérification sécurité et API/UI d'indicateurs. Aucun déploiement.

### DEV-09B — Migration coûts intégrée
- [x] CI 48597269911, 48597270098, 48597270007 SUCCESS sur bd26ba9. DEV09 COST MARGIN PASS, DEV09 FINANCE API UI PASS et DEV09 FINANCE SQL PASS. Export CLI vérifié octet par octet, migration 20261210164825_finance_cost_margin.sql intégrée.
- [ ] Recette post-intégration, backfill peuplé et revue sécurité finale ; dashboard et projection financière client restent à réaliser. Aucun déploiement.

### DEV-09C — Tableau de bord candidat
- [x] RPC invoker finance AAL2, agrégats exacts sans troncature, cohorte actuelle séparée des flux de période, produits/conditionnements, graphiques légers et filtre date. API locale et UI intégrées sous flag désactivé par défaut, tests directs et navigateur ajoutés.
- [ ] Recette complète, export migration et revue sécurité. Suivi client financier et exports restent distincts.

### DEV-09C — Correctif lint
- [x] CI 48599400358/job 149341079956 et 48599397290/job 149341068049 : build réussi, 5 apostrophes JSX rejetées par react/no-unescaped-entities. Apostrophes typographiques corrigées, règle maintenue ; tests métier à rejouer.

### DEV-09C — Migration dashboard intégrée
- [x] CI 48614582582, 48614582520, 48614582535 SUCCESS sur 935f52e ; DEV09 DASHBOARD PASS. Migration 20261210181835_finance_dashboard.sql exportée par CLI, vérifiée octet par octet et intégrée.
- [ ] Recette post-intégration, suivi client et exports ; revue sécurité finale avant pilote.

### DEV-09D — Suivi financier client en recette
- [x] Candidat 3947f46 intégré au runner jetable après succès dashboard ; projection minimale et interface, tests inter-entreprises, rôles, corrections/rejeu et navigateur. Flag activé en CI uniquement.
- [ ] CI, export migration, backfill peuplé et revue finale des triggers. Aucun paiement ni déploiement.

### DEV-09E — Exports CSV candidats
- [x] Trois exports finance sous flag local : synthèse, flux et produits par période, même RPC que dashboard, rôle Finance AAL2 et acteur attendu, no-store, champs texte protégés contre les formules CSV. Montants décimaux exacts, détail produits refusé au-delà du plafond. Tests HTTP et téléchargement navigateur ajoutés.
- [ ] CI et revue finale, test explicite des chaînes adversariales et backfill peuplé avant pilote. Aucun export nominatif, comptable ou bancaire.

### DEV-09D/E — Recette intégrée réussie
- [x] CI 48620067915, 48620067572, 48620068119 SUCCESS sur 3651baf. DEV09 CUSTOMER PAYMENT PASS et contrôles HTTP/Playwright exports dans DEV09 DASHBOARD PASS. Migration 20261210184617_customer_payment_balance.sql exportée par CLI, comparée octet par octet et intégrée.
- [ ] CI post-intégration et revue finale sécurité, test de backfill peuplé et test dédié des cellules CSV adversariales restent requis avant pilote. GO préparation DEV-10 uniquement ; aucun GO production ni déploiement.

### DEV-10A — PWA installable candidate
- [x] Branche distincte basée sur finance validée fonctionnellement, migration client intégrée ; manifeste, icônes PNG provisoires MA, installation progressive, worker réseau uniquement, fallback neutre et tests navigateur. Aucun cache de données métier ni synchronisation automatique. Régressions DEV03–09 raccordées.
- [ ] CI et tests physiques Android/iPhone, HTTPS en recette réelle, validation icône finale et revue sécurité avant pilote. Aucun déploiement.

### DEV-10A — Correctif React et validation finance post-intégration
- [x] DEV09 post-intégration be78fef : CI 48622245654, 48622245702, 48622245632 SUCCESS. DEV10 283c580 : build passé, lint react-hooks/set-state-in-effect bloquant (48622599403 et 48622599320). État navigateur lu avec useSyncExternalStore, SSR neutre, écoute des événements ; aucun lint désactivé, aucune dépendance. Nouvelle CI requise.

### DEV-10B — Durcissement et mesures mobiles
- [x] 17189f3 : CI 48623349702/job 149427286949 DEV10 PWA PASS ; 48623349993/job 149427289163 régressions DEV09 PASS ; DEV01 48623349948 SUCCESS. Advisors observés : 11 WARN performance, aucune entrée SECURITY/ERROR dans le log lu.
- [x] Tests candidats no-store navigation, fallback privé, API/POST hors ligne, observation mobile réseau limité, CSV adversarial et contrôle SQL des projections. Gate Advisors sécurité erreur ajouté. CI à confirmer.
- [ ] Mesures réelles, résolution WARN selon impact, audit complet, sauvegarde/restauration et backfill peuplé, tests physiques et GO pilote distinct. Aucun déploiement.

### DEV-10C — Test de sauvegarde/restauration candidat
- [x] Script CI jetable : sauvegarde logique PostgreSQL format custom, restauration dans base distincte sur instance locale, empreintes des tables public/private, contrôles propriétaires/ACL/RLS/politiques/fonctions, nombre utilisateurs et invariants financiers ; aucun dump publié. Source intacte, cible supprimée. CI à confirmer.
- [ ] Compatibilité de restauration extensions Supabase, résultat effectif, scénario migration sur base peuplée (distinct de restauration), RPO/RTO et environnement réel. Aucun GO pilote.

### DEV-10C — Résultats et correctif restauration
- [x] e523647 : trois CI SUCCESS, DEV10 PROJECTION SECURITY PASS, tests CSV et PWA PASS. 6c4e83f : Ambaz SUCCESS, mesure catalogue de démonstration 390px sous réseau limité : 556008 octets, TTFB 5ms, DOM 587ms, load 2951ms, LCP observé 3376ms, somme de shifts 0.7683348 (pas CLS officiel). DEV01 format FAIL, DB restauration FAIL propriétaire auth supabase_admin.
- [x] Correctif candidat : format racine, restauration via rôle système préexistant vérifié sur socket du conteneur jetable (aucun grant, aucune modification des rôles/auth, pas de secret cloud) ; échec si non disponible. Trace des cinq shifts majeurs sans texte utilisateur. CI à rejouer.
- [ ] Restauration effective, optimisation ciblée des shifts, migration base peuplée, tests physiques et GO distinct.

### DEV-10D — Stabilité du rendu initial catalogue
- [x] CI Ambaz 48634596425/job 149467428976 : PWA PASS, 556033 octets, LCP observé 3396 ms, somme shifts 0.7683348. Deux shifts dominants (0.34547 header/nav/main/footer puis 0.42180 footer) pendant hydratation. DEV01 48634596339 SUCCESS ; DB 48634596329 en cours au contrôle.
- [x] Styles existants du header grocery et barre mobile déplacés dans globals.css (accent dynamique conservé via variable CSS), réserve de hauteur catalogue pendant Suspense. Aucun changement de contenu ni design intentionnel. Nouvelle mesure et régressions à confirmer.
- [ ] Réévaluer LCP, déplacements, restauration, migration peuplée et appareils physiques avant GO recette/pilote.

### DEV-10D — Mesure après optimisation et normalisation ACL
- [x] c9ad717 : CI Ambaz 48635444699/job 149470425502 SUCCESS, DEV10 PWA PASS. 390px réseau 1.6 Mbps, somme shifts 0.0004826179 contre 0.7683348 (-99.94 %), LCP observé 3368ms, 555886 octets. DEV01 48635444764 SUCCESS ; DB en cours au contrôle. Pas de CLS officiel ni mesure production.
- [x] 17390b2 restauration : pg_restore et empreintes métier passent ; comparaison ACL brute échoue (private.staff_roles NULL vs ACL propriétaire explicite). Correction candidate : expansion ACL PostgreSQL avec defaults natifs et tri grantor/grantee/privilege/grantable, ajout ACL colonnes et schémas, comparaison empreinte sécurité ; aucun grant ni suppression des contrôles. Autres différences éventuelles non exclues, CI requise.
- [ ] Restauration complète validée, test migration peuplée et appareils physiques ; LCP à améliorer. Aucun déploiement.

### DEV-10E — Lanceur de recette Windows candidat
- [x] Lanceur distinct, vérification stack local préexistant / ports loopback / migrations / port app ; flags processus uniquement ; aucune écriture .env, aucun reset, aucun déploiement. Guide et fixture synthétique à exécuter manuellement dans Studio local.
- [ ] Exécution Windows réelle, vérification fixture et lanceur, restauration finale et migration historique peuplée. CI 91e2ea5 non terminée au contrôle. Aucun GO pilote.

### DEV-10F — Rejeu de projections sur historique synthétique
- [x] 91e2ea5 : DEV01 et Ambaz verts, DB FAIL sur aclexplode tableau ACL vide. Correction candidate cardinality et diagnostic par objet, conservation propriétaire de base. Test de rejeu ajouté sur copie restaurée seulement : projections suivi, coûts, dashboard et solde client, comparaison empreintes/droits et équivalence DEV09A. Pas de destruction des écritures historiques ni changement du schéma source.
- [ ] CI restauration/rejeu, test Windows, appareils physiques, reste audit et arbitrages terrain. Aucun GO pilote/production.

### DEV-10G — Dossier candidat RC1
- [x] Inventaire 19 migrations et dossier RC1 préparés, guide de recette et critères GO/NO GO. Correction formatage candidate après échec DEV01 48637495946 ; pas de désactivation de la règle.
- [ ] CI exacte RC1, restauration/rejeu, test Windows/Android/iPhone, consolidation design, validation sécurité et arbitrages terrain. Aucune release/tag final ni déploiement.

### DEV-10G — Correctif formatage restant
- [x] a013180 DEV01 48637992983 FAIL format ; expression de création de base simplifiée. Aucun contrôle supprimé. CI à confirmer.
- [ ] Recette de restauration et rejeu encore en cours sur ac88ad1/a013180 lors du contrôle. Aucun GO RC1.
