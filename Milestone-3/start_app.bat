@echo off
echo Starting Emotion Detection Music App...
echo.

echo Starting Backend API...
start "Backend API" cmd /k "cd backend && venv\Scripts\activate && python main.py"

timeout /t 3 /nobreak > nul

echo Starting Frontend App...
start "Frontend App" cmd /k "cd frontend && npm start"

echo.
echo Both services are starting...
echo Backend API: http://localhost:8000
echo Frontend App: http://localhost:3000
echo.
echo Press any key to exit...
pause > nul
