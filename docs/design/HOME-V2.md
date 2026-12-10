# Accueil V2 — sélection en cours

Date : 2026-12-10. Branche `design-home-v2`, base `5a8fa05b3740b030c1b1d5a47adae61e2429c98f`.

## Choix du PO
- HEADER-02 : structure visuelle de `PlantGardenHeader` (logo, navigation centrale, actions à droite, menu mobile).
- HERO-05 : `NutritionHero` (slider photographique et texte sur image).

## Assemblage candidat
Aperçu local : `/grocery/design-home-v2`. La route est autorisée par le proxy uniquement en développement sur `127.0.0.1`; en build production elle répond 404. `/home/grocery-shop` reste intacte et la racine continue à y mener.

Le mode `professional` des composants d'origine conserve leur composition et leurs animations. Le header réutilise la navigation Grocery, le menu mobile, le SearchDrawer, la route `/login`, le CartDrawer et le compteur de `professionalCartStore`. Le hero oriente vers `/grocery/shop`, `/grocery/about#offres` et `/grocery/about#fonctionnement`. Aucun prix ni stock n'est affiché.

Les images actuelles des slides sont les placeholders du template Grocery. Elles doivent être remplacées par des photographies agricoles autorisées et pertinentes après validation visuelle. Les textes évoquant le regroupement le présentent comme une préparation, pas un service acquis.

## Fichiers partagés touchés
- `src/components/layout/Header/Header.tsx` : dispatch de la route V2 uniquement.
- `src/components/layout/Header/PlantGardenHeader.tsx` et `PlantGardenHeaderActions.tsx` : option professional, mode démo conservé.
- `src/features/nutrition/components/NutritionHero.tsx` : option professional, mode démo conservé.
- `src/proxy.ts` : accès à l'aperçu en développement sur boucle locale uniquement.
- `src/app/grocery/design-home-v2/page.tsx` : page candidate, header + hero seulement.

## Recette
Compilation, lint, contrôle production 404, contrôles visuels 360/390/768/1280 et parcours recherche/panier/compte à exécuter sur la branche. Aucune validation d'ensemble ni mise en service tant que la recette n'est pas terminée. La sélection des catégories et des sections suivantes reste ouverte.

## Itération hero — image et navigation
- Première diapositive : `public/massassi/heroHomeM.jpg`, photographie fournie par le PO (commerçante et bananes). Affichage dans `NutritionHero` avec un voile de lisibilité sur grand écran ; usage public soumis à confirmation des droits de l'image.
- Texte : « Des produits frais de qualité » ; « Pour vos achats professionnels, nous recherchons le bon équilibre entre qualité et prix, avec une sélection adaptée à vos besoins. » La formulation exprime une démarche sans garantie chiffrée.
- Flèches latérales retirées uniquement pour la variante professionnelle ; points et gestes tactiles conservés. Les autres démonstrations Ambaz gardent leurs flèches.
- Sur petit mobile, l'action compte du header est masquée afin de dégager le logo ; l'accès compte reste disponible dans la navigation basse et mène à `/login` pour l'aperçu V2.
- Les visuels des diapositives 2 et 3 restent provisoires et attendent une sélection avec le PO.

## Sélection révisée par le PO — Nutrition
Le PO sélectionne directement le header et le hero de la page Nutrition Ambaz. La route d'aperçu utilise maintenant NutritionHeader professional et NutritionHero professional. Le header PlantGarden n'est plus utilisé pour cet aperçu. Composition, styles et actions Nutrition conservés ; menu professionnel issu du référentiel Grocery existant, annonce noire et devise FCFA, logo texte existant, recherche/compte/panier réel. Pas de favoris/comparateur non implémentés ni liens de démonstration. Photo agricole et textes existants, pas de nouvelle image ni modification du hero. Ancien accueil et page Nutrition d'origine inchangés. CI à confirmer.
