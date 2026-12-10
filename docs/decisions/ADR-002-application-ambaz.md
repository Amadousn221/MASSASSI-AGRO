# ADR-002 — Application cible Ambaz et convergence du socle
Date : 2026-12-10 | Statut : ACCEPTÉ POUR DEV-03 (GO PO 2026-12-10). Convergence définitive à vérifier avant retrait du socle historique.

## Constat
Le dépôt contient deux applications Next.js indépendantes. La racine (pnpm) est le socle technique DEV-01 et possède les contrôles de qualité, mais ne contient pas l'interface retenue. Le dossier ambaz-nextjs-v2-[Updated] (npm) contient le template adapté, ses composants, ses routes et sa CI propre. Le PO demande explicitement de réutiliser Ambaz sans recréer les composants. La branche dev-02-minimal reste archivée.

## Décision proposée
Faire de l'application Ambaz existante l'unique application produit. Pour les développements en cours et la recette locale, l'exécuter directement dans son dossier avec npm ci et le package-lock.json sécurisé. Ne pas déplacer les milliers de fichiers du template pendant DEV-02 ni copier ses composants dans la racine. Le socle racine reste temporairement un contrôle de référence, pas une seconde boutique à maintenir.

Avant intégration fonctionnelle de DEV-03, transférer vers l'application cible les exigences utiles de DEV-01 (runtime épinglé, démarrage loopback, route santé, validation stricte, tests, garde secrets, CI, en-têtes, configuration environnement). Établir un inventaire et un plan de rollback, puis décider avec le PO si l'application reste dans son sous-dossier ou est déplacée à la racine. Ne retirer l'ancien socle qu'après validation du diff et des contrôles équivalents. npm est le gestionnaire provisoire de l'application Ambaz, car son lockfile exact a déjà été testé ; aucune conversion pnpm sans une recette dédiée. À terme un seul manifeste, un seul lockfile applicatif et une seule CI de livraison.

## Frontières
Les nouveaux services domaine, accès SQL, tests et fichiers de configuration sont autorisés ; les composants visuels doivent provenir du template existant. Les routes des autres boutiques de démonstration ne doivent pas être exposées en production ; prévoir un inventaire/isolement des routes et APIs ainsi que des assets non nécessaires sans destruction arbitraire de la source. L'authentification et Supabase seront intégrés seulement dans l'application cible. Aucun service cloud, dépense, déploiement ou changement de main autorisé par cet ADR.

## Critères de convergence
- Démarrage local du vrai Ambaz, npm ci reproductible, build et tests.
- Contrôles DEV-01 transférés ou équivalents vérifiés.
- Inventaire des routes publiques/privées/admin et tests de refus.
- Vérification des licences, secrets, données fictives, accès réseau et configuration.
- CI verte sur l'application cible ; une seule source de vérité produit.
- Validation du PO ; ne pas présenter la proposition comme une clôture DEV-02.

Décision d'exécution : conserver Ambaz dans son dossier actuel, éviter le déplacement et la duplication de composants. Supabase versionné à la racine du dépôt, application et SDK dans Ambaz uniquement ; socle historique non supprimé. npm ci reste le mode reproductible du template.
