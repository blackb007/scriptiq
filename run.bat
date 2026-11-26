@echo off
setlocal enabledelayedexpansion
title ScriptIQ Omniverse - Universal Multilingual HCR Launcher
color 0B

echo =========================================================================
echo       ScriptIQ Omniverse - Universal Multilingual HCR Studio
echo        Handwritten Character, Alphabet, Digit & Word Recognition
echo =========================================================================
echo.

cd /d "%~dp0"

:: 1. Detect Python
set "PYTHON_CMD="
where python >nul 2>&1 && set "PYTHON_CMD=python"
if not defined PYTHON_CMD (
    where py >nul 2>&1 && set "PYTHON_CMD=py"
)

if not defined PYTHON_CMD (
    echo [ERROR] Python was not detected in your PATH!
    echo Please install Python 3.10, 3.11, 3.12, or 3.13 from https://www.python.org/downloads/
    echo Make sure to check "Add Python to PATH" during installation.
    echo.
    pause
    exit /b 1
)

echo [*] Detected Python command: %PYTHON_CMD%
%PYTHON_CMD% --version
echo.

:: 2. Optional Virtual Environment
if not exist "venv\" (
    echo [*] Creating virtual environment (venv)...
    %PYTHON_CMD% -m venv venv
    if errorlevel 1 (
        echo [!] Could not create virtual environment. Falling back to system Python.
    )
)

if exist "venv\Scripts\python.exe" (
    set "RUNNER=venv\Scripts\python.exe"
    set "PIPRUNNER=venv\Scripts\pip.exe"
    echo [*] Using virtual environment: venv\Scripts\python.exe
) else (
    set "RUNNER=%PYTHON_CMD%"
    set "PIPRUNNER=%PYTHON_CMD% -m pip"
    echo [*] Using global Python interpreter.
)
echo.

:: 3. Check and Install Dependencies
echo [*] Checking required dependencies...
%PIPRUNNER% install -r requirements.txt --quiet --disable-pip-version-check
if errorlevel 1 (
    echo [!] Warning: Some dependencies could not be verified automatically.
    echo Attempting to proceed with server startup...
) else (
    echo [*] Dependencies are up to date!
)
echo.

:: 4. Start Server
echo =========================================================================
echo   Starting ScriptIQ Omniverse Web Server on http://localhost:5000
echo   Press CTRL+C anytime to stop the server.
echo =========================================================================
echo.

:: Launch default web browser after 2 seconds in background
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:5000"

:: Start Flask app
%RUNNER% app.py

pause
