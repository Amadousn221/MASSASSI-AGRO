# MASSASSI-AGRO

## Démarrage local — DEV-01
Node.js 24 LTS (version de référence .node-version), pnpm 12.23.0. Aucun compte Supabase ni variable d'environnement nécessaire.

```powershell
node --version
pnpm --version
# Bootstrap uniquement si pnpm-lock.yaml absent :
pnpm install --no-frozen-lockfile
# Avec lockfile versionné : pnpm install --frozen-lockfile
pnpm dev
```
Ouvrir http://127.0.0.1:3000 ; santé : http://127.0.0.1:3000/api/health.
Vérification : pnpm verify (port 4317 libre pour smoke). Ne pas déclarer le lot validé avant lockfile versionné et CI verte. Voir CLAUDE.md, TASKS.md et docs/reports/DEV-01.md. Page provisoire, pas une boutique exploitable.
