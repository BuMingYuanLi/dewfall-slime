@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  where python >nul 2>nul
  if errorlevel 1 (
    echo Install Node.js or Python 3 to start the local game.
    pause
    exit /b 1
  )
  start "" http://127.0.0.1:8765/
  python -m http.server 8765 --bind 127.0.0.1
  exit /b
)
node server.mjs --open
pause
