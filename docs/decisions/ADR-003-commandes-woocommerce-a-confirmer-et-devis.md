# ADR-003 — Commandes WooCommerce « À confirmer », sans paiement, et devis distinct

**Date :** 2026-12-19
**Statut :** CONFIRMÉ pour le principe (commande « À confirmer » sans paiement ; phase 1 du devis validée le 19/12/2026) ; modélisation du devis (D-ARCH-2) à arbitrer. Réserves de l'audit : l'idempotence n'est pas native de WooCommerce et le non-décrément du stock est à vérifier par test.

## Contexte
Le modèle commercial confirme les disponibilités et les conditions avant tout règlement ; aucun paiement en ligne. Commande directe et demande de devis sont deux parcours distincts. Le stockage JSON actuel n'est pas durable et ne dédoublonne pas.

## Options considérées
1. **Commande native + statut « À confirmer », sans passerelle (choisi pour la commande directe)** — historique, notes, e-mails et rapports natifs.
2. **Devis = commande avec statuts propres et métadonnée de type (proposé)** — réutilise lignes, client et e-mails ; les statuts personnalisés n'entrent pas dans les ventes.
3. **Devis = type de contenu dédié** — séparation nette ; davantage de développement et de duplication.

## Décision
La commande directe est une commande WooCommerce au statut « À confirmer » : prix, conditionnement et libellés figés sur les lignes, stock non décrémenté, aucun paiement, dédoublonnage par clé d'idempotence. Le règlement est enregistré manuellement après confirmation. Le devis suit l'option 2, sous réserve de l'arbitrage du PO.

## Conséquences
- Positives : commandes durables et traçables, fin du stockage JSON, rapports natifs.
- Négatives : statuts personnalisés à maintenir ; règle de décrément du stock à confirmer à la bascule vers « Confirmée ».
- Plus difficile : séparer proprement devis et ventes dans les rapports (à tester).
