# Architecture V1
Statut : PROPOSÉ | 2026-12-09

## Comparaison
| Critère | Next.js + PostgreSQL/Supabase | Django + PostgreSQL |
|---|---|---|
| UI/PWA | React et rendu serveur dans une application | Templates ou front séparé, PWA à assembler |
| Identité | Auth gérée, cookies SSR, RLS + contrôles serveur | Auth Django, permissions et filtrage à concevoir |
| Opérations | Base gérée possible, dépendance fournisseur | Plus de maîtrise, exploitation serveur/base à organiser |
| Portabilité | PostgreSQL portable ; Auth/Storage demandent plan de migration | PostgreSQL portable ; hébergement adaptable |
| Maintenance | Un langage front/serveur, vigilance cache/session | Python et JS, admin natif utile |
| Coût | Dépend des offres, trafic, base et sauvegardes | Dépend de l'hébergement, des backups et du temps d'exploitation |
| Verdict | Recommandé pour MVP, sous validation | Alternative si maîtrise opérationnelle Python privilégiée |

Aucun tarif ni version exacte non vérifiée n'est retenu. La documentation Next.js indique Node >=20.9 ; choisir Node 24 LTS avec correctif supporté, épingler Next.js/React/TS/pnpm après vérification du registre, compatibilité et avis de sécurité en DEV-01. Aucun abonnement créé.

## Structure
```mermaid
flowchart TD
  A[Site public] --> D[Application Next.js]
  B[PWA client] --> D
  C[Back-office] --> D
  D --> E[Services métier et autorisations]
  E --> F[PostgreSQL]
  E --> G[Supabase Auth]
  E --> H[Stockage privé si nécessaire]
```
Une application, une base, séparation fonctionnelle. Routes publiques, client et administration avec layouts distincts. Services métier indépendants du rendu, accès données encapsulé. Les mutations passent par serveur et transactions DB ; pas de confiance dans les prix, rôles ou totaux du navigateur.

```text
src/app/(public)/
src/app/(client)/
src/app/(admin)/
src/features/{identity,catalog,orders,procurement,fulfillment,billing}/
src/components/
src/lib/
tests/
docs/
supabase/migrations/ (si retenu)
```
Les groupes de routes ne sont pas des protections ; chaque accès sensible vérifie session et permission. Réutiliser les composants sans dépendances circulaires ; tests de frontières de modules.

## Environnements
Local sans secrets de production, base de test isolée ; recette séparée avec données synthétiques ; production distincte, secrets côté serveur, migrations approuvées, sauvegarde/restauration, journaux expurgés, monitoring et rollback. Vercel/Hostinger ou autre hébergeur à arbitrer après devis, région, protection, limites et capacité. Aucun déploiement dans DEV-00.

## PWA et UX
Manifest et icônes ; installation sur appareils cibles ; cache uniquement ressources publiques versionnées, navigation privée network-only, purge à déconnexion, bannière offline, brouillon local non sensible si autorisé. Commandes envoyées explicitement en ligne avec idempotence. Budget initial proposé : LCP <=2,5 s sur scénario mobile représentatif à définir, CLS <=0,1, mesurer et ajuster. UI légère, français, mobile-first, pas de framework UI lourd sans justification.

## Qualité
Node LTS, pnpm unique, lockfile ; TS strict ; ESLint et format ; Vitest ou équivalent pour services, Playwright pour parcours, tests SQL/RLS à partir de DEV-03. Script verify en DEV-01. CI install frozen, typecheck, lint, test, build ; pas de déploiement automatique.

## Références officielles consultées le 2026-12-09
- https://nextjs.org/docs/app/getting-started/installation
- https://nodejs.org/en/about/previous-releases
- https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
- https://supabase.com/docs/guides/auth/server-side
- https://supabase.com/docs/guides/database/postgres/row-level-security
Changelog Markdown Supabase inaccessible via recherche ; vérifier les changements de versions avant installation. Tarifs et versions correctives restent non validés.
