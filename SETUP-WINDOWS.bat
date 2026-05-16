@echo off
echo ================================================
echo  SKT KAPDEWALA - Windows Setup Script
echo ================================================

echo.
echo [1/3] Setting up Frontend...
cd frontend
npm install --legacy-peer-deps
echo Frontend installed!
cd ..

echo.
echo [2/3] Setting up Admin Dashboard...
cd admin-dashboard
npm install --legacy-peer-deps
echo Admin installed!
cd ..

echo.
echo [3/3] Setup Complete!
echo.
echo To start the frontend:
echo   cd frontend
echo   npm run dev
echo   Open: http://localhost:3000
echo.
echo To start the admin:
echo   cd admin-dashboard
echo   npm run dev
echo   Open: http://localhost:3001
echo.
pause
