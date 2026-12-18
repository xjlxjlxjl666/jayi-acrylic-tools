<#
.SYNOPSIS
    Build the standalone Windows .exe for the desktop (Python + tkinter) build.

.DESCRIPTION
    Installs PyInstaller if needed, then packages app.py into a single windowed executable
    in .\dist\AcrylicTradeToolkit.exe.

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File .\build_exe.ps1
#>

$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

Write-Host 'Installing build dependencies...'
python -m pip install --upgrade pip | Out-Null
python -m pip install -r requirements.txt

Write-Host 'Building executable...'
python -m PyInstaller `
    --noconfirm `
    --clean `
    --onefile `
    --windowed `
    --name 'AcrylicTradeToolkit' `
    app.py

Write-Host ''
Write-Host "Done: $PSScriptRoot\dist\AcrylicTradeToolkit.exe"
