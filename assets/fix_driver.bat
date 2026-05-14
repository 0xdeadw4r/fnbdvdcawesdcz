@echo off
:: Check for Admin privileges
>nul 2>&1 "%SYSTEMROOT%\system32\cacls.exe" "%SYSTEMROOT%\system32\config\system"

if '%errorlevel%' NEQ '0' (
    echo [!] Requesting Administrative Privileges...
    goto UACPrompt
) else ( goto gotAdmin )

:UACPrompt
    echo Set UAC = CreateObject^("Shell.Application"^) > "%temp%\getadmin.vbs"
    echo UAC.ShellExecute "%~s0", "", "", "runas", 1 >> "%temp%\getadmin.vbs"
    "%temp%\getadmin.vbs"
    exit /B

:gotAdmin
    if exist "%temp%\getadmin.vbs" ( del "%temp%\getadmin.vbs" )
    pushd "%CD%"

echo ======================================================
echo           TejScan Driver Fix Utility
echo ======================================================
echo.
echo [+] Enabling Test Signing mode...
bcdedit /set testsigning on
if %errorlevel% neq 0 (
    echo.
    echo [!] ERROR: Failed to enable Test Signing.
    echo [!] Make sure "Secure Boot" is DISABLED in your BIOS.
    echo.
    pause
    exit /B
)

echo.
echo [+] SUCCESS: Test Signing has been enabled.
echo.
echo [!] IMPORTANT: You MUST RESTART your computer for changes to take effect.
echo.
set /p choice=Would you like to restart your computer now? (Y/N): 
if /i "%choice%"=="Y" (
    echo [+] Restarting in 5 seconds...
    shutdown /r /t 5
) else (
    echo.
    echo [+] Please remember to restart manually before running TejScan.
    pause
)
