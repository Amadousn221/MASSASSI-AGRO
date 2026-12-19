# Audit des ADR WooCommerce et du Référentiel V5.1 — natif ou extension métier

Version 1.0 · 19/12/2026 · Statut : **PROPOSITION**, pour validation du PO. Audit documentaire : aucune installation WordPress n'a été faite.

**Limite de l'audit.** Aucun WordPress ni WooCommerce n'est installé ; je n'ai pas pu tester le comportement réel. La colonne « Source » indique d'où vient chaque affirmation. Toute ligne marquée **VÉRIFIER** doit être confirmée sur la version installée avant de s'y fier (aucun numéro de version n'est supposé ici).

Légende :
- **NATIF** : fourni par WordPress ou WooCommerce, à configurer seulement.
- **CODE LÉGER** : possible nativement via crochets/API (hooks), quelques dizaines de lignes dans le plugin `massassi-b2b`, sans logique métier propre.
- **PLUGIN MÉTIER** : logique à développer dans `massassi-b2b` (données, règles, écrans, tests).
- **EXTENSION TIERCE** : existe sur le marché (souvent payante) ; non retenue par ADR-002, listée pour mémoire.
- **HORS PÉRIMÈTRE** : non requis par le lot actuel.

## 1. Fonctionnalités : où chaque besoin est couvert

