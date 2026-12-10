# DEV-09 — Recette du socle financier

Base intégrée : 5c1477e (DEV-08F migration versionnée ; CI post-intégration en cours). Candidat initial b9ce0f4 conservé dans l'historique. Branche finance uniquement ; main et développement design intacts.

Moteur : projection minimale des montants confirmés, role finance AAL2, trigger privé avec identité/membership vérifiés, RLS et grants explicites, journal encaissement/correction immuable, référence interne unique, solde plafonné, correction liée à l'original, verrou partagé finance distinct du verrou logistique. Tests directs REST en fixture locale : rôles, AAL1, projection à confirmation, paiement partiel, correction et plafond, concurrence solde final, rejeu brut rejeté par unicité, immutabilité, révocation et stock inchangé. Rejeu API à implémenter ; pas de confirmation de fonds réelle.

CI inclut toutes migrations DEV03–08 et tous tests de régression avec flag logistique. Migration candidate créée par CLI et exportée après Advisors, pas d'application hors runner jetable. Backfill sur base peuplée et tests d'isolation/multi-lignes non encore réalisés. Montants agrégés à exposer en texte décimal avant UI/API afin d'éviter les pertes de précision JavaScript. Pas de CA comptable ni marge nette sans règles et coûts validés. Aucun déploiement.

## Validation du moteur DEV-09A
CI 48589184539/job 149303999576, 48589184894, 48589184735 SUCCESS. DEV09 FINANCE SQL PASS : projection, rôles/AAL, partiel/complet, correction, plafond concurrent, immutabilité, stock inchangé. Export CLI comparé octet par octet ; migration 20261210160950_finance_reconciliation.sql intégrée. DEV-08 post-intégration 48588884665, 48588884550, 48588884556 SUCCESS. Backfill peuplé et autres cas de concurrence restent à couvrir. Aucun déploiement.

## API et interface DEV-09A candidates
GET balances et events, POST payment-event sous flag local et finance AAL2, Origin et acteur vérifiés ; colonnes monétaires castées en texte via PostgREST (https://docs.postgrest.org/en/stable/references/api/tables_views.html), montant positif entier transmis en chaîne, comparaison BigInt côté UI et plafond SQL. Recherche exacte au-delà des 100 dernières commandes ; journal limité à 100, pas de total sur listes tronquées. Encaissement/correction motivée avec confirmation et retry même clé en mémoire. Corrections ne sont pas des remboursements. Page /staff/finance et lien rôle finance. Tests API accès, origine, rejeu et format, navigateur mobile encaissement ; correction UI et backfill peuplé restent à tester. CI à confirmer ; aucun cloud ni paiement réel.

## Correctif compilation finance
CI Ambaz 48593323730 et DB 48593323800 échouent avant tests métier sur TS2737. Remplacement des deux littéraux BigInt par constructeur avec chaîne décimale exacte ; plafond inchangé et configuration TypeScript préservée. CI nouvelle requise.

## Correctif navigateur finance
Build Ambaz 48595864061 SUCCESS, DB 48595864169/job 149328191358 arrêté à la recherche mobile (deux boutons de même nom), après contrôles API finance et régressions DEV08. Libellé spécifique Rechercher la commande, même parcours et assertions. Nouvelle recette requise.

## DEV-09B en recette
Candidat b5683c4 intégré dans workflow isolé après correctif navigateur finance 782b172. SQL créé via CLI au runtime, projections lignes/sorties/livraisons en lecture finance AAL2 seule, coût réel des achats figés, marge marchandise indicative NULL quand livraison partielle de lots à coûts différents, agrégations séparées. Tests REST de référence 720 FCFA, partiel/complet, second achat 800 FCFA et lot mixte, accès et révocation. CI non confirmée ; backfill peuplé et revue sécurité à compléter. Aucun déploiement ni marge nette fictive.

## Validation DEV-09B
CI 48597270007/job 149333277990, 48597269911, 48597270098 SUCCESS. Coûts réels, partiel/complet, ambiguïté lots mixtes, isolation et immutabilité PASS ; API/UI finance PASS. Export CLI comparé octet par octet puis migration 20261210164825_finance_cost_margin.sql intégrée. Recette post-intégration, backfill peuplé et revue sécurité finale restent requis avant pilote. Aucun déploiement.

## DEV-09C dashboard candidat
RPC stable SECURITY INVOKER public.finance_dashboard(date,date) avec EXECUTE authentifié et contrôle finance AAL2, RLS source, aucun privilège élevé, bornes date Dakar inclusives 366 jours. Cohorte de commandes confirmées pendant la période (soldes et marge actuels), flux d'écritures période sur toutes commandes, séries jour <=31 jours sinon mois, groupes produit/conditionnement (au-delà de 200, détail non affiché, agrégats complets). Montants exacts en texte, marge NULL si coût inconnu, refus incohérence des lignes avec montant confirmé. UI Ambaz existante, diagramme circulaire CSS et barres sans nouvelle dépendance, table accessible des valeurs, données réelles uniquement. Tests flux/cohorte, dates, période vide, rôle direct RPC/API et mobile. Changelog Supabase non récupéré ; RPC invoker standard et protocole existant. CI non confirmée ; aucun déploiement.

## Correctif lint dashboard
Build passé, lint bloqué par cinq apostrophes JSX dans FinanceDashboard (CI 48599400358 et 48599397290). Correction typographique sans désactiver la règle, nouvelle recette requise.

## Validation DEV-09C
CI 48614582582/job 149395811872, 48614582520, 48614582535 SUCCESS. DEV09 DASHBOARD PASS : cohorte/flux exacts, bornes période, produits, données vides, isolation et mobile. Export CLI comparé octet par octet ; migration 20261210181835_finance_dashboard.sql intégrée. Aucun déploiement. Recette post-intégration et revue finale requises.

## DEV-09D en recette
Candidat 3947f46 intégré après succès DEV09 DASHBOARD PASS. Migration générée par CLI sur runner jetable, flag customer payment activé en CI uniquement. Projection SELECT du membre actif, montants exacts et net/solde, aucune référence interne ni coût. Tests directs, HTTP et navigateur des états 0/partiel/complet, correction/rejeu, accès inter-entreprises et révocation. CI à confirmer ; backfill peuplé et revue sécurité finale non clos. Aucun paiement ni déploiement.

## DEV-09E — Exports candidats
Trois rapports CSV UTF-8 BOM, séparateur point-virgule, mêmes agrégats RPC et période inclusive Dakar ; recalcul à la demande (pas le même snapshot si nouvelles écritures). Accès finance AAL2, flag distinct, vérification acteur, no-store et téléchargement explicite. Texte non fiable neutralisé contre formule tableur, valeurs décimales exactes, NULL vide et état inconnu ; recommander import texte pour grandes valeurs. Détail produit >200 refusé, aucun export nominatif ou journal brut. Tests HTTP rôle/acteur/format et navigateur ajoutés. CI à confirmer, revue sécurité et backfill peuplé non clos. Aucun déploiement.

## Validation DEV-09D/E
CI 48620067572/job 149415586216, 48620067915, 48620068119 SUCCESS. DEV09 CUSTOMER PAYMENT PASS ; contrôles HTTP exports et téléchargement navigateur exécutés dans DEV09 DASHBOARD PASS. Export CLI customer payment comparé octet par octet ; migration 20261210184617_customer_payment_balance.sql intégrée. Recette post-intégration, backfill peuplé et revue sécurité finale, test dédié CSV adversarial à compléter. GO préparation PWA uniquement, aucun GO pilote/production ni déploiement.
