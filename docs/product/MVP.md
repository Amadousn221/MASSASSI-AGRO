# MVP — définition V1
Statut : PROPOSITION POUR VALIDATION | 2026-12-09

## Objectif
Permettre aux professionnels de consulter une offre agricole, demander une commande, suivre sa confirmation et sa livraison. Permettre à l'équipe de centraliser les besoins, achats, préparation et tournées. Une entreprise distributrice, pas une marketplace.

## Acteurs et parcours
- Visiteur : comprendre l'offre, parcourir les produits publiés, contacter l'équipe.
- Client professionnel : compte associé à une entreprise ou activité ; segment grand acheteur, grossiste ou détaillant indépendant des droits. Saisir quantité et conditionnement, transmettre une demande, voir les conditions confirmées, accepter si nécessaire, suivre ses seules commandes.
- Opérateur : vérifier disponibilité et conditions, confirmer ou proposer une modification, regrouper demandes confirmées, acheter/préparer, livrer et tracer les écarts.
- Administrateur : configuration, habilitations, supervision et rapports. Les droits financiers sont distincts des droits opérationnels.

## Exigences
| ID | Priorité | Statut | Fonction et acceptation |
|---|---|---|---|
| M01 | MUST | CONFIRMÉ | Site public et PWA ; navigation mobile et catalogue public sans données privées |
| M02 | MUST | CONFIRMÉ | Trois segments de clients ; aucun segment ne donne des droits administratifs |
| M03 | MUST | CONFIRMÉ | Commandes groupées par zone et créneau ; chaque commande garde sa référence et ses montants |
| M04 | MUST | PROPOSITION | Demande non engageante puis confirmation ; prix, délai et quantité proposés visibles et acceptés avant engagement si modifiés |
| M05 | MUST | PROPOSITION | Historique client isolé ; contrôles d'accès serveur |
| M06 | MUST | PROPOSITION | Catalogue, unités, prix datés, disponibilité publiée ; pas de promesse de stock non confirmée |
| M07 | MUST | PROPOSITION | Back-office commande, achat, réception, allocation, préparation, livraison ; événements traçables |
| M08 | MUST | PROPOSITION | Règlements enregistrés manuellement après contrôle ; aucun paiement intégré par défaut |
| M09 | MUST | PROPOSITION | Audit des actions sensibles, absence de doublons, gestion d'erreurs et de concurrence |
| M10 | SHOULD | PROPOSITION | Notifications de confirmation et changement d'état ; canal à décider |
| M11 | SHOULD | PROPOSITION | Indicateurs ventes, quantités, état commandes et marge avec formules définies |
| M12 | COULD | PROPOSITION | Export opérationnel avec droits, recherche et filtres avancés |

Sources : vision exprimée par le PO, CLAUDE.md et mission DEV-00. Les propositions sont réversibles jusqu'à approbation.

## Flux nominal proposé
Catalogue → demande → examen → proposition de conditions si besoin → acceptation → commande confirmée → allocation/achat → préparation → livraison → rapprochement du règlement. Le règlement possède un cycle indépendant. Un lot de tournée référence plusieurs commandes sans fusionner leurs lignes. En cas de changement de prix ou quantité, demander un nouvel accord avant exécution.

## Approvisionnement
Achat à la demande : réduit le stock et le capital immobilisé, mais expose aux ruptures et aux délais. Stock anticipé : meilleure disponibilité, risque de pertes et coût de stockage. Option recommandée pour le pilote : commencer à la demande, prévoir conceptuellement la réception et l'allocation pour évoluer ; aucun mode opérationnel validé.

## Exceptions à concevoir
Rupture : proposer alternative/refus sans confirmer arbitrairement ; prix modifié : revalidation ; livraison partielle : conserver quantités et solde ; annulation : vérifier étapes irréversibles et libérer réservation selon règle ; double soumission : même résultat par clé d'idempotence ; réseau perdu : vérifier statut avant retry.

## Décisions ouvertes
Type d'engagement de la commande, politique tarifaire/conditionnement, approvisionnement, frais et seuils, jours/zones, annulation et substitutions, modalités de règlement, règles légales et gestion des données. Pas de valeurs par défaut commerciales non autorisées.

## Hors MVP
App native, marketplace, crédit automatisé, optimisation algorithmique des tournées, paiement en ligne, intégration institutionnelle ou ERP externe. Pas de promesse de disponibilité ou délai sans preuve.
