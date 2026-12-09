# ADR-001 — Choix du socle
Date : 2026-12-09 | Statut : ACCEPTÉ POUR INITIALISATION DEV-01 (GO PO 2026-12-09)

Décision recommandée : Next.js App Router, TypeScript strict, Node 24 LTS, pnpm, PostgreSQL et Supabase pour identité et données ; PWA progressive. Un monolithe modulaire. Voir ARCHITECTURE-V1.md pour alternative Django/PostgreSQL et contraintes.
Motifs : une seule application, réutilisation des compétences JS/TS, SQL relationnel et transactionnel, parcours mobile, séparation logique sans orchestration distribuée. Contreparties : discipline SSR/RLS, dépendance Auth fournisseur, coûts à surveiller, plan de portabilité et sauvegardes.
Ne pas présumer la version patch, le plan gratuit, la disponibilité d'une région ou un prix. En DEV-01, résoudre versions stables supportées et compatibles, vérifier advisories, épingler runtime et lockfile avant build. Hébergement, plan cloud, UI, canaux de notification et budget à arbitrer ; aucun compte cloud créé.
Décisions requises : validation stack/MVP, approche commande/confirmation, conditions d'installation locale, confidentialité du dépôt avant toute donnée sensible. Les règles métier détaillées peuvent rester ouvertes jusqu'au lot concerné mais bloquent toute implémentation qui en dépend.

## Mise en œuvre DEV-01
Socle autorisé ; Supabase non connecté. MVP et règles commerciales restent à valider. Audit Windows non réalisé. Tests natifs Node pour le bootstrap, Vitest/Playwright reportés.
