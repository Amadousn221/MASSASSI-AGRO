# Données et sécurité — conception V1
Statut : PROPOSITION | Aucun SQL ni migration exécutée.

## Modèle conceptuel
| Entité | Relations / invariants |
|---|---|
| Client | Segment commercial ; plusieurs membres autorisés possibles |
| Utilisateur / membership | Identité Auth, relation client ou permission interne explicite |
| Produit / conditionnement | SKU unique, unité, conversion rationnelle validée, actif/inactif |
| Tarif | Produit/conditionnement, segment éventuel, validité, XOF entier, historique |
| Commande / lignes | Client, référence unique, quantité, snapshot tarif/unité, état, version |
| Fournisseur / achat / lignes | Achat lié aux besoins, fournisseur interne, coûts privés |
| Réception / mouvements | Achat, quantité reçue, écarts, lot éventuel, mouvements immuables |
| Allocation | Ligne de commande, quantité réservée, mouvement ou réception, libération |
| Zone / créneau | Configuration, cutoff et capacité, fuseau métier |
| Tournée / affectation | Créneau, plusieurs commandes ou lignes, quantités à livrer |
| Livraison / lignes | Affectation, livré/écart, preuve privée éventuelle |
| Règlement / rapprochement | Commande, montant, référence, état, correction traçable |
| Audit | Acteur, action, ressource, date, motif, sans secrets |

Montants entiers XOF ; quantités décimales à précision définie par unité ; règle d'arrondi documentée avant calcul, jamais de flottants monétaires. Les totaux sont recalculés côté serveur. Interdire valeurs négatives hors mouvement de correction explicite. Prix et coûts ne sont jamais réécrits rétroactivement. Horodatages UTC, calendrier Africa/Dakar. Contraintes uniques, clés étrangères et transactions protègent relations et concurrence.

## États proposés, à approuver
Commande : demande → en examen → proposition/confirmée → en préparation → clôturée ; rejetée/annulée selon règles. Achat : brouillon → commandé → réception partielle/complète → clôturé/annulé. Livraison : planifiée → en cours → partielle/livrée/échec. Règlement : non rapproché → partiel/rapproché, corrections auditées. Les états ne doivent pas être confondus ; clôture d'une commande exige critères opérationnels définis, pas nécessairement paiement complet si les conditions l'autorisent.
Stock physique = mouvements validés ; réservé = allocations actives ; disponible opérationnel = stock physique moins réservations selon règle. Disponibilité publiée peut être une indication ou une capacité d'approvisionnement, jamais une garantie.

## Matrice minimale (proposition)
| Ressource | Visiteur | Client membre | Opérateur | Finance | Admin |
|---|---|---|---|---|---|
| Catalogue publié | Lire | Lire | Gérer | Lire | Configurer |
| Données clients | Non | Son client | Selon mission | Selon mission | Gérer |
| Commandes | Non | Les siennes, demander/valider | Traiter | Lire pour rapprochement | Superviser |
| Achats et coûts | Non | Non | Selon habilitation | Lire | Selon habilitation |
| Tournées | Non | Son suivi uniquement | Gérer | Non par défaut | Superviser |
| Règlements | Non | Les siens en lecture | Non par défaut | Gérer | Selon habilitation |
| Rôles et audit | Non | Non | Non | Non | Gérer selon droits |

Droits deny-by-default ; ne jamais confondre catégorie commerciale et rôle. Les opérateurs/administrateurs ne reçoivent que les permissions explicites requises.

## Sécurité
- Auth éprouvée SSR ; contrôler identité vérifiée et membership sur serveur à chaque action. Vérifier les claims sans se fier aux métadonnées modifiables par utilisateur.
- RLS sur toutes les tables exposées ; grants explicites indépendants des politiques ; SELECT/INSERT/UPDATE/DELETE distincts ; UPDATE avec USING et WITH CHECK. Tests A/B et anonyme. Vues security_invoker ou non exposées. Fonctions invoker par défaut, fonctions privilégiées non exposées avec permissions réduites et revue.
- Aucune service_role/clé secrète en client, aucun secret dans Git. Clés publiques seulement si nécessaire ; pas de cache privé partagé. Validation schéma et anti-abus.
- Mutation de commande/stock/règlement atomique ; clés d'idempotence liées à acteur et opération, unicité et hash du payload ; même clé + payload différent → rejet. Contrôle de concurrence par transaction/verrou/version.
- Pas de suppression destructive d'historique ; corrections, audit et conservation à définir. Minimiser données personnelles ; accès aux preuves de livraison privé et autorisé.
- Sauvegardes restaurées en recette, logs sans secrets, procédure de révocation de sessions et contrôle des accès sensibles.

## Tests incontournables
Accès client A à ressource B refusé, tentative de modifier prix/role/client_id refusée, utilisateur anonyme limité au publié, finance/opérations isolées, retry et concurrence sans double commande/allocation, livraison partielle cohérente, coûts jamais exposés. Aucun de ces tests n'est exécuté en DEV-00.
