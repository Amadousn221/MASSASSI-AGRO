# Gestion centralisée et administrable des prix, minimums, conditionnements et tarifs dégressifs

Version 1.0 · 19/12/2026 · Statut : **PROPOSITION**, pour validation du PO. Conception uniquement : rien n'est développé ni installé.

**Principe.** Une seule source de vérité, dans WordPress, modifiable par le responsable sans développeur. **Aucune valeur commerciale n'est écrite dans le code** (ni Next.js, ni le plugin). Un champ vide signifie « règle non appliquée » ; l'interface le dit honnêtement (« minimum communiqué à la confirmation »). Cela prolonge le comportement actuel de `src/lib/massassi/order-rules.ts`, dont toutes les valeurs sont vides.

Aucune règle non validée n'est saisie par ce document : les tableaux ci-dessous décrivent des **champs**, pas des valeurs.

## 1. Ce qui est administrable, et où

| Donnée | Où dans WordPress | Qui peut la modifier | Valeur initiale |
|---|---|---|---|
| Prix de vente par conditionnement | Variation du produit (natif) | Responsable commercial | Import après validation de l'origine des prix (CSV + 500 F à lever) |
| Conditionnement (libellé, unité normalisée, poids ou volume) | Attribut + champ de variation | Responsable commercial | Repris de `products.json` |
| Validité du prix (du / au) | Champ de variation (plugin) | Responsable commercial | Vide = pas de limite |
| Minimum par conditionnement | Champ de variation (plugin) | Responsable commercial | **Vide** |
| Minimum par produit, par groupe compatible, global | Écran « Règles » (plugin) | Direction | **Vide** |
| Groupes de volume compatibles et unités de cumul | Écran « Groupes » (plugin) | Direction | **Vide** |
| Paliers dégressifs (quantité à partir de, prix unitaire) | Écran « Paliers » (plugin), par variation, groupe, segment | Direction | **Vide** |
| Segments clients (HORECA, grossiste…) et leurs grilles | Écran « Segments » (plugin) | Direction | **Vide** |
| Coûts d'achat datés, marges cibles, plancher, réserve de négociation | Table dédiée, capacité restreinte | Direction uniquement | Vide (V5 : 1 000 / 250 / 750 F sont VALIDÉS comme politique ; leur application chiffrée par produit reste à configurer) |
| Exceptions stratégiques (motif, périmètre, durée) | Écran « Dérogations » avec approbation | Direction | Aucune |

## 2. Modèle de données proposé (concepts, pas des migrations)

- **Version de règles** (`rule_set`) : numéro, état (`brouillon`, `publiée`, `archivée`), date de publication, auteur, motif. **Une seule version publiée à la fois.** Modifier = copier en brouillon, simuler, publier.
- **Règle de minimum** : portée (variation, produit, groupe, global, segment), valeur entière ou montant en FCFA, rattachée à une version.
- **Palier** : portée, `quantité_à_partir_de`, `prix_unitaire_fcfa` (entier), segment éventuel, rattaché à une version.
- **Journal d'audit** : auteur, date UTC, ancienne et nouvelle valeur, motif, version. Écrit à chaque changement, y compris brouillon.
- **Instantané sur la commande** : la ligne de commande conserve `rule_set_version`, prix unitaire appliqué et libellé. Une publication ultérieure ne réécrit jamais l'historique (CLAUDE.md §5).

Montants en FCFA entiers ; quantités en entiers dans l'unité du conditionnement ; règles d'arrondi explicites dans les réglages.

## 3. Garde-fous à la publication (bloquants)

Une version ne peut être publiée que si ces contrôles passent, tous exécutés côté serveur :
1. **Paliers cohérents** : à conditions identiques, le prix unitaire est non croissant avec la quantité **et** le total est non décroissant (aucun cas où 100 unités coûtent moins cher que 99). Contrôle de chaque transition de palier, comme l'exige le V5 §03.
2. **Pas de cumul incontrôlé** de remises : une remise n'est comptée qu'une fois.
3. **Marge** : si les coûts sont renseignés, aucun prix effectif ne passe sous le plancher sans dérogation active ; si le coût est inconnu, la publication ne bloque pas mais **aucun devis automatique** ne peut s'appuyer sur ce produit.
4. **Valeurs valides** : entiers positifs, pas de minimum supérieur à une quantité maximale, pas de palier en double.
5. **Simulation obligatoire** avant publication (voir §5).

