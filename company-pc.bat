@echo off
REM May cong ty (Windows): cai deps neu thieu + chay Studio
REM Cach dung: double-click file nay, hoac: company-pc.bat
cd /d "%~dp0"

echo.
echo ==========================================
echo   Scalably Design Playground - COMPANY PC
echo ==========================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [X] Chua co Node.js. Cai LTS tai https://nodejs.org roi mo CMD moi.
  pause
  exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
  echo [X] Chua co npm. Cai lai Node LTS.
  pause
  exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODEV=%%i
echo [OK] Node %NODEV%
echo.

if not exist "node_modules\" (
  echo -^> npm install ^(lan dau^)...
  call npm install
  echo.
) else (
  echo [OK] node_modules da co
  echo.
)

echo ------------------------------------------
echo  Sau khi Vite chay, designer mo:
echo    - Cung may:  http://localhost:5173
echo    - May khac:  dong Network ma Vite in ra
echo  Giu cua so nay MO khi team dang dung.
echo  Doc chi tiet: COMPANY_PC.md
echo ------------------------------------------
echo.

REM --host de may khac trong LAN vao duoc
call npm run dev -- --host

pause
