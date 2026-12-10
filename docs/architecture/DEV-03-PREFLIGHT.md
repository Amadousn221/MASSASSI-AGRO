# DEV-03A — Préparation données, identité et autorisations
Date : 2026-12-10. Statut : BROUILLON DE CONCEPTION, non déployé, non migré.
Sources métier : docs/product/MVP.md et docs/architecture/DATA-SECURITY-V1.md. Le PO demande de continuer vers DEV-03 après recette Ambaz. Le build, smoke, navigateur et audit du commit 6acd901 passent ; le lint complet reste en échec, donc le lot DEV-02 demeure actif. Cette branche préparatoire n'est pas une validation ni une fusion.

## Périmètre initial
Identité Supabase Auth (auth.users) ; profil applicatif minimal, client professionnel distinct de l'identité, appartenance client, habilitations internes distinctes du segment commercial, catalogue public sans coûts. Les commandes, tarifs réels, stocks, achats, livraisons et paiements sont réservés aux lots suivants. Aucune clé, donnée de client réel, référence de projet Supabase ou abonnement créé. Le dépôt est public.
Hypothèses réversibles : provisionnement manuel sur environnement de test avant ouverture de l'inscription ; pas de connexion anonyme ; membership actif nécessaire à l'accès client ; profil désactivé bloque la lecture client ; rôles internes non hérités, gestion des droits via futur service audité. Aucun droit admin accordé au navigateur par défaut. Le segment est une donnée commerciale (grand_acheteur, grossiste, revendeur_detaillant).

## Schéma proposé
- public.profiles : id = auth.users.id, display_name, active. Lecture de soi, aucune écriture directe.
- public.customers : id, raison sociale, segment, active. Lecture par membre actif uniquement.
- public.customer_memberships : clé (customer_id,user_id), active. Lecture de ses seules appartenances actives ; pas d'auto-affectation.
- private.staff_roles : clé (user_id,role), active. Non exposé, aucune permission utilisateur.
- public.catalog_categories, public.catalog_products : champs publics uniquement, publication explicite, état cohérent catégorie/produit. Aucun coût, prix, stock ou quantité inventé.

## Matrice de la première tranche
| Objet | anon | authenticated sans appartenance | client A actif | client B actif | opérateur/finance/admin |
|---|---|---|---|---|---|
| Catalogue publié | SELECT | SELECT | SELECT | SELECT | SELECT |
| Profil | Non | Son profil actif | Son profil actif | Son profil actif | Son profil actif |
| Appartenance | Non | Aucune | Siennes actives | Siennes actives | Siennes actives |
| Client A | Non | Non | SELECT | Non | Non par défaut |
| Client B | Non | Non | Non | SELECT | Non par défaut |
| staff_roles | Non | Non | Non | Non | Non par Data API |
| Toute écriture directe | Non | Non | Non | Non | Non |
Les droits internes de gestion seront ajoutés par opérations étroites, testées et auditées. Aucun accès implicite admin ou service_role dans le navigateur.

## Auth SSR et local
1. Choisir une seule application exécutable avant intégration : le template Ambaz adapté doit être réconcilié avec le socle racine (actuellement deux manifestes et lockfiles). Décision ADR requise ; ne pas dupliquer clients Supabase dans deux applications.
2. Vérifier versions du CLI, Docker, Node et des SDK ; créer environnement local isolé. Ne pas lier un projet cloud. Utiliser supabase migration new seulement après vérification CLI. Le fichier docs/drafts/DEV-03-identity.sql est une proposition, pas une migration à appliquer.
3. Configurer les URLs locales et les clés publiques via .env.local ignoré, .env.example avec placeholders ; jamais de secret privilégié dans NEXT_PUBLIC_.
4. Implémenter SSR selon les docs de la version installée, vérification de l'identité côté serveur, contrôle de membership et rôle à chaque accès ; cache privé désactivé. Auth UI Ambaz existante (LoginPageContent, RegisterPageContent, ResetPasswordPageContent) à réutiliser, pas de nouveaux composants visuels.
5. Aucun e-mail réel, compte réel ou envoi SMS avant validation. Créer comptes fictifs A/B et rôles en local, tests positifs/négatifs via Data API avec JWT réels, puis tests serveur et navigateur. Prévoir révocation, MFA pour personnel et processus d'invitation avant activation.

## Sécurité et références
RLS et grants explicites pour chaque table publique ; tables privées non exposées ; pas de SECURITY DEFINER dans ce brouillon, pas de user_metadata comme source d'autorisation, pas de mutation directe. Le service privilégié et les droits de provisionnement seront conçus séparément. Revoir la rétention et suppression Auth : le draft refuse une suppression si un membership ou rôle dépend du profil, aucune purge destructive implicite. Références officielles consultées 2026-12-10 :
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/api/securing-your-api
- https://supabase.com/docs/guides/auth/server-side/nextjs
Le changelog Supabase Markdown et HTML n'a pas pu être ouvert ; vérifier changements de version avant implémentation SDK/CLI. Aucun test SQL exécuté ici : psql, Docker et Supabase CLI absents du conteneur de travail.
