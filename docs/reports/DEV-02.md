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
