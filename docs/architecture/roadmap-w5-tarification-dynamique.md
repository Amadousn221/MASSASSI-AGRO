# W5 — Tarification dynamique et panier B2B intelligent (cadrage)

Date : 19/12/2026 · Statut : **cadrage uniquement**. Rien n'est développé ni activé. Les exemples évoqués avec le PO (paliers, cumul oignons + pommes de terre, marges) sont des **hypothèses de travail** ; aucun palier, marge ni minimum n'est inventé ni actif tant qu'il n'est pas validé par écrit.

## Principes (non négociables)
1. **WordPress + `massassi-b2b` restent la source de vérité** des prix, paliers, minimums, marges et disponibilités.
2. **Next.js affiche** le résultat du moteur mais **ne décide jamais seul d'un prix final**.
3. **Revalidation au passage de la commande** : prix et disponibilités recalculés côté WordPress ; en cas d'écart, le client est averti avant confirmation.
4. **Tarif appliqué stocké dans chaque commande/devis** (palier, prix de base, remise, règle, date de validité), pour rester explicable après coup.
5. **Aucun coût d'achat, marge, fournisseur n'est exposé** au frontend, à l'API publique, aux journaux ni à Brevo.
6. Transport facturé séparément.
7. Tant que W5 n'est pas validé, les prix affichés restent **indicatifs** (mention déjà en place sur l'accueil).

## W5.1 — Catalogue et conditionnements
Produits, variantes, **poids et conditionnements réels**, unités de vente professionnelles, prix de la semaine, disponibilité et minimums par produit. Prérequis : import du catalogue réel (non fait ; aucune donnée réelle importée à ce jour).

## W5.2 — Moteur de tarification dynamique
- Paliers dégressifs par volume, configurables **par produit ou par groupe de prix**.
- **Cumul de quantités entre produits compatibles** (ex. oignons + pommes de terre) via des groupes de cumul.
- Règles distinctes pour les fruits et les autres familles.
- Recalcul automatique à chaque modification du panier.
- Historique des tarifs et dates de validité.

## W5.3 — Protection de marge
- Coût d'achat **confidentiel** (jamais sorti de WordPress).
- Marge minimale configurable par produit et conditionnement ; contrôle automatique de toute remise.
- **Dérogation commerciale** : autorisation nominative, motif, traçabilité (journal d'audit).
- Interdiction absolue d'exposer coûts, marges, fournisseurs au frontend.

## W5.4 — Panier B2B intelligent
Barre de progression vers le palier suivant ; quantité supplémentaire nécessaire ; prix initial, prix dégressif, économie ; recalcul immédiat ; contrôles de minimums (global et spécifiques) ; paniers multi-produits compatibles ; **validation finale du prix côté WordPress** ; transport facturé à part. Le `PricingEngine` actuel (`order-rules.ts`, règles **vides**) et `hasVolumeTiers` sont des points d'accroche, pas le moteur.

## W5.5 — Administration commerciale WordPress
Interface d'administration : prix de la semaine, groupes de prix, paliers, minimums, marges, exceptions commerciales — **sans modification de code**. Droits distincts (marges visibles seulement du rôle autorisé).

## Décisions requises du PO avant développement
Paliers et seuils par famille ; groupes de cumul ; base de calcul de la marge (brute ou contributive) et marges minimales ; coûts d'achat datés ; règles de dérogation et qui autorise ; minimums par produit ; fréquence de mise à jour des prix de la semaine ; règle d'arrondi ; durée de validité d'un tarif.

## Ordre proposé
W5.1 → W5.2 → W5.3 (en parallèle de la conception W5.5) → W5.4 → recette. Dépend de W4 (connexion) validée.
