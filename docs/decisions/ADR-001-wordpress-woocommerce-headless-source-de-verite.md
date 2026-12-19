# ADR-001 — WordPress + WooCommerce headless comme source de vérité

**Date :** 2026-12-19
**Statut :** CONFIRMÉ pour le principe (validé par le PO le 19/12/2026, en remplacement de Supabase) ; architecture détaillée en attente de validation (voir docs/roadmap-technique-woocommerce.md, étape W0).

## Contexte
Le catalogue vit dans `products.json`, les commandes dans des fichiers JSON non durables, les règles dans le code. Rien n'est administrable sans développeur. Le PO a choisi WordPress headless avec WooCommerce ; Next.js reste le frontend.

## Options considérées
1. **Next.js seul + base de données maison** — contrôle total ; tout à construire (clients, commandes, statuts, e-mails, rapports, administration).
2. **WooCommerce headless (choisi)** — commandes, clients, stock, statuts, e-mails et administration natifs ; écosystème connu ; exige un hébergement WordPress sécurisé.
3. **Shopify/SaaS** — rapide ; coûts récurrents, règles B2B (minimums, paliers, devis) limitées, hors choix du PO.

## Décision
WooCommerce est la source de vérité pour produits, prix, disponibilités, clients et commandes. Next.js n'appelle WordPress que depuis le serveur (routes « backend for frontend »). Le navigateur ne connaît jamais WordPress.

## Conséquences
- Positives : administration sans développeur, commandes durables, rapports natifs.
- Négatives : un second système à héberger, sécuriser, sauvegarder et mettre à jour.
- Plus difficile : la fraîcheur des données (cache) et la sécurité de l'API (voir ADR-002 et l'architecture §7, §9).
