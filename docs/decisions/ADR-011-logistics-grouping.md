# DEV-08 — Groupage, tournées et livraisons — préparation
2026-12-10 | Préparation indépendante ; ne pas intégrer avant recette DEV-07. Base 01a7173. Le PO délègue les décisions techniques et la poursuite des lots. M03/M07 du MVP, DATA-SECURITY-V1 et ADR-009/010 restent les références.

## Décisions de conception
- Une tournée réunit plusieurs commandes confirmées indépendantes, jamais une fusion de leurs montants, entreprises ou lignes.
- Pilote : zone et créneau nommés, datés, paramétrables ; aucune zone de Dakar, date récurrente, quantité minimale, capacité ou frais par défaut inventés.
- Calendrier Africa/Dakar ; horodatages UTC. Planification manuelle et réversible. Pas de géolocalisation, d'optimisation algorithmique, de notification externe, de paiement, de crédit ou d'engagement transporteur.
- Une commande peut être affectée à une tournée active à la fois dans la première tranche. Retrait/réaffectation contrôlés et historisés avant départ ; aucune mutation d'une tournée clôturée. Les livraisons partielles et reliquats conservent leur commande d'origine ; une nouvelle affectation de reliquat exige des invariants dédiés, à implémenter après la première tranche.
- Une sortie physique du journal DEV-07 n'est pas une preuve de livraison. Ne jamais soustraire le stock une deuxième fois lors de la livraison. Toute quantité livrée doit être rapprochée des sorties pour la ligne de commande ; aucune quantité livrée supérieure au sorti cumulé ni au confirmé. Une livraison échouée n'est pas automatiquement un retour en stock ; retour et contrôle qualité restent distincts.
- Aucune promesse publique de stock ou de délai ferme ; exposition client limitée à sa propre commande et son état, sans autres clients, coûts, itinéraire détaillé ni références internes.

## Tranches
1. Zone/créneau et tournée : tables internes, création par Opérations AAL2, identifiants et états explicites. Créneau début < fin, zone active, aucune valeur commerciale implicite. Séquences de transitions et idempotence. API locale sous flag dédié désactivé par défaut.
2. Affectations : commande confirmée uniquement, unicité d'affectation active, événements d'ajout/retrait, concurrence inter-tournées ; validation avant départ. Aucune réservation ou sortie déclenchée automatiquement.
3. Préparation : état dérivé du journal existant par ligne, distinguant commandé, réservé, sorti et reliquat. Interdire départ ou livraison incohérente selon règles documentées. Éviter tout agrégat de conditionnements incompatibles.
4. Livraison : événement append-only par commande/ligne, livré, échec/écart avec motif ; contrôle quantités, idempotence, clôture cohérente. Définir traitement des reliquats, annulation et retours avant mise en service.
5. Interface : réutiliser l'espace opérations et les composants Ambaz existants. L'opérateur choisit zone, créneau, commandes ; consulte états et preuves. Client : suivi de sa seule commande ; aucune preuve personnelle stockée sans dispositif privé.
6. Recette combinée, documentation, migration CLI vérifiée et contrôle Advisors ; aucune mise en production.

## Autorisations
Opérations AAL2 uniquement pour gestion de tournées et mutations. Finance/admin ne reçoivent pas de droit implicite. Anonyme refusé. Client membre actif : lecture d'une projection strictement limitée à ses commandes lorsque le suivi est effectivement implémenté. Aucun service_role côté application. RLS deny-by-default, grants minimaux, vues security_invoker, contraintes relationnelles, trigger invoker ; aucun nouveau SECURITY DEFINER sans revue. API privée no-store, contrôle acteur et Origin, flag local. Pas de données réelles en CI.

## Tests bloquants
- Création zone/créneau, paramètres invalides, changement concurrent d'affectation, double soumission, tentative de groupe avec demande non confirmée.
- Révocation rôle et AAL1, finance/admin/client/anonyme, refus accès client A vers B.
- Annulation/retrait avant départ, impossibilité de réécrire historique après départ, aucune modification du stock par la planification.
- Sortie partielle, livraison supérieure au sorti refusée, double livraison concurrente refusée, zéro sortie => zéro livré ; échec sans retour automatique ; clôture et reliquats.
- Régression de toutes les recettes Auth, catalogue, panier, confirmations et stock ; navigateur mobile/desktop ; aucune donnée d'autres clients dans le suivi.

## Réserves
Ce document est une préparation, pas une implémentation ni une validation de DEV-08. Pas de migration, de données, de changement de la branche active ou du design d'Astra. La recette intégrée de DEV-07 demeure un prérequis. Pas de production tant que licence, règles commerciales, tests physiques, données et sécurité d'hébergement ne sont pas validés.
