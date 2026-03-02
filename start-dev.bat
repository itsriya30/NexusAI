@echo off
echo Starting NexusAI Development Environment...
echo.

echo Starting Backend API on port 5000...
start "NexusAI Backend" cmd /k "cd backend && npm start"

echo Waiting for backend to start...
timeout /t 3 /nobreak > nul

echo Starting Frontend on port 3001...
start "NexusAI Frontend" cmd /k "cd nexusai && set PORT=3001 && npm start"

echo.
echo ✅ NexusAI is starting up!
echo 📡 Backend API: http://localhost:5000
echo 🌐 Frontend App: http://localhost:3001
echo.
echo Press any key to close this window...
pause > nul