| # | Besoin (source) | Natif WP/Woo | Plugin métier | Commentaire et risque |
|---|---|---|---|---|
| 1 | Produits, catégories, images, descriptions (V5 §05) | NATIF | — | Import des 19 produits depuis `products.json` à prévoir (CSV d'import natif ou script). |
| 2 | Conditionnement (sac 25 kg, carton 11 kg…) avec son prix et son SKU | NATIF : produit variable, une variation par conditionnement, prix et SKU propres | — | Le modèle actuel (variantes `agro-oignons-v1`…) correspond. Le **libellé** du conditionnement est un attribut ; l'unité normalisée (kg, nombre) pour le cumul V5 est à ajouter : **CODE LÉGER** (champ de variation). |
| 3 | Prix de vente par conditionnement | NATIF (prix régulier) | — | Montants entiers en FCFA : devise XOF à configurer, zéro décimale ; **VÉRIFIER** l'arrondi à l'affichage et dans l'API. |
| 4 | Validité du prix, « prix de la semaine » (V5 §03, spec §06) | PARTIEL : le prix promotionnel peut être planifié par dates, mais ce mécanisme est prévu pour des promotions, pas pour une validité de tarif | PLUGIN MÉTIER : champs `valide_du` / `valide_au` et état « prix expiré = non commandable » | Ne pas détourner le prix promo : il fausserait les rapports et la page Promotions. |
| 5 | Disponibilité / stock | NATIF : gestion de stock par variation, état en stock/rupture/sur commande | CODE LÉGER : « disponibilité hebdomadaire publiée » (distincte du stock physique, CLAUDE.md §5) | Décision ouverte : le stock WooCommerce est-il utilisé du tout ? MASSASSI ne détient pas forcément de stock (V5 §01). Recommandation : disponibilité déclarative, pas de décrément automatique tant que non validé. |
| 6 | **Minimum de commande par conditionnement** | **NON natif** | PLUGIN MÉTIER (champ par variation + contrôle serveur) | L'extension officielle « Min/Max Quantities » est payante (EXTENSION TIERCE, écartée par ADR-002). Valeurs : **vides**, aucune inventée. |
| 7 | Minimum par produit / par groupe compatible / global | NON natif | PLUGIN MÉTIER | Aujourd'hui dans `order-rules.ts` (`minimumQtyByProduct`, `globalMinimumFcfa`). Le « 100 000 F » n'est écrit nulle part : à valider avant saisie. |
| 8 | **Tarifs dégressifs par paliers** | **NON natif** | PLUGIN MÉTIER (table des paliers + moteur) | Garde-fous V5 §03 à tester : prix unitaire non croissant, total non décroissant (100 sacs jamais moins chers que 99), pas de cumul incontrôlé de remises. |
| 9 | Cumul multi-produits (groupes compatibles, unités normalisées) | NON natif | PLUGIN MÉTIER | Dépend du point 2 (unité normalisée). Règles « paniers mixtes » à configurer, pas de valeur codée. |
| 10 | Tarifs par segment client (grossiste, HORECA…) | PARTIEL : rôles utilisateur natifs, mais pas de grille tarifaire par rôle | PLUGIN MÉTIER | Distinguer segment commercial et rôle d'accès (CLAUDE.md §3). |
| 11 | Coût d'achat, marge, plancher 750 F, exceptions stratégiques | **VÉRIFIER** : WooCommerce a introduit une gestion native du coût des marchandises vendues ; je n'ai pas pu confirmer sa disponibilité ni sa maturité dans la version à installer | PLUGIN MÉTIER si le natif ne suffit pas : table dédiée, capacité restreinte, journal | Ne **jamais** stocker le coût dans un champ de produit lisible par l'API publique ou par les clés de l'API Woo des applications. Les exceptions stratégiques (motif, périmètre, durée, autorisation) sont du **PLUGIN MÉTIER** dans tous les cas. |
| 12 | Validation panier côté serveur, motifs publics non sensibles | NON natif | PLUGIN MÉTIER (`massassi/v1/cart/price`) | Réponse publique : jamais la marge manquante (V5 §05). |
| 13 | Commande « À confirmer », sans paiement | PARTIEL : une commande peut être créée par l'API sans passerelle de paiement ; les statuts par défaut ne comprennent pas « À confirmer » | CODE LÉGER : statut personnalisé enregistré par le plugin | **VÉRIFIER** que le statut personnalisé est compatible avec le stockage haute performance des commandes (HPOS), la liste d'administration, les e-mails et les rapports. |
| 14 | Prix et libellés figés sur la ligne de commande | NATIF (les lignes de commande conservent prix et nom) | — | À tester : un changement de catalogue ne réécrit pas une commande existante. |
| 15 | Non-décrément du stock à « À confirmer » | NATIF en principe (le décrément suit certains statuts) | — | **VÉRIFIER** par test avec le statut personnalisé. |
| 16 | **Idempotence** (double clic, nouvel essai réseau) | **NON natif** | PLUGIN MÉTIER : clé d'idempotence stockée avec **contrainte d'unicité** | Un simple champ de commande ne suffit pas sous concurrence (deux requêtes simultanées). Prévoir une table avec index unique ou un verrou. Contrat déjà testé côté Next.js (`RecordStore.create`). |
| 17 | Référence publique unique (`C-…`, `D-…`) | NON natif (numéro de commande interne) | CODE LÉGER | La référence générée par Next.js est conservée en métadonnée indexée ; elle ne remplace pas l'identifiant WordPress. |
| 18 | Devis (statuts, versions, validité 24/48/72 h, conversion unique) | NON natif | PLUGIN MÉTIER | Modélisation à arbitrer (ADR-003 : commande à statuts propres ou type de contenu dédié). Phases 2 et 3 : **non démarrées**. |
| 19 | PDF commercial du devis | NON natif | PLUGIN MÉTIER ou génération côté Next.js | Phase 2 ; protection des PDF privés (accès par propriétaire ou rôle). |
| 20 | Clients, historique, comptes | NATIF (clients, commandes, adresses) | — | Données personnelles : minimiser ; aucune donnée client dans les journaux. |
| 21 | Rôles et capacités (direction, commercial, lecture) | NATIF : rôles et capacités, ajout de capacités personnalisées | CODE LÉGER : capacités `massassi_view_costs`, `massassi_edit_rules`, `massassi_approve_exception`… | Deny-by-default ; tests positifs et négatifs par rôle. |
| 22 | Journal d'audit (qui, quand, ancienne/nouvelle valeur, motif) | PARTIEL : notes de commande natives, pas de journal des réglages | PLUGIN MÉTIER | Obligatoire pour les règles, les coûts et les dérogations de marge. |
| 23 | E-mails (nouvelle commande, confirmation, devis) | NATIF (e-mails Woo, modèles) | CODE LÉGER : modèles « À confirmer » et « Devis » | L'e-mail Resend actuel de Next.js devient redondant : à décider (une seule source de notification). |
| 24 | Frais de transport | NATIF (zones et méthodes de livraison) | — | Barème non validé (DEC-06) : **ne rien configurer**. Aujourd'hui : « précisés avant l'expédition ». |
| 25 | Taxes | NATIF | — | Fiscalité non validée : **désactivée** tant que non tranchée. |
| 26 | Codes promotionnels | NATIF (coupons) | — | Aucune promotion dans les données ; champ présent dans le panier actuel. À valider (désactiver par défaut). |
| 27 | API pour Next.js | NATIF : API REST WordPress et API REST WooCommerce ; mots de passe d'application ; clés d'API Woo | PLUGIN MÉTIER : API privée `massassi/v1` | Préférer **un compte technique à capacités minimales** par usage ; clés dans les variables d'environnement serveur uniquement. **VÉRIFIER** la limitation de débit et l'exposition des métadonnées par les routes natives. |
| 28 | Rapports et marges réelles | PARTIEL : rapports de ventes natifs, sans marge sur règles B2B | PLUGIN MÉTIER (phase pilotage, DEV-09) | Hors lot actuel. |
| 29 | Administration des règles sans développeur | NATIF : API des réglages, écrans d'administration | PLUGIN MÉTIER : écrans (voir `gestion-regles-commerciales.md`) | Cœur de l'ADR-002. |
| 30 | Sauvegarde, restauration, mises à jour | À la charge de l'hébergeur et du process | — | Risque ADR-001 : second système à exploiter. Restauration à tester avant production (CLAUDE.md §5). |

## 2. Constats sur les documents (écarts à corriger)

1. **ADR-001, 002, 003 portent le statut « PROPOSITION »** alors que le PO a validé le principe le 19/12/2026. À passer en « CONFIRMÉ (principe) ; architecture détaillée en attente ». *(corrigé dans cette mise à jour)*
2. **Contradiction ADR-002 / code actuel.** ADR-002 : « Next.js n'implémente aucune règle ». Mais `CartPageContent.tsx` évalue les règles dans le navigateur en attendant la réponse serveur (`evaluateRules`, repli d'affichage), et le checkout en fait autant. Décision d'architecture **D-ARCH-1** : recommandation, une seule implémentation (PHP) ; le panier appelle déjà `/api/panier`, qui devient le relais vers `massassi/v1/cart/price`. Le repli navigateur est alors supprimé ou réduit à un message d'attente.
3. **ADR-003 : « dédoublonnage par clé d'idempotence »** est présenté comme acquis ; ce n'est **pas** natif (ligne 16). Le coût de la contrainte d'unicité est à inscrire au plan.
4. **ADR-003 : « le stock n'est pas décrémenté »** est une hypothèse (ligne 15) à vérifier par test, pas une garantie.
5. **V5.1 §3 : « Next.js affiche le résultat »** : la dépendance au WordPress est forte. Si WordPress est indisponible, le panier ne peut plus être chiffré. Il faut un comportement défini : message clair, repli « envoyer par e-mail » (déjà présent dans les formulaires) et surveillance. Voir la roadmap, risque R2.
6. **Catalogue.** Aujourd'hui `products.json` ; l'ADR-001 fait de WooCommerce la source de vérité. La bascule du catalogue (lecture depuis WordPress, cache, repli) n'est détaillée nulle part : elle est ajoutée à la roadmap (étape W5).
7. **Lecture publique du catalogue.** Rien n'indique si le catalogue public passe par la même API privée. Recommandation : une route de lecture publique **sans** règles internes, avec cache, et une route privée pour le chiffrage.
8. **Prix du site = CSV + 500 FCFA** : l'origine n'est pas documentée ; à lever avant d'importer les prix dans WooCommerce (sinon on fige une valeur non validée).
9. **Contradiction publique sur les paliers** : accueil « Tarifs dégressifs », FAQ « sans palier de volume ». À arbitrer avant la mise en service des paliers.
10. **CLAUDE.md et TASKS.md citaient Supabase** : corrigés (CLAUDE.md v1.1).

