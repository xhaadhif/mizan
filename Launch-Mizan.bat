@echo off
cd /d "%~dp0"
if exist "%~dp0Mizan.exe" (
    start "" "%~dp0Mizan.exe"
    exit /b 0
)
start "" pythonw "%~dp0pc\launch_mizan.pyw"
if errorlevel 1 (
    start "" python "%~dp0pc\launch_mizan.pyw"
)
