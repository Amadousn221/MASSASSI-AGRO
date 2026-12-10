# DEV-02 — Adaptation directe Ambaz
2026-12-09 | Statut : EN COURS | Branche dev-02-ambaz

Décision PO : conserver le template existant, adapter ses composants et obtenir une interface minimaliste sans recréer de composants disponibles. Le prototype dev-02-minimal est archivé (CI réussie sur son propre périmètre, non applicable à Ambaz) ; ne pas fusionner cette branche.

## Première intervention
Modifications en place de cinq fichiers Ambaz : page existante home/grocery-shop (hero, catégories, réassurance uniquement ; autres sections conservées dans leurs fichiers), GroceryHero (textes français et liens vers le vrai catalogue Grocery), GroceryCategories (trois familles indicatives et liens filtrés par catégorie existante, retrait de comptes fictifs, boucle désactivée), GroceryFeatures (contenus sans garanties commerciales), navigation-grocery.json (quatre liens directs, retrait méga-menu de démos). Aucun nouveau composant visuel, aucune dépendance modifiée, aucun changement du socle racine. Images du template inchangées et provisoires. Le header/footer, le catalogue et les autres routes contiennent encore des éléments B2C et de démonstration ; ne pas utiliser cette version pour des opérations réelles.

## Mapping des composants à réutiliser
| Besoin | Existant Ambaz |
|---|---|
| Header | GroceryHeader, GroceryHeaderActions, GroceryDesktopNav, GroceryAnnouncementBar, Logo, SearchBar |
| Mobile | MobileNav, MobileBottomNav |
| Accueil | GroceryHero, GroceryCategories, GroceryFeaturedProducts, GroceryFeatures |
| Catalogue | ShopPageContent, MobileFilterDrawer, GroceryProductCard, ProductGrid |
| Détail produit | Route grocery/product/[slug], composant de détail existant à inventorier |
| Panier | CartDrawer, CartPageContent, QuantitySelector, cartStore |
| Compte | LoginPageContent, RegisterPageContent, ResetPasswordPageContent |
| UI | Button, Input, Select, Badge, Tabs, Modal, Drawer, Skeleton, Breadcrumb |
| Admin | Examiner les composants UI existants ; aucun dashboard inventé sans accord |

## Contrôles et limites
Inspection des sources et du diff GitHub. Build, lint et navigateur du template non exécutés à ce stade. La CI du socle racine ne vérifie pas Ambaz ; 44 erreurs lint héritées identifiées auparavant. Prévoir un contrôle séparé du vrai template et sa compatibilité avec le socle. Licence différée selon PO ; aucun déploiement. Dépôt public, aucune nouvelle donnée confidentielle. DEV-03 non commencé. Rollback : revenir au commit de branche précédent ou conserver main intact.

## Adaptation navigation — 2026-12-09
Modifications en place : redirection accueil vers Grocery Shop, métadonnées françaises/noindex, logo textuel provisoire dans Logo existant, annonce professionnelle sans réseaux fictifs, navigation et catégories synchronisées, retrait comparaison/favoris dans header Grocery, libellés mobiles et recherche français, paramètre q transmis au hook catalogue, tarifs masqués dans résultats de recherche Grocery, footer sans newsletter, liens sociaux ou moyens de paiement fictifs. Routes communes panier/compte reconnues comme Grocery. Champs de connexion et bouton de validation de commande désactivés dans les composants existants ; autres formulaires et données du template restent à auditer. Aucun nouveau composant UI ; pas de changement des dépendances. Cartes, prix, filtres, panier et inscription restent à adapter ; ne pas déployer. CI dédiée à Ambaz (npm ci avec package-lock existant, build, lint et audit indépendants) ; résultats finaux non encore disponibles. Licence différée, Windows non vérifié.