Les cas de test d'acceptation du V5 (§06) deviennent les tests de non-régression de ces contrôles : 100 unités à 1 000 F ; 100 unités à 750 F bloquées si un seuil de 100 000 F s'applique ; 134 unités à 750 F éligibles ; exception « camion » limitée à son périmètre ; panier mixte ; coût absent ; remises cumulées ; limites de palier.

## 4. Écrans d'administration (plugin)

1. **Tableau des règles** : une ligne par conditionnement, colonnes prix, validité, minimum, nombre de paliers, état (« appliqué » / « non défini »). Les cellules vides sont visibles comme telles (pas de zéro implicite).
2. **Éditeur de paliers** par conditionnement ou groupe.
3. **Brouillon / simulateur / publication** : le simulateur calcule un panier fictif avec la version brouillon et l'ancienne, affiche différences et motifs publics ; jamais la marge sur un compte sans capacité.
4. **Historique** : versions, auteurs, comparaison entre deux versions, **retour** à une version précédente (republication d'une copie).
5. **Import / export CSV** avec contrôle à blanc (aperçu des changements avant application).
6. **Dérogations** : demande, motif, périmètre, durée, approbation direction, expiration automatique.

Droits (capacités WordPress, deny-by-default) : lecture des règles, édition en brouillon, publication, lecture des coûts et marges, approbation de dérogation. Un compte sans capacité ne voit ni coût ni marge, ni dans l'écran ni dans l'API.

## 5. Contrat de lecture par Next.js

- **`GET massassi/v1/rules`** (lecture publique filtrée) : version, date de publication, minimums et paliers **sans** coût, marge ni dérogation. Sert à l'affichage (« à partir de X unités : Y FCFA ») et au cache.
- **`POST massassi/v1/cart/price`** (appelé par `/api/panier` côté serveur uniquement) : entrée = lignes `{variantId, qty}` ; sortie = lignes chiffrées, total, **motifs publics non sensibles**, version de règles utilisée. C'est la **seule autorité** (décision D-ARCH-1 à confirmer).
- **Création de commande ou de devis** : revalide avec la même fonction, enregistre l'instantané, de façon **idempotente**.
- La forme actuelle `OrderRules` / `PricedCart` de `cart-pricing.ts` sert de **référence de contrat** pour ne pas casser l'interface existante (panier, checkout).

Conséquence à traiter : `CartPageContent.tsx` (l. 133) et `CheckoutPageContent.tsx` (l. 60) évaluent aujourd'hui les règles dans le navigateur. Avec une source unique, ce repli est supprimé ou réduit à un état d'attente ; sinon deux implémentations (PHP et TypeScript) pourraient diverger.

## 6. Résilience

Si WordPress ne répond pas : pas de prix inventé ; message clair, bouton « envoyer ma demande par e-mail » (déjà présent dans le formulaire de devis), journal technique sans donnée personnelle. Le catalogue public se sert d'un cache serveur avec repli sur le dernier catalogue valide. Les décisions de chiffrage ne sont **jamais** prises sur un cache périmé.

## 7. Tests exigés avant toute mise en service

- Unitaires des contrôles de publication (§3) et des paliers aux bornes.
- Non-fuite des coûts : aucune réponse publique, aucun HTML, aucune donnée hydratée, aucun journal ne contient coût ou marge.
- Requête falsifiée (prix ou quantité modifiés côté client) : refusée.
- Concurrence : deux publications simultanées, deux commandes avec la même clé.
- Changement de règles pendant un panier ouvert : le client est reconfirmé du nouveau total (comportement `409 price_changed` déjà en place).
- Restauration d'une version précédente.

## 8. Ce qui reste à décider (aucune valeur inventée)

Base brute ou contributive des seuils ; coûts datés ; minimums par produit ; paliers ; seuils fruits et autres ; règles des paniers mixtes ; segments et leurs grilles ; arrondis et taxes ; durée de validité des devis ; qui approuve les dérogations et pour quelle durée.
