# MASSASSI-AGRO — Design system V1
Statut : proposition visuelle, validation PO en attente.

## Direction
Minimaliste, blanc dominant, vert profond #20563A, encre #1D2821, gris texte #58665E, surfaces #F4F6F1, séparateurs #E1E6DF. Typographie système Arial/Helvetica ; aucun téléchargement de police. Orange réservé au focus (#A26C27). Pas de gradients, ombres décoratives, promotions fictives ou surenchère de cartes. Logo typographique provisoire. Illustrations vectorielles originales, non photographiques ; remplacer par photos autorisées après validation du catalogue.

## Composants
Boutons primaires/secondaires, liens, titres de page, état vide, navigation avec indication de page, recherche et catégories, fiche produit, quantité bornée, récapitulatif, tableau de bord sans chiffres fictifs. Cibles tactiles 44px sur actions principales, focus visible, texte et labels en français, navigation clavier native.

## Références
Ambaz Grocery Shop : principes de recherche, catégories, fiche produit, panier, navigation. Inspection du code de GroceryHero, GroceryCategories, GroceryProductCard ; Swiper/stores et widgets B2C non repris. Aucun import du code, des images, des polices ou des assets du template. Le PO a demandé de reporter la revue de licence. Le code Ambaz existant reste intact. Avant toute copie future, contrôler les droits de réutilisation et de distribution.
Sources métier : 07-MVP-ET-BACKLOG.md, 09-TEMPLATE-AMBAZ.md, 04-CATALOGUE-ET-TARIFS.md, 05-GROUPAGE-ET-LOGISTIQUE.md.

## Maquettes navigables
/ accueil ; /catalogue recherche et catégories ; /catalogue/DEMO-01 fiche ; /panier sélection en mémoire ; /commandes état vide ; /compte état non connecté ; /admin aperçu sans données réelles. Le lien admin est uniquement une maquette publique : sécuriser ou retirer la route avant production. Aucun appel backend, prix, disponibilité, collecte de coordonnées ou envoi de commande. Données fictives, conditionnements illustratifs, aucun lien avec les données fournisseurs. La direction graphique et le comportement commercial restent à valider.

## Validation
Vérifier les routes et contrôles de qualité CI ; recette visuelle 360/390/768/1280px, clavier, contraste et réseau à réaliser. Aucun statut de recette visuelle ne doit être inventé. Ne pas avancer à DEV-03 avant validation.
