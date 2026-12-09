# Plan de tests V1
Statut : PROPOSÉ | Aucun test applicatif exécuté (DEV-00)

| Lot | Contrôles minimaux |
|---|---|
| DEV-01 | Installation reproductible avec lockfile, format/lint/typecheck, test unitaire initial, build, smoke routes, CI et absence de secrets |
| DEV-02 | Mobile 360px/390px, tablette, desktop, clavier, focus, contraste, états vides/erreur/chargement |
| DEV-03 | Migrations neuves, restauration, accès anonymes, clients A/B, rôles internes, permissions, RLS et grants, absence clés privilégiées |
| DEV-04/05 | Navigation public, indexation, recherche, unités, tarifs et disponibilité, confidentialité des coûts |
| DEV-06 | Commande nominale, invalides, prix altéré, retry, concurrence, accès croisé et changement de prix |
| DEV-07 | Réception partielle, stock insuffisant, allocations concurrentes, annulation, écarts et coûts |
| DEV-08 | Créneau limite Dakar, zone non desservie, regroupement, doublons, livraison partielle/échec |
| DEV-09 | Paiement partiel, double règlement, correction, totaux, export et autorisations |
| DEV-10/11 | E2E complet, installation PWA, réseau lent/hors ligne, cache privé absent, audit dépendances, sauvegarde/restauration, recette et rollback |

Données synthétiques uniquement. Automatiser tests unitaires des règles pures, intégration DB/autorisation, E2E des parcours et smoke HTTP. CI : échec bloquant si contrôle obligatoire échoue, aucun test sauté sans justification. Conserver commandes/résultats/versions dans rapport par lot. Chaque exigence MUST doit être reliée à un cas et une preuve. Les décisions de métier non approuvées ne peuvent être testées comme règles définitives.
