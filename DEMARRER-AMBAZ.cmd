@echo off
setlocal
set "APP_DIR=%~dp0ambaz-nextjs-v2-[Updated]"
if not exist "%APP_DIR%\src\features\grocery-shop\components\SupplyHero.tsx" (
  echo Cette copie ne contient pas la refonte RC2. Mettre a jour la branche rc1-design-integration.
  echo Repertoire : %~dp0
  pause
  exit /b 1
)
cd /d "%APP_DIR%" || exit /b 1
where node >nul 2>nul || (
  echo Node.js 24 LTS est requis.
  pause
  exit /b 1
)
node -e "if (Number(process.versions.node.split('.')[0]) !== 24) process.exit(1)" || (
  echo Utiliser Node.js 24 LTS.
  pause
  exit /b 1
)
if /i "%~1"=="--reinstall" goto install
node scripts/install-state.mjs check
if errorlevel 1 goto install
echo Dependances deja installees et lockfile inchange.
goto start
:install
echo Installation des dependances verrouillees...
call npm ci --no-audit --no-fund --loglevel info
if errorlevel 1 goto failed
node scripts/install-state.mjs mark
if errorlevel 1 goto failed
:start
echo Repertoire : %CD%
for /f %%H in ('git rev-parse --short HEAD 2^>nul') do echo Commit : %%H
echo Accueil MASSASSI-AGRO : http://127.0.0.1:3000/
call npm run dev -- --hostname 127.0.0.1 --port 3000
if errorlevel 1 goto failed
exit /b 0
:failed
echo Le demarrage a echoue. Verifier les messages ci-dessus.
pause
exit /b 1
