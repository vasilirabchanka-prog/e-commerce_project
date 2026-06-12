@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion

set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
set "OS_BIN=c:\opensearch-3.6.0\bin"
set "BACKEND=%ROOT%\backup__shop-backend"
set "FRONTEND=%ROOT%\front-end"
set "OS_URL=http://localhost:9200"

echo.
echo ========================================
echo   E-commerce Project - startup
echo ========================================
echo.

if not exist "%BACKEND%\package.json" (
  echo ERROR: backend not found: %BACKEND%
  pause
  exit /b 1
)
if not exist "%FRONTEND%\package.json" (
  echo ERROR: frontend not found: %FRONTEND%
  pause
  exit /b 1
)

REM --- OpenSearch ---
powershell -NoProfile -Command "try { Invoke-WebRequest -Uri '%OS_URL%' -UseBasicParsing -TimeoutSec 2 | Out-Null; exit 0 } catch { exit 1 }" >nul 2>&1
if errorlevel 1 (
  if not exist "%OS_BIN%\opensearch.bat" (
    echo ERROR: opensearch.bat not found: %OS_BIN%\opensearch.bat
    pause
    exit /b 1
  )
  echo [1/3] Starting OpenSearch...
  start "OpenSearch" cmd /k "cd /d %OS_BIN% && opensearch.bat"
) else (
  echo [1/3] OpenSearch is already running.
)

echo [2/3] Waiting for OpenSearch at %OS_URL% ...
set /a tries=0
:wait_os
set /a tries+=1
if !tries! gtr 90 (
  echo ERROR: OpenSearch did not respond within 3 minutes.
  pause
  exit /b 1
)
powershell -NoProfile -Command "try { Invoke-WebRequest -Uri '%OS_URL%' -UseBasicParsing -TimeoutSec 3 | Out-Null; exit 0 } catch { exit 1 }" >nul 2>&1
if errorlevel 1 (
  echo        attempt !tries!/90 ...
  timeout /t 2 /nobreak >nul
  goto wait_os
)
echo        OpenSearch is ready.

REM --- Backend ---
echo [3/3] Starting backend and frontend...
start "Shop Backend" cmd /k "cd /d %BACKEND% && npm start"
timeout /t 2 /nobreak >nul
start "Shop Frontend" cmd /k "cd /d %FRONTEND% && npm run dev"

echo.
echo Done. Services are running in separate windows:
echo   OpenSearch : %OS_URL%
echo   Backend    : http://localhost:3000
echo   Frontend   : http://localhost:3050
echo.
echo Close this window or press any key to exit the launcher.
pause >nul
