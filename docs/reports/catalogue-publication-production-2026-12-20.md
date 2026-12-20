# Publication du catalogue en production — 20/12/2026

**Résultat** : 56 fiches publiées dans WordPress ; 22 laissées en brouillon. `https://massassi-agro.vercel.app/catalogue` lit WordPress (déploiement `dpl_FGnmfR9PoDWcmTZJEPgYCbanioid`, commit `b5aef93`). 44 fiches listées dans `/catalogue` + 12 déjà vendues avec prix dans la boutique historique (`/shop`), non répétées pour éviter les doublons.

## Audit des 78 fiches
- 78 codes uniques, 0 doublon de nom, 20 catégories, aucune fiche sans catégorie.
- Prix, conditionnements, minimums : **aucun renseigné** (rien d'inventé) → tout le catalogue est « Prix sur demande » + « Demander un devis ».
- Images : aucune fiche n'a de vignette (1 média en médiathèque). Pas d'image générée ni importée.
- 22 fiches en brouillon car `à vérifier` (nom local ou variété à confirmer, ou famille hors taxonomie) : MA-C-012, 017, 018, 029, 031, 036, 038, 053, 054, 055, 057, 060, 061, 062, 067, 068, 073, 074, 075, 076, 077 (nom avec entité HTML), 078.
- Publiées : les 56 autres. Données commerciales (champs `_massassi_*`, prix) inchangées : empreintes avant/après identiques ; options Brevo identiques.

## Branchement Next.js
- Variables **Production** ajoutées sur Vercel : `CATALOGUE_SOURCE=wordpress`, `WP_INTEGRATION_ENABLED=1`, `WP_PRODUCTION_GO=1`, URL/utilisateur/délais, et un mot de passe d'application dédié `catalogue-prod` (secret, jamais affiché). `STORE_DRIVER` non défini : commandes et devis inchangés.
- `/catalogue` : fiches déjà présentes dans `products.json` (carte `catalogue-legacy-map.json`) masquées ; lien « Catalogue complet (devis) » dans Nos produits.
- Commande directe impossible pour un produit sans prix validé : le site ne propose aucun bouton d'achat sur ces fiches ; le panier serveur ne chiffre que les variantes de `products.json` (variante inconnue = blocage, tests) ; plugin WordPress `CatalogueGuard` côté serveur.

## Contrôles
`npm run test:rules` 81/81 · `tsc --noEmit` 0 erreur · `next build --webpack` exit 0 · API WordPress : 56 éléments, 0 prix, 0 palier, aucune fuite de champ privé ; sans authentification 401 ; fiche brouillon 404.
Site public : `/`, `/shop`, `/cart`, `/api/catalogue`, `/catalogue`, `/catalogue/MA-C-041`, `/catalogue/MA-C-003`, `/commande?produit=…` → 200 ; `/catalogue/MA-C-073` (brouillon) → contenu introuvable. Pas de débordement horizontal (PC 1440, mobile 390).

## Retour arrière
- Sites : promouvoir `dpl_Eyc39k9oi4W1mLBuDGhJioR18dKN` (production précédente) ; ou supprimer `CATALOGUE_SOURCE` des variables Production et redéployer (le catalogue redevient 404).
- WordPress : remettre les fiches en brouillon (liste dans `…/backups-massassi/avant-publication-catalogue/ids-publies.txt`) ; sauvegarde complète `db.sql` dans le même dossier.
- Accès : supprimer uniquement le mot de passe d'application `catalogue-prod` (ne pas toucher à `vercel-preview-w4`).

## Points ouverts
- Une URL de fiche inexistante ou brouillon répond HTTP 200 avec une page « introuvable » (effet du `loading.tsx` global), `noindex`.
- `/catalogue` reste `noindex` : l'indexation est une décision SEO distincte.
- WordPress est servi par le domaine temporaire Hostinger.
- Les 22 brouillons attendent la confirmation des noms/familles ; les prix et conditionnements restent à saisir par le responsable.
