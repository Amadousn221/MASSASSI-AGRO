# Recette Windows — MASSASSI-AGRO / DEV-03

## 1. Interface seule
Télécharger la branche dev-03-local, extraire dans un nouveau dossier (ne pas écraser une copie de travail). Node.js 24 requis. Double-cliquer DEMARRER-AMBAZ.cmd. Ouvrir http://127.0.0.1:3000. Sans configuration Auth, le formulaire reste désactivé. Ne pas lancer le prototype racine en parallèle.

## 2. Authentification locale (aucune base distante)
Prérequis : Docker Desktop démarré, Supabase CLI 3.1.0, Node 24. Utiliser un réseau de confiance, pare-feu entrant actif. Vérifier que les ports 54321–54324 et 3000 ne sont pas utilisés par un autre projet. Ne jamais arrêter les conteneurs d'un autre projet pour libérer un port. Depuis la racine :
```powershell
supabase --version
docker info
supabase start --help
supabase status --help
if (Test-Path 'supabase/.temp/project-ref') { throw 'Projet lié : arrêter la recette.' }
docker network inspect massassi-local-loopback
```
Si le réseau n'existe pas, le créer :
```powershell
docker network create -o "com.docker.network.bridge.host_binding_ipv4=127.0.0.1" massassi-local-loopback
```
Vérifier l'option avec docker network inspect, puis :
```powershell
supabase start --network-id massassi-local-loopback
docker ps --filter name=massassi-agro-local --format "{{.Names}} {{.Ports}}"
supabase migration list --local
```
Vérifier que chaque port publié est lié à 127.0.0.1 ou ::1, pas 0.0.0.0 ni [::]. Si ce n'est pas le cas, arrêter uniquement ce stack depuis la racine avec supabase stop et ne pas continuer. Ne pas utiliser db reset, stop --no-backup, link ou db push sur le poste. La recette CI utilise un stack jetable différent.

Ouvrir Studio http://127.0.0.1:54323. Dans Authentication > Users, créer deux utilisateurs fictifs, e-mails massassi-demo-a@example.invalid et massassi-demo-b@example.invalid, chacun avec un mot de passe fort différent choisi localement et e-mail confirmé. Ne pas utiliser un e-mail client réel. Dans SQL Editor de ce Studio local uniquement, exécuter le SQL ci-dessous. Il refuse les comptes déjà provisionnés, ne modifie aucun compte existant et crée deux entreprises distinctes. Vérifier l'adresse du Studio avant exécution.
```sql
begin;
do $demo$
declare
  ua uuid;
  ub uuid;
  ca uuid;
  cb uuid;
begin
  select id into strict ua from auth.users where email='massassi-demo-a@example.invalid';
  select id into strict ub from auth.users where email='massassi-demo-b@example.invalid';
  if ua=ub or exists(select 1 from public.profiles where id in (ua,ub)) then
    raise exception 'Comptes déjà provisionnés : aucune modification';
  end if;
  insert into public.profiles(id,display_name,active)
    values (ua,'Démo A',true),(ub,'Démo B',true);
  insert into public.customers(business_name,segment,active)
    values ('Grossiste Démo A','grossiste',true) returning id into ca;
  insert into public.customers(business_name,segment,active)
    values ('Détaillant Démo B','revendeur_detaillant',true) returning id into cb;
  insert into public.customer_memberships(customer_id,user_id,active)
    values (ca,ua,true),(cb,ub,true);
end $demo$;
commit;
```

Depuis la racine, lire uniquement la clé publishable locale dans la sortie de supabase status -o json (PUBLISHABLE_KEY, préfixe sb_publishable_). Ne pas partager la sortie complète. Copier ambaz-nextjs-v2-[Updated]/.env.example vers .env.local dans ce même dossier sans écraser un fichier existant. Renseigner SUPABASE_LOCAL_PUBLISHABLE_KEY avec cette clé locale, conserver SUPABASE_LOCAL_URL=http://127.0.0.1:54321 et MASSASSI_LOCAL_APP_ORIGIN=http://127.0.0.1:3000. Ne jamais mettre SERVICE_ROLE_KEY, SECRET_KEY ou mot de passe dans ce fichier. Relancer DEMARRER-AMBAZ.cmd.

## 3. Scénarios
- http://127.0.0.1:3000/login : A voit uniquement Grossiste Démo A.
- Fenêtre privée distincte : B voit uniquement Détaillant Démo B.
- Recharger chaque page : session conservée.
- Se déconnecter, recharger : formulaire visible, aucune entreprise affichée.
- Mot de passe incorrect : refus ; inscription publique et récupération désactivées.
- Aucun vrai paiement ni commande ; catalogue toujours fictif.
- API session : sans cookie, 401 ; sans configuration, 503 ; réponses privées no-store.

## 4. Arrêt
Ctrl+C dans la console Next.js, puis supabase stop depuis la racine. Ne pas utiliser --no-backup. Garder les données locales. Cette procédure est documentée mais non vérifiée sur Windows physique ; les contrôles intégrés Linux/Chromium sont séparés. En cas d'erreur, partager seulement le message expurgé des clés, mots de passe et jetons.
