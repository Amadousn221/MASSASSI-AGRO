# DEV-03A — Matrice de tests avant migration
Statut : plan, aucun test SQL exécuté. Environnement requis : Supabase local, données synthétiques, aucune connexion cloud.

| ID | Acteur | Action | Résultat attendu |
|---|---|---|---|
| RLS01 | anon | lire catalogue publié | uniquement catégories et produits publiés |
| RLS02 | anon | lire profil, client, membership, rôle | accès refusé |
| RLS03 | A actif | lire profil A, client A | autorisé |
| RLS04 | A actif | lire profil B, client B, membership B par id connu | aucune ligne |
| RLS05 | B actif | symétrique à A | aucune ligne A |
| RLS06 | authentifié sans profil ou membership | lire clients | aucune ligne |
| RLS07 | A membership inactif | lire client A | aucune ligne |
| RLS08 | A profil désactivé | lire profile/membership/client A | aucune ligne |
| RLS09 | A | modifier son segment, active, membership, rôle | permission refusée |
| RLS10 | A | créer une appartenance à B / supprimer profil | permission refusée |
| RLS11 | anon et A | créer ou modifier catalogue | permission refusée |
| RLS12 | anon et A | lire produit publié rattaché à catégorie brouillon | aucune ligne |
| RLS13 | A | modifier user_metadata pour admin | aucun droit supplémentaire |
| RLS14 | staff sans membership | lire clients / écrire catalogue | refus par défaut |
| RLS15 | anon / authenticated | accès au schéma private.staff_roles | non exposé/refusé |
| RLS16 | test SQL privilégié | SKU ou slug doublon, FK invalide, segment invalide | contrainte refuse |
| RLS17 | test SQL privilégié | supprimer profil lié à membership/rôle | refus, pas de purge |
| RLS18 | CI locale | inventorier RLS et grants effectifs | toutes tables publiques protégées, aucun write pour anon/authenticated |
| AUTH01 | session absente/expirée | appeler route/action privée directement | 401/403 ou redirection contrôlée |
| AUTH02 | session A valide | accéder ressource B par URL ou payload forgé | refus |
| AUTH03 | session falsifiée | modifier cookie/JWT | refus |
| AUTH04 | session A | révoquer membership, réessayer avec ancien JWT | refus par lookup DB |
| AUTH05 | SSR | naviguer A puis B derrière cache | aucune fuite entre sessions |
| AUTH06 | client UI | inspecter bundle, logs, variables | aucune clé privilégiée |
| AUTH07 | test local | créer compte non invité / connexion anonyme | refus selon configuration validée |
| MIG01 | base locale vierge | générer et appliquer migration versionnée | succès reproductible |
| MIG02 | base locale de test | restauration/réinitialisation prévue | état de test reproductible, aucun cloud |
| MIG03 | CLI advisors | examiner erreurs sécurité | aucun problème bloquant |
Ne pas cocher les tests sur la base de la seule lecture du SQL. Tests réels via Data API JWT et vérification serveur obligatoires. Le draft ne traite pas encore les écritures admin, commandes, stock, achats, paiements ou audit métier.
