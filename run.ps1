# ScriptIQ Omniverse - PowerShell 1-Click Launcher
# For Windows 11 / Windows 10

Write-Host "=========================================================================" -ForegroundColor Cyan
Write-Host "      ScriptIQ Omniverse - Universal Multilingual HCR Studio" -ForegroundColor White
Write-Host "       Handwritten Character, Alphabet, Digit & Word Recognition" -ForegroundColor Cyan
Write-Host "=========================================================================" -ForegroundColor Cyan
Write-Host ""

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ScriptDir

# 1. Detect Python
$PythonCmd = $null
if (Get-Command python -ErrorAction SilentlyContinue) {
    $PythonCmd = "python"
} elseif (Get-Command py -ErrorAction SilentlyContinue) {
    $PythonCmd = "py"
}

if (-not $PythonCmd) {
    Write-Host "[ERROR] Python was not found on your system." -ForegroundColor Red
    Write-Host "Please install Python 3.10+ from https://www.python.org/downloads/ and ensure 'Add Python to PATH' is checked." -ForegroundColor Yellow
    Read-Host "Press Enter to exit..."
    exit 1
}

Write-Host "[*] Detected Python: $PythonCmd ($(& $PythonCmd --version))" -ForegroundColor Green

# 2. Virtual Environment
if (-not (Test-Path "venv")) {
    Write-Host "[*] Creating virtual environment (venv)..." -ForegroundColor Yellow
    & $PythonCmd -m venv venv
}

$Runner = if (Test-Path "venv\Scripts\python.exe") { "venv\Scripts\python.exe" } else { $PythonCmd }
$PipRunner = if (Test-Path "venv\Scripts\pip.exe") { "venv\Scripts\pip.exe" } else { "$PythonCmd -m pip" }

Write-Host "[*] Installing/Verifying dependencies from requirements.txt..." -ForegroundColor Yellow
& $Runner -m pip install -r requirements.txt --quiet --disable-pip-version-check

Write-Host ""
Write-Host "=========================================================================" -ForegroundColor Green
Write-Host "  Starting ScriptIQ Omniverse Web Server on http://localhost:5000" -ForegroundColor White
Write-Host "  Opening default browser..." -ForegroundColor Cyan
Write-Host "  Press CTRL+C anytime to stop the server." -ForegroundColor Yellow
Write-Host "=========================================================================" -ForegroundColor Green
Write-Host ""

# Launch browser after 2 seconds
Start-Job -ScriptBlock {
    Start-Sleep -Seconds 2
    Start-Process "http://localhost:5000"
} | Out-Null

# Run Flask application
& $Runner app.py
