@echo off
echo.
echo  Mizan — Allow Private Home Wi-Fi Sync (Port 8765)
echo  This adds a Private-network-only Windows Firewall rule so your
echo  Android phone can sync with Mizan over your home Wi-Fi.
echo.
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo Requesting Administrator permission for Windows Firewall rule...
    powershell -Command "Start-Process '%~f0' -Verb RunAs"
    exit /b
)
netsh advfirewall firewall delete rule name="Mizan Local Wi-Fi Sync" >nul 2>&1
netsh advfirewall firewall add rule name="Mizan Local Wi-Fi Sync" dir=in action=allow protocol=TCP localport=8765 profile=private
if %errorlevel% equ 0 (
    echo.
    echo  SUCCESS! Port 8765 is now open on Private Home Wi-Fi only.
) else (
    echo.
    echo  Failed to add firewall rule.
)
echo.
pause
