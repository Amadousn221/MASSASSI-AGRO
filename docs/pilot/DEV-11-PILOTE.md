# DEV-11 — Protocole pilote terrain MASSASSI-AGRO
Statut : PREPARATION, NO GO lancement. Version 0.1, 2026-12-10.
Références : 01-DISCOVERY.md, 10-KPI-ET-ROADMAP.md, docs/product/MVP.md, TASKS.md et rapports DEV-07 à DEV-10.
Base technique : 17189f3 (DEV-10 correctif en recette). DEV-09 post-intégration be78fef vert. Aucune dépense, commande réelle, publication ou collecte de données effectuée.

## 1. Hypothèses à tester
MASSASSI-AGRO est un distributeur B2B, pas une marketplace. Trois segments : grands acheteurs, grossistes, revendeurs/détaillants. Le regroupement de commandes sur une zone et un créneau doit réduire les déplacements et permettre une contribution positive après coûts directs. Accès relationnel aux fournisseurs du MIN, mais aucun accord commercial confirmé. La zone n'est pas arrêtée. Ne pas confondre disponibilité, réservation, départ, livraison ou règlement.

## 2. Validation terrain avant démarrage
Cibles proposées (discovery) : 5 grands acheteurs, 10 grossistes, 20 détaillants, 3 fournisseurs. Objectif indicatif : une zone, au moins 20 commerçants intéressés, capacité fournisseur confirmée, une tournée rentable et deuxième commande observable ; ces seuils ne sont pas des résultats.
| Donnée | Méthode | Preuve attendue |
|---|---|---|
| Zone et densité | Comparer 2-3 zones, distance MIN, accès, densité des points de livraison, contraintes routières | Liste de zones et trajets estimés puis vérifiés |
| Demande | Entretiens et intentions précises par produit/conditionnement | Quantité, fréquence, jour préféré et coût actuel livré |
| Fournisseur | Demander offre réelle par conditionnement, volume, validité, qualité, délai, règlement, refus/reprise | Devis ou confirmation écrite, alternatives |
| Transport | Devis par trajet, véhicule, capacité poids/volume, chargement, attente, manutention, retour, surcoûts | Conditions et devis datés |
| Paiement | Demander modalités acceptées, délai, acompte, preuve et responsabilité | Politique écrite approuvée ; aucun crédit automatique |
| Risques | Rupture, qualité, retard, absence client, reliquats, retour | Procédure manuelle autorisée et responsable |

### Choix de zone (sans valeur préremplie)
Comparer densité de commandes potentielles, coût de desserte, accessibilité, contraintes produit et capacité transport. Noter les preuves et lacunes, pas de score inventé. PO décide de la zone et du créneau après enquête. Aucun jour imposé ; le lundi n'est qu'une hypothèse initiale.

## 3. Deux cycles proposés
Cycle 0, à blanc : données synthétiques séparées, scénarios complet/partiel, échec et reprise ; vérifier personnel, contrôle stock et solde. Aucun règlement réel.
Cycle 1 : recruter un petit groupe dans la zone choisie, confirmer conditions et quantités, enregistrer achats/receipts, réserver, préparer, confirmer départ, tracer livraisons et écarts, constater rapprochements. Fournisseur et transport doivent être confirmés avant engagement. Mesurer coûts et incidents.
Cycle 2 : répéter dans la même zone sur créneau défini, mesurer commandes renouvelées et contribution. Comparer aux résultats du premier cycle.
En cas d'exception non supportée (annulation après confirmation, retour, reliquat persistant, remboursement, litige), suspendre le traitement de la commande concernée et utiliser une procédure de traitement approuvée, sans détourner le journal d'événements ni créer de faux constat. Ne pas clôturer une tournée tant que son état réel ne le permet pas.

## 4. Tableau de bord de décision (définitions)
- Clients actifs : entreprises avec commande effectivement livrée pendant la période.
- Réachat : clients du cycle 1 qui commandent à nouveau au cycle 2 / clients éligibles du cycle 1 ; préciser définition avant calcul.
- Montant commercial confirmé, valeur livrée et rapprochements sont distincts. Ne pas appeler montant confirmé CA comptable.
- Marge marchandise indicative = valeur livrée - coût attribuable des marchandises ; inconnue si attribution impossible.
- Contribution tournée = valeur livrée attribuable - coûts achat livrés attribuables - coûts directs réellement supportés (transport, manutention, emballage, autres coûts directs et pertes attribuées sans double déduction). Hors taxes/charges fixes si non incluses, ce n'est pas la marge nette.
- Coût de livraison par commande = coût direct tournée / commandes servies, définir servi et dénominateur non nul.
- Taux de service = livré / confirmé par conditionnement homogène, ne jamais additionner kilos et colis sans conversion fiable.
- Ponctualité = livraisons dans le créneau accepté / livraisons avec créneau documenté ; horaires réels et seuils à définir.
- Taux de remplissage = poids ou volume chargé / capacité utile dans la même unité ; prendre la contrainte limitante.
- Écarts et pertes : documenter quantités et coûts réels, distinguer du stock disponible et des remboursements.

## 5. Verdict
GO terrain seulement si zone/fournisseurs/transport/conditions approuvés, rôles attribués, budget et obligations validés, environnement privé et sécurisé, recette et restauration réussies, et procédures d'exception acceptées. Évaluer l'extension uniquement sur contribution positive, fiabilité, demande répétée et incidents maîtrisés. Aucun seuil chiffré supplémentaire imposé sans preuve.
