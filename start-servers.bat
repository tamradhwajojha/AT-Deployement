@echo off
echo Starting Backend Server...
cd "C:\Magnetic Field\Testing_project\v1\backend"
start "Backend Server" cmd /k "npm start"

echo Waiting 3 seconds...
timeout /t 3 /nobreak > nul

echo Starting Frontend Server...
cd "C:\Magnetic Field\Testing_project\v1\Frontend"
start "Frontend Server" cmd /k "npm run dev"

echo Both servers are starting...
echo Backend: http://localhost:3002
echo Frontend: http://localhost:5173
pause
