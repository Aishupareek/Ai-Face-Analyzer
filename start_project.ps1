# ==============================================================================
# AI Face Analyzer (SkinSense) - All-in-One Startup Script
# Starts both Backend (FastAPI on port 8000) and Frontend (Vite on port 5173)
# ==============================================================================

Write-Host ""
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "  Starting AI Face Analyzer (SkinSense) Full-Stack Application    " -ForegroundColor Magenta
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host ""

$projectRoot = $PSScriptRoot
if (-not $projectRoot) {
    $projectRoot = Get-Location
}

# 1. Start Backend in a dedicated window
Write-Host "[1/2] Launching FastAPI Backend (http://127.0.0.1:8000)..." -ForegroundColor Yellow
$backendCmd = "cd '$projectRoot\backend'; & '$projectRoot\.venv\Scripts\python.exe' -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendCmd

# 2. Start Frontend in a dedicated window
Write-Host "[2/2] Launching Vite Frontend (http://localhost:5173)..." -ForegroundColor Yellow
$frontendCmd = "cd '$projectRoot\frontend'; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendCmd

# 3. Wait briefly and open in browser
Start-Sleep -Seconds 2
Write-Host ""
Write-Host "==================================================================" -ForegroundColor Green
Write-Host "  Application services are running! Opening browser...            " -ForegroundColor Green
Write-Host "==================================================================" -ForegroundColor Green
Write-Host ""
Write-Host "  • Frontend Web App:  http://localhost:5173" -ForegroundColor Cyan
Write-Host "  • Backend REST API:  http://127.0.0.1:8000" -ForegroundColor Cyan
Write-Host "  • API Documentation: http://127.0.0.1:8000/docs" -ForegroundColor Cyan
Write-Host ""

Start-Process "http://localhost:5173"
