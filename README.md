# MASSASSI-AGRO

## Démarrer l'application MASSASSI-AGRO basée sur Ambaz (DEV-02)

Depuis la racine du dépôt, avec Node.js 24 LTS :

```powershell
node --version
Set-Location -LiteralPath 'ambaz-nextjs-v2-[Updated]'
npm ci
npm run dev -- --hostname 127.0.0.1
```

Ouvrir http://127.0.0.1:3000 (redirection vers /home/grocery-shop). Le script Windows `DEMARRER-AMBAZ.cmd` à la racine installe les dépendances au premier lancement et réutilise une installation marquée si le manifeste, le lockfile, le runtime et les versions critiques sont inchangés. Pour forcer une réinstallation depuis cmd : `DEMARRER-AMBAZ.cmd --reinstall`. Les installations antérieures sans marqueur nécessitent une dernière installation propre. Le serveur écoute exclusivement sur 127.0.0.1:3000. Il ne déploie rien.

Catalogue : données fictives, pas de commande réelle. Authentification réelle locale disponible après configuration Supabase ; voir [recette Windows DEV-03](docs/quality/DEV-03-RECETTE-WINDOWS.md). Ne pas exposer ce serveur à Internet. Vérification dans le dossier Ambaz : `npm run build`, `node scripts/preview-smoke.mjs` et `npm run lint` ; la recette Chromium est disponible dans la CI Ambaz.

## Socle technique historique DEV-01

La racine contient encore l'application de référence DEV-01 (Node 24, pnpm 12.23.0, `pnpm install --frozen-lockfile`, `pnpm verify`). Elle n'est pas l'interface Ambaz et ne doit pas être lancée en même temps sur le port 3000. Les contrôles du socle sont séparés de ceux du template.

Voir `docs/decisions/ADR-002-application-ambaz.md` pour la proposition de convergence vers une seule application. DEV-03 sur dev-03-local : migration et Auth SSR locales ; aucun projet Supabase distant connecté. Voir CLAUDE.md, TASKS.md et docs/reports/DEV-02.md. Licence du template à vérifier avant mise en service ; finitions et règles métier en attente.

## Catalogue DEV-05
Sans configuration Supabase, l'interface reste en démonstration. Une configuration locale complète active automatiquement le catalogue Supabase, ou définir MASSASSI_CATALOGUE_MODE=supabase dans .env.local. En mode connecté, aucune référence fictive n'est utilisée en secours si la base est indisponible. Une base locale vierge ne contient pas de produits commerciaux : le catalogue sera vide tant que le référentiel n'est pas renseigné. Les fixtures de prix et produits utilisées en CI ne sont jamais injectées sur le poste. Aucune commande activée. Le mode demo explicite permet de revenir à l'aperçu du template uniquement pour la recette de design.
