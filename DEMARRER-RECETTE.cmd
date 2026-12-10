@echo off
setlocal
powershell.exe -NoProfile -File "%~dp0scripts\demarrer-recette.ps1"
if errorlevel 1 (
  echo Recette interrompue. Lire le message ci-dessus.
  pause
  exit /b 1
)
