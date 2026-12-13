@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Se requiere Node.js. Recomendamos la version 26.
  pause
  exit /b 1
)
if not exist "dist\index.html" (
  if not exist "node_modules\.bin\vite.cmd" (
    echo Falta la compilacion. Instala las dependencias con npm.cmd ci y ejecuta npm.cmd run build.
    pause
    exit /b 1
  )
  call npm.cmd run build
  if errorlevel 1 (
    echo Fallo la compilacion. Revisa los mensajes anteriores.
    pause
    exit /b 1
  )
)
if /i "%~1"=="prueba" (
  node.exe tools\browser-qa.mjs --open
) else (
  node.exe tools\serve.mjs --open
)
if errorlevel 1 pause
