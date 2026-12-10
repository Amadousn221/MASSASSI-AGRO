# DEV-08D — Départ atomique (candidat isolé)
Base 4ba6748, DEV-08C corrigé mais recette encore en cours. Ce brouillon ne doit pas être appliqué avant validation/intégration de la migration C. Aucun code de production ni workflow actif modifié.

## Décision pilote
Une tournée part uniquement après sortie complète des quantités confirmées de toutes ses commandes. Le départ est un constat opérationnel explicite, pas une promesse de livraison et pas une seconde sortie de stock. Une livraison partielle ultérieure reste possible. Pas de départ partiel ni de retour automatique à cette étape.

## Architecture proposée
- Événement immuable unique par tournée, motif et clé de rejeu liée à acteur. Manifest serveur sans coût ni coordonnées personnelles. L'opérateur doit confirmer la liste exacte des commandes/révisions ; JSON attendu trié par UUID côté serveur. Rôle Ops AAL2, grants restreints et RLS. Aucune modification de la table de tournées initiale.
- Un verrou transactionnel advisory commun aux insertions d'affectations initiales, changements et départs sérialise le petit flux du pilote. Fonctions VOLATILE SECURITY INVOKER, requêtes de validation après acquisition, refus explicite si isolation différente de READ COMMITTED. Verrou unique volontaire pour réduire risque de deadlock ; débit limité, à réévaluer après le pilote. Numéro (771028,8) réservé à la logistique dans ce dépôt ; vérifier absence de collision avec d'autres migrations avant intégration.
- La préparation entièrement sortie est monotone avec les invariants du journal DEV-07 (aucune nouvelle réservation au-delà du confirmé, pas de retour implémenté). Ne pas se fier à la synthèse multi-requêtes pour autoriser départ. Le journal départ fige les affectations, la vue run_state projette l'état. Si retour/annulation sont ajoutés, revoir ce protocole et ses verrous.
- Le SQL est un candidat non exécuté, sans migration CLI et sans UI/API. Il faudra vérifier les détails PostgreSQL/Supabase dans l'environnement jetable (changelog Supabase inaccessible dans cette session). Sources : https://www.postgresql.org/docs/current/xfunc-volatility.html ; https://www.postgresql.org/docs/current/transaction-iso.html ; https://www.postgresql.org/docs/current/explicit-locking.html.

## Recette obligatoire avant activation
1. Départ vide, manifeste périmé, ligne partiellement sortie ou seulement réservée : refus ; complète : succès.
2. Deux départs concurrents, exact replay ou conflit ; départ contre nouvelle affectation, retrait et transfert (source ET destination) sous deux sessions réelles, vérifier les deux ordres de commit. Tests directs SQL/REST, y compris isolement non READ COMMITTED et insert multi-lignes. Aucun état incohérent accepté.
3. AAL1, anonyme, client, finance, admin et révocation rôle ; modification du manifeste, de l'auteur, des timestamps et suppression refusées. Aucune donnée d'autre client ni montant exposé.
4. Stock et quantités inchangés par départ. Préparation/assignments/readiness et API doivent consulter la nouvelle projection ; options de destination excluent départs. Rejeu exact doit réussir après départ, conflit de contenu refusé.
5. Parcours Chromium opérateur et test de concurrence réel, régression DEV03–08, Advisors, export CLI validé. Ne jamais déclarer GO sans résultats. Aucun accès client direct aux manifests.

## Suite
API et UI seulement après revue de ce brouillon et CI de DEV-08C. Livraison par ligne confirmée plafonnée à la sortie figée, idempotence, écarts motivés, sans nouvelle mutation stock. Suivi client limité à sa propre commande ; pas de preuve privée tant que stockage sécurisé absent.
