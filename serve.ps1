# Filmix · servidor local
# Uso: .\serve.ps1 [-Port 8080]
param(
  [int]$Port = 8080
)

$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
  Write-Host "No se encontró python. Instala Python 3 o usa cualquier servidor estático." -ForegroundColor Red
  exit 1
}

Write-Host "Filmix en http://localhost:$Port" -ForegroundColor Green
Write-Host "Ctrl+C para detener." -ForegroundColor DarkGray
python -m http.server $Port
