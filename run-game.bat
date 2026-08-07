@echo off
echo Starting Game Client and Server...
echo.

REM Check if node_modules exists, if not install dependencies
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    echo.
)

echo Starting Vite development server for Game Client...
echo.
echo Access the game at: http://localhost:5173
echo.

start cmd /k "npm run dev --workspace=client"

pause