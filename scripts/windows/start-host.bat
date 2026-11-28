@echo off
REM ============================================================================
REM Scalably Design Playground - Windows 24/7 Host Auto-Start Combo
REM Put a shortcut to this file in shell:startup (or Windows Task Scheduler)
REM ============================================================================
cd /d "%~dp0..\.."
set "REPO_ROOT=%CD%"

echo.
echo ==========================================
echo   Scalably Host Auto-Start (Windows)
echo ==========================================
echo Repo: %REPO_ROOT%
echo.

if not exist "node_modules\" (
  echo [Init] Installing dependencies...
  call npm install
)

REM 1. Start Studio + Vite (:5173) in an auto-restarting loop window
start "Scalably Studio Server" /min cmd /c "cd /d ""%REPO_ROOT%"" && :loop && call npm start && timeout /t 3 >nul && goto loop"
echo [OK] Started Scalably Studio Server (http://localhost:5173/)

REM 2. Start Figma Desktop if not already running
tasklist /FI "IMAGENAME eq Figma.exe" 2>NUL | find /I "Figma.exe" >NUL
if errorlevel 1 (
  if exist "%LocalAppData%\Figma\Figma.exe" (
    echo [Init] Launching Figma Desktop...
    start "" "%LocalAppData%\Figma\Figma.exe"
  ) else (
    echo [Warn] Figma.exe not found at %LocalAppData%\Figma\Figma.exe
  )
) else (
  echo [OK] Figma Desktop is already running.
)

REM 3. Wait for Figma canvas to load and trigger Ctrl+Alt+P (Run Last Plugin = Import)
echo [Init] Waiting for Figma to load and opening Import plugin...
powershell -NoProfile -ExecutionPolicy Bypass -File "%REPO_ROOT%\scripts\windows\open-figma-plugin.ps1"

echo.
echo [Done] Host combo is up!
echo   - Studio: http://localhost:5173/
echo   - Figma Plugin: triggered via Ctrl+Alt+P
echo.