## Catalogue / sécurité — 2026-12-09
CI Ambaz 48368353042 (commit 8f844ad) : npm ci PASS, compilation 17 s PASS, TypeScript PASS ; lint FAIL (configuration héritée FlatCompat), audit FAIL : 20 vulnérabilités dont 2 critiques et 8 hautes, notamment Next.js. CI racine SUCCESS (48368352949), distincte. Configuration ESLint du template adaptée aux exports flat de Next 16, règles non désactivées. Les nouvelles adaptations réutilisent GroceryProductCard, ProductDetailContent, FilterSidebar, MobileFilterDrawer, CartPageContent, CartDrawer ; aucun nouveau composant. Références template limitées à trois familles indicatives, prix/conditionnements à confirmer, pas de commande réelle, suppression des données structurées d'offre fictive sur fiches Grocery. Panier professionnel volontairement non transactionnel jusqu'aux règles métier. Les données internes et d'autres routes de démo restent présentes ; pas de déploiement. Mise à jour de dépendances, contrôle du lint hérité, recette visuelle et tests du dernier commit encore nécessaires. La licence reste reportée. Verdict EN COURS / NO GO mise en service.

## Recette et garde-fous — suite
Build Ambaz PASS sur 78f8218 (48369827658, étape build). Les formulaires existants d’inscription/récupération sont traduits et désactivés ; checkout redirige vers panier jusqu’au moteur de commande. Pagination API bornée. Nouveau script de smoke exécuté après build dans CI Ambaz : accueil/redirection, 7 routes, recherche, catégories, pagination et garde checkout. Aucun résultat inventé ; en attente du dernier run. Aucun composant graphique ajouté. Dépendances vulnérables à traiter séparément. Aucun déploiement.

## Mise à niveau candidate et fiabilité UI
CI sécurité 48370476817 : génération lock, npm ci, build, smoke HTTP/API et audit PASS ; npm rapporte 0 vulnérabilité connue après mise à niveau. ESLint FAIL (44 erreurs, 31 avertissements) sur le template complet ; les erreurs ne sont pas toutes hors parcours professionnel. Le manifeste et lock sont générés dans le runner mais l'artefact initial est absent (globbing du chemin contenant des crochets). Export corrigé dans la branche sécurité, intégration non encore réalisée. CI originale 48370406832 : build PASS, smoke FAIL (redirection racine non observée sous la version originale), audit et lint FAIL. Corrections en place : ordre inconditionnel de useContext en pagination, état de chargement relié à React Query plutôt qu'à un délai artificiel, choix de colonnes via URL plutôt que localStorage, abonnement media query avec useSyncExternalStore, mise à jour des refs du drawer dans un effet, accordéons existants sans lecture de refs pendant le rendu (animation de hauteur supprimée au profit de visibilité fiable). Aucun nouveau composant UI. Contrôles des corrections à relancer ; dette ESLint restante non masquée. Aucun déploiement.

## Intégration sécurité et recette navigateur — 2026-12-10
CI candidate 48371596285 : npm ci, build, smoke et audit PASS (0 vulnérabilité connue), lint FAIL (44 erreurs / 31 avertissements). Manifest et lock exportés depuis le job 148545005138, puis intégrés par blobs Git vérifiés en commit c4d919d. Versions Next 16.5.1 / React 19.3.1 / ESLint Config Next 16.5.1. Aucun npm audit fix --force. CI combinée en attente. Recette Chromium indépendante (Playwright isolé) ajoutée : 28 contrôles de largeurs, 4 parcours de recherche/fiche/compte et captures. Les scripts et rapports ne sont pas de nouveaux composants UI. Dette lint, validation visuelle et licence restent en réserve ; aucun déploiement ni migration distante.

CI intégrée 48500456912 (c4d919d) : npm ci, build, smoke HTTP/API et audit PASS ; 0 vulnérabilité connue signalée. ESLint 37 erreurs / 31 avertissements contre 44 / 31 avant les correctifs précédents. Nouvelle série de corrections des composants existants : galerie (verrouillage scroll dans effet et restauration), état de sélection produit lié au slug/ID, panier (abonnement au store, panneau inerte fermé), slider de prix (état et refs hors lecture/écriture pendant rendu, nettoyage timer). À revalider. Le slider reste masqué pour le catalogue professionnel. Aucun changement de règles ESLint, aucun composant ajouté.
