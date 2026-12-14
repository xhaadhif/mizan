@echo off
echo Stopping Mizan background sync server...
python -c "import urllib.request; urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8765/api/shutdown', method='POST'), timeout=2)" 2>nul
if errorlevel 1 (
    echo Mizan server was not running.
) else (
    echo Mizan server stopped cleanly.
)
timeout /t 2 >nul
