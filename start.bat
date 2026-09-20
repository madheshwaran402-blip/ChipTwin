@echo off
echo Starting ChipTwin...
start "ChipTwin Backend" cmd /k "cd backend && node server.js"
timeout /t 2 /nobreak >nul
start "ChipTwin Frontend" cmd /k "cd frontend && npm run dev"
timeout /t 3 /nobreak >nul
start http://localhost:5173
echo ChipTwin is starting - two terminal windows opened.