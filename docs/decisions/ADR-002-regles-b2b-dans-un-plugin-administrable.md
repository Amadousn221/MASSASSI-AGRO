# ADR-002 — Règles commerciales B2B dans un plugin WordPress administrable

**Date :** 2026-12-19
**Statut :** CONFIRMÉ pour le principe (WordPress Headless validé le 19/12/2026) ; plugin et contrat d'API en attente de validation. Point à arbitrer : D-ARCH-1, source unique des règles, car le panier et le checkout évaluent encore les règles dans le navigateur (voir docs/architecture/audit-adr-woocommerce-v5.1.md §2).

## Contexte
WooCommerce n'offre nativement ni minimum de commande par conditionnement, ni paliers de prix, ni validité des prix, ni devis, ni coûts d'achat protégés. Aucune règle chiffrée n'est validée à ce jour (minimum global de 100 000 FCFA et paliers : aucune trace écrite). Le PO exige que tout soit administrable depuis WordPress, sans valeur codée en dur.

## Options considérées
1. **Extensions payantes** (paliers, devis, B2B) — rapides à installer ; coût récurrent, dépendance, comportement non maîtrisé, aucune ne couvre coûts et validité des prix.
2. **Règles dans Next.js** — déjà partiellement fait ; non administrable, divergence avec WordPress, aucune protection des coûts.
3. **Plugin maison `massassi-b2b` (choisi)** — une seule implémentation, administrable, testable, aucun coût de licence ; code à maintenir.

## Décision
Plugin `massassi-b2b` : réglages et champs de variation, API privée `massassi/v1` (`rules`, `cart/price`, `orders`), coûts et marges en table dédiée sous capacité restreinte. Champs vides par défaut : une règle non renseignée n'est pas appliquée. Next.js affiche ce que renvoie l'API et n'implémente aucune règle.

## Conséquences
- Positives : règles modifiables par le responsable, source unique, aucun coût de licence.
- Négatives : développement et maintenance d'un plugin ; tests de non-fuite des coûts obligatoires.
- Plus difficile : toute évolution de règle passe par le plugin, pas par le frontend.
