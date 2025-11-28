# DELO Platform - PowerShell запуск
# Запуск: .\start-all.ps1

Write-Host "====================================" -ForegroundColor Cyan
Write-Host "   DELO Platform - Запуск" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

# Проверка Node.js
try {
    $nodeVersion = node --version
    Write-Host "Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "[ОШИБКА] Node.js не найден! Установите Node.js 20+" -ForegroundColor Red
    exit 1
}

$npmVersion = npm --version
Write-Host "npm: $npmVersion" -ForegroundColor Green
Write-Host ""

# Проверка и установка зависимостей
if (-not (Test-Path "node_modules")) {
    Write-Host "[INFO] Установка зависимостей frontend..." -ForegroundColor Yellow
    npm install
}

if (-not (Test-Path "backend\node_modules")) {
    Write-Host "[INFO] Установка зависимостей backend..." -ForegroundColor Yellow
    Push-Location backend
    npm install
    Pop-Location
}

Write-Host ""
Write-Host "====================================" -ForegroundColor Cyan
Write-Host "   Запуск серверов" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

# Запуск backend
Write-Host "[INFO] Запуск Backend (порт 8000)..." -ForegroundColor Yellow
$backendJob = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm run dev" -PassThru

# Задержка для запуска backend
Start-Sleep -Seconds 3

# Запуск frontend
Write-Host "[INFO] Запуск Frontend (порт 5000)..." -ForegroundColor Yellow
$frontendJob = Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev" -PassThru

Write-Host ""
Write-Host "====================================" -ForegroundColor Green
Write-Host "   Серверы запущены!" -ForegroundColor Green
Write-Host "====================================" -ForegroundColor Green
Write-Host ""
Write-Host "Frontend: http://localhost:5000" -ForegroundColor Cyan
Write-Host "Backend:  http://localhost:8000" -ForegroundColor Cyan
Write-Host "API Docs: http://localhost:8000/api/docs" -ForegroundColor Cyan
Write-Host ""
Write-Host "Для остановки закройте окна терминалов или нажмите Ctrl+C" -ForegroundColor Gray
