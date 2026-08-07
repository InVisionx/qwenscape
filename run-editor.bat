@echo off
echo Starting World Editor...
echo.

REM Check if node_modules exists, if not install dependencies
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    echo.
)

echo Starting Vite development server for Editor...
echo.
echo Access the editor at: http://localhost:5173/editor/
echo.

start cmd /k "npm run dev --workspace=editor"

pause