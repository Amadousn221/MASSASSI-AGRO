@echo off
setlocal
cd /d "%~dp0ambaz-nextjs-v2-[Updated]" || exit /b 1
where node >nul 2>nul || (
  echo Node.js 24 LTS est requis.
  exit /b 1
)
node -e "if (Number(process.versions.node.split('.')[0]) !== 24) process.exit(1)" || (
  echo Utiliser Node.js 24 LTS.
  exit /b 1
)
call npm ci
if errorlevel 1 exit /b 1
echo Application Ambaz : http://127.0.0.1:3000
call npm run dev -- --hostname 127.0.0.1
exit /b %errorlevel%
