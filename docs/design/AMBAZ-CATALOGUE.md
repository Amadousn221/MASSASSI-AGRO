# MASSASSI-AGRO — Inventaire visuel Ambaz (phase 1)

Date : 2026-12-10. Branche design : `design-home-v2`, base `dev-06-requests@5a8fa05b3740b030c1b1d5a47adae61e2429c98f`. Sélection graphique en attente du Product Owner. Aucun remplacement de `/home/grocery-shop`.

## Galerie locale
La galerie de travail se trouve uniquement dans une copie extraite de l'archive DEV-04, au chemin `src/app/design-gallery/page.tsx` de cette copie. Démarrage local de cette copie : `npm ci --offline`, puis `npm run dev -- --hostname 127.0.0.1 --port 3027`, puis ouvrir `http://127.0.0.1:3027/design-gallery`. Elle affiche les composants React Ambaz originaux avec leurs images du dépôt (plusieurs sont des placeholders gris). La galerie n'est pas versionnée dans cette branche, afin de ne créer aucune route publique. Les 19 variantes ont répondu HTTP 200 en local. La copie DEV-04 n'est pas une base de développement métier.

Les fichiers source des variantes listées ci-dessous ont été recoupés avec l'arbre Git de la base DEV-06. Les cinq heroes et la plupart des sections ont un blob identique à la copie locale. Le header Grocery et sa carte produit ont évolué : leur aperçu ancien ne fait pas autorité ; le code DEV-06 et le contrat de liaison font foi.

Tous les chemins du tableau sont relatifs à `ambaz-nextjs-v2-[Updated]/src/`. Les textes, prix et images des démos ne valent pas données commerciales.

| ID | Famille | Démo | Fichier source |
|---|---|---|---|
| HEADER-00 | Header actuellement connecté, hors galerie ancienne | Grocery Shop | `components/layout/Header/GroceryHeader.tsx` |
| HEADER-01 | Header | Megastore | `components/layout/Header/MegastoreHeader.tsx` |
| HEADER-02 | Header | Plant Garden | `components/layout/Header/PlantGardenHeader.tsx` |
| HERO-01 | Hero slider avec deux encarts latéraux | Grocery Shop | `features/grocery-shop/components/GroceryHero.tsx` |
| HERO-02 | Hero slider et grille de bannières | Megastore | `features/megastore/components/MegastoreHero.tsx` |
| HERO-03 | Hero photographique pleine largeur | Plant Garden | `features/plant-garden/components/PlantGardenHero.tsx` |
| HERO-04 | Hero photographique avec transitions | Coffee | `features/coffee/components/CoffeeHero.tsx` |
| HERO-05 | Hero éditorial avec image et navigation | Nutrition | `features/nutrition/components/NutritionHero.tsx` |
| CATEGORY-01 | Catégories en slider | Grocery Shop | `features/grocery-shop/components/GroceryCategories.tsx` |
| CATEGORY-02 | Catégories en slider | Plant Garden | `features/plant-garden/components/PlantGardenCategories.tsx` |
| CATEGORY-03 | Catégories en grille | Megastore | `features/megastore/components/MegastoreFeaturedCategories.tsx` |
| ABOUT-01 | Image et texte interactif | Plant Garden | `features/plant-garden/components/PlantGardenImageWithText.tsx` |
| ABOUT-02 | Image et texte | Skin Care | `features/skin-care/components/SkinCareImageWithText.tsx` |
| PRODUCT-01 | Produits, aperçu de démo seulement | Grocery Shop | `features/grocery-shop/components/GroceryPopularProducts.tsx` |
| PRODUCT-02 | Produits, aperçu de démo seulement | Plant Garden | `features/plant-garden/components/PlantGardenTrendingProducts.tsx` |
| BANNER-01 | Deux bannières | Grocery Shop | `features/grocery-shop/components/GroceryPromoBanners.tsx` |
| BANNER-02 | Bannière pleine largeur | Grocery Shop | `features/grocery-shop/components/GroceryFullBanner.tsx` |
| BANNER-03 | Deux bannières | Megastore | `features/megastore/components/MegastoreTwinBanners.tsx` |
| FEATURE-01 | Présentation des services | Grocery Shop | `features/grocery-shop/components/GroceryFeatures.tsx` |
| FAQ-01 | Questions fréquentes | Grocery Shop | `features/grocery-shop/components/GroceryShopFAQ.tsx` |

L'arbre Ambaz comporte 36 routes `/home/...`, avec d'autres composants pouvant être ajoutés au catalogue après la première sélection.

## Raccordement métier après choix visuel
Référence obligatoire : `docs/architecture/FRONTEND-BACKEND-HANDOFF.md` sur `dev-07-procurement`. La branche de design part du contrat stable DEV-06 ; DEV-07 est en cours et son SQL n'est pas une dépendance de l'accueil public.

- Le header final garde `GroceryHeaderActions`, `SearchDrawer`, les routes `/login`, `/cart` et le panier professionnel. Un aspect emprunté à un autre header ne doit pas remplacer ses actions métier.
- Les catégories pointent vers `/grocery/shop?category=...` avec des catégories publiées ; la recherche utilise le moteur `/api/grocery-search`.
- Une future section produits réutilise `useProducts`, `GroceryProductCard` et les contrats grocery. Le tarif du conditionnement publié vient de `catalogue.packagings`, en XOF entier ou `null` (« Tarif à confirmer »). L'aperçu de démo PRODUCT-01/02 n'est pas une implémentation connectée.
- Aucun stock, délai, zone, prix, promotion, avis ou chiffre commercial inventé. Pas de nouvelle API, store, migration, permission ou dépendance dans le chantier design.
- Une fonctionnalité métier manquante sera décrite dans `docs/design/BACKEND-REQUIREMENTS.md` avant coordination.

## Références sectorielles
Les sites Rungis Market, Salade 2 Fruits, Prim Drive et Karimex rendent visibles dès l'entrée l'accès catalogue, le compte pro, les familles de produits et les services de distribution. Pour MASSASSI-AGRO, retenir la clarté du parcours et les CTA utiles sans reprendre leurs promesses commerciales ni leurs chiffres.

## Étape suivante
Choix du header et du hero par le PO. Ensuite seulement, préparer `/home` V2 isolée depuis cette branche et tester aux largeurs 360, 390, 768 et 1280 px. Conserver `/home/grocery-shop` et le blocage des routes de démo.
