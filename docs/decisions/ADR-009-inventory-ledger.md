# ADR-009 — Stock et allocation (PROPOSITION, non implémentée)
## Source et limites
MVP M07, DATA-SECURITY-V1, ADR-007/008. La recette achats/réceptions doit passer avant toute migration de stock. Les demandes DEV-06 ne sont pas des commandes confirmées ; aucune réservation sur une simple demande.
## Modèle proposé
- Lot de stock identifié par réception acceptée et conditionnement exact, sans conversion implicite kg/sac/caisse. Ne jamais intégrer la quantité rejetée.
- Source d'entrée unique : chaque réception acceptée alimente une seule fois le lot. Stock initial éventuel à traiter séparément après inventaire physique, pas de stock fictif.
- Journal append-only des événements par lot : entrée, réservation, libération, sortie, perte/correction motivée. Une sortie sur réservation consomme simultanément le stock physique et le réservé. Les événements gardent acteur, date, motif, clé d'idempotence et référence métier.
- Stock physique = entrées - sorties - pertes (plus corrections explicitement autorisées). Stock réservé = réservations - libérations - sorties sur réservation. Disponible = physique - réservé. Invariant 0 <= réservé <= physique. Une quantité acceptée cumulée n'est jamais directement un stock disponible.
- L'allocation porte sur une ligne de commande confirmée (future entité distincte), un lot et une quantité. Interdire les allocations qui dépassent la quantité confirmée ou le stock. Une libération/sortie ne dépasse jamais le reliquat d'allocation.
- En concurrence, proposer transaction atomique et séquence unique par lot, ou verrou de ligne avec mise à jour atomique contrôlée ; examiner aussi la concurrence inter-lots sur une même ligne de commande. Aucun droit UPDATE général pour le client. Pas de SECURITY DEFINER sans revue dédiée.
## Règles à valider
Confirmations et accords client, durée de réservation, péremption/qualité des produits frais, FIFO/FEFO ou sélection manuelle, pertes, substitutions, annulations, retours, unités et conversions. Pas de réapprovisionnement automatique, stock public ou coût/marge public. Éviter les choix de méthodes de valorisation avant DEV-09.
## Recette attendue
Réception acceptée unique, rejet exclu, réserve concurrente 2 acteurs, stock insuffisant, libération, sortie partielle, perte incompatible avec réserve refusée, reprise avec même clé et payload différent refusé, changement de rôle AAL2, données croisées. Préserver Auth/catalogue/panier et CI d'Astra. Les valeurs d'exemple restent synthétiques. Aucune migration ou fonctionnalité de stock active dans ce document.

## Première tranche de lecture — candidate
GET /api/staff/procurement?resource=received-lots[&packaging=<uuid>&page=1&limit=25] : liste paginée des réceptions acceptées (>0), une origine par id de réception, jointure avec snapshot de conditionnement achat. Le résultat est source=accepted_receipts ; quantité = accepted_quantity, jamais available_quantity ni stock physique. Aucun coût dans cette projection. Opérations AAL2 et flag local existants ; RLS des tables sous-jacentes. Aucun nouveau grant ou migration de stock. Cas recette : rejet total exclu, somme reçue cohérente, pagination, confidentialité. Cette lecture dépend de la migration réception candidate et ne vaut pas validation de celle-ci.