## 3. Ce qui est réellement à développer (plugin `massassi-b2b`)

Par ordre de dépendance, sans estimation de durée :
1. Modèle de données et capacités (coûts, règles, journal).
2. Écrans d'administration des règles (prix, minimums, conditionnements, paliers) avec brouillon / publication / historique.
3. API `massassi/v1/rules` (lecture publique filtrée) et `cart/price` (chiffrage et motifs publics).
4. Création de commande « À confirmer » idempotente (`orders`).
5. Notification et modèles d'e-mail.
6. (Phases 2 et 3, **non démarrées**) devis, versions, validité, PDF, acceptation, conversion unique.

## 4. Décisions à prendre avant de coder le plugin

| ID | Décision | Recommandation |
|---|---|---|
| D-ARCH-1 | Où vit la logique de règles : PHP seul, ou PHP + copie TypeScript | **TRANCHÉ PO 19/12** : PHP seul ; Next.js relaie |
| D-ARCH-2 | Devis : commande à statuts propres ou type de contenu dédié | **TRANCHÉ PO 19/12** : type de contenu dédié pour le devis, conversion ultérieure en commande WooCommerce |
| D-ARCH-3 | Utiliser ou non le stock WooCommerce | **PARTIEL 19/12** : WooCommerce gère produits, variations, clients, commandes, stocks ; réservation et décrémentation **vérifiées avant activation** (`verification-stock-et-prix.md`), désactivées d'ici là |
| D-ARCH-4 | Coût d'achat : fonction native Woo ou table dédiée | Table dédiée sauf preuve que le natif convient (ligne 11) |
| D-ARCH-5 | Une seule source de notification e-mail (Woo ou Next.js) | **TRANCHÉ PO 19/12** : notifications centralisées côté WordPress ; l'e-mail Next.js sera coupé quand `STORE_DRIVER=wordpress` |
| D-ARCH-6 | Hébergement WordPress et environnements | **TRANCHÉ PO 19/12** : WordPress + WooCommerce sur Hostinger (backend permanent), Next.js sur Vercel ; test par isolement (`connexion-nextjs-wordpress.md`) |
| D-ARCH-7 | Bascule du catalogue vers WordPress : cache et repli | Cache serveur avec repli sur le dernier catalogue valide |
