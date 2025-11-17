# ============================================
# Reshim Backend - Автоматическое развертывание на Windows Server
# ============================================
# Требования: PostgreSQL 14 уже установлен
# ============================================

# Запуск скрипта от имени администратора обязателен
#Requires -RunAsAdministrator

# Настройки (измените под свои нужды)
$CONFIG = @{
    # PostgreSQL настройки
    POSTGRES_PASSWORD = "Saifulla23"
    POSTGRES_USER = "postgres"
    DB_NAME = "reshim_production"
    DB_USER = "reshim_user"
    DB_PASSWORD = "Reshim2025SecurePassword!"  # Измените на свой пароль
    
    # Пути установки
    PROJECT_DIR = "C:\inetpub\reshim"
    BACKEND_DIR = "C:\inetpub\reshim\backend"
    BACKUP_DIR = "C:\Backups\reshim"
    POSTGRESQL_BIN = "C:\Program Files\PostgreSQL\14\bin"
    
    # Node.js версия
    NODE_VERSION = "20.11.0"
    
    # JWT настройки (будет сгенерирован)
    JWT_SECRET = ""
    
    # SMTP настройки (заполните своими)
    SMTP_HOST = "smtp.yandex.ru"
    SMTP_PORT = "465"
    SMTP_USER = "your-email@yandex.ru"
    SMTP_PASSWORD = "your-smtp-password"
    SMTP_FROM = "noreply@reshim.ru"
    
    # Домены
    API_BASE_URL = "https://api.reshim.ru"
    FRONTEND_URL = "https://reshim.ru"
    CORS_ORIGIN = "https://reshim.ru,https://www.reshim.ru"
}

# ============================================
# Функции
# ============================================

function Write-Step {
    param([string]$Message)
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "  $Message" -ForegroundColor Cyan
    Write-Host "========================================`n" -ForegroundColor Cyan
}

function Write-Success {
    param([string]$Message)
    Write-Host "✅ $Message" -ForegroundColor Green
}

function Write-Error {
    param([string]$Message)
    Write-Host "❌ $Message" -ForegroundColor Red
}

function Write-Info {
    param([string]$Message)
    Write-Host "ℹ️  $Message" -ForegroundColor Yellow
}

function Test-Administrator {
    $currentUser = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
    return $currentUser.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Test-CommandExists {
    param([string]$Command)
    try {
        if (Get-Command $Command -ErrorAction Stop) {
            return $true
        }
    }
    catch {
        return $false
    }
}

function Install-NodeJS {
    Write-Step "Установка Node.js"
    
    if (Test-CommandExists "node") {
        $nodeVersion = node --version
        Write-Success "Node.js уже установлен: $nodeVersion"
        return
    }
    
    Write-Info "Скачивание Node.js v$($CONFIG.NODE_VERSION)..."
    
    $nodeInstaller = "$env:TEMP\node-v$($CONFIG.NODE_VERSION)-x64.msi"
    $nodeUrl = "https://nodejs.org/dist/v$($CONFIG.NODE_VERSION)/node-v$($CONFIG.NODE_VERSION)-x64.msi"
    
    try {
        Invoke-WebRequest -Uri $nodeUrl -OutFile $nodeInstaller
        Write-Success "Node.js скачан"
        
        Write-Info "Установка Node.js (это может занять несколько минут)..."
        Start-Process msiexec.exe -ArgumentList "/i `"$nodeInstaller`" /quiet /norestart" -Wait
        
        # Обновляем PATH
        $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
        
        # Проверяем установку
        if (Test-CommandExists "node") {
            $nodeVersion = node --version
            $npmVersion = npm --version
            Write-Success "Node.js $nodeVersion установлен"
            Write-Success "npm $npmVersion установлен"
        } else {
            throw "Node.js не установлен корректно"
        }
        
        # Удаляем установщик
        Remove-Item $nodeInstaller -Force
    }
    catch {
        Write-Error "Ошибка при установке Node.js: $_"
        exit 1
    }
}

function Setup-PostgreSQL {
    Write-Step "Настройка PostgreSQL"
    
    # Добавляем PostgreSQL в PATH для текущей сессии
    $env:Path += ";$($CONFIG.POSTGRESQL_BIN)"
    
    # Проверяем доступность psql
    if (-not (Test-Path "$($CONFIG.POSTGRESQL_BIN)\psql.exe")) {
        Write-Error "PostgreSQL не найден в $($CONFIG.POSTGRESQL_BIN)"
        Write-Error "Убедитесь, что PostgreSQL 14 установлен"
        exit 1
    }
    
    Write-Success "PostgreSQL найден"
    
    # Устанавливаем переменную окружения для пароля
    $env:PGPASSWORD = $CONFIG.POSTGRES_PASSWORD
    
    # Создаем базу данных
    Write-Info "Создание базы данных $($CONFIG.DB_NAME)..."
    
    $sqlCommands = @"
-- Проверяем существование базы данных
SELECT 'CREATE DATABASE $($CONFIG.DB_NAME)' 
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = '$($CONFIG.DB_NAME)')\gexec

-- Создаем пользователя если не существует
DO `$`$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_user WHERE usename = '$($CONFIG.DB_USER)') THEN
        CREATE USER $($CONFIG.DB_USER) WITH ENCRYPTED PASSWORD '$($CONFIG.DB_PASSWORD)';
    END IF;
END
`$`$;

-- Выдаем права
GRANT ALL PRIVILEGES ON DATABASE $($CONFIG.DB_NAME) TO $($CONFIG.DB_USER);
"@
    
    try {
        $sqlCommands | & "$($CONFIG.POSTGRESQL_BIN)\psql.exe" -U $CONFIG.POSTGRES_USER -h localhost -p 5432 2>&1 | Out-Null
        Write-Success "База данных $($CONFIG.DB_NAME) создана"
        
        # Выдаем права на схему public
        $grantSchema = "GRANT ALL ON SCHEMA public TO $($CONFIG.DB_USER);"
        $grantSchema | & "$($CONFIG.POSTGRESQL_BIN)\psql.exe" -U $CONFIG.POSTGRES_USER -h localhost -p 5432 -d $CONFIG.DB_NAME 2>&1 | Out-Null
        Write-Success "Права на схему public выданы"
        
        # Проверяем подключение
        $env:PGPASSWORD = $CONFIG.DB_PASSWORD
        $testConnection = "SELECT 1;" | & "$($CONFIG.POSTGRESQL_BIN)\psql.exe" -U $CONFIG.DB_USER -h localhost -p 5432 -d $CONFIG.DB_NAME 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Подключение к БД успешно"
        } else {
            Write-Error "Не удалось подключиться к БД"
        }
    }
    catch {
        Write-Error "Ошибка при настройке PostgreSQL: $_"
        exit 1
    }
    finally {
        $env:PGPASSWORD = ""
    }
}

function Create-Directories {
    Write-Step "Создание структуры директорий"
    
    $directories = @(
        $CONFIG.PROJECT_DIR,
        $CONFIG.BACKEND_DIR,
        "$($CONFIG.BACKEND_DIR)\uploads",
        "$($CONFIG.BACKEND_DIR)\logs",
        $CONFIG.BACKUP_DIR,
        "$($CONFIG.BACKUP_DIR)\uploads"
    )
    
    foreach ($dir in $directories) {
        if (-not (Test-Path $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
            Write-Success "Создана директория: $dir"
        } else {
            Write-Info "Директория уже существует: $dir"
        }
    }
}

function Generate-JWTSecret {
    Write-Step "Генерация JWT Secret"
    
    # Проверяем наличие Node.js
    if (-not (Test-CommandExists "node")) {
        Write-Error "Node.js не найден. Невозможно сгенерировать JWT Secret"
        exit 1
    }
    
    $jwtScript = "console.log(require('crypto').randomBytes(64).toString('hex'))"
    $CONFIG.JWT_SECRET = node -e $jwtScript
    Write-Success "JWT Secret сгенерирован (64 байта)"
}

function Create-EnvFile {
    Write-Step "Создание .env файла"
    
    $envPath = "$($CONFIG.BACKEND_DIR)\.env"
    
    $envContent = @"
# ============================================
# RESHIM BACKEND - PRODUCTION ENVIRONMENT
# Автоматически сгенерирован: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
# ============================================

# ============================================
# ОСНОВНЫЕ НАСТРОЙКИ
# ============================================
NODE_ENV=production
PORT=8000

# ============================================
# DATABASE (PostgreSQL)
# ============================================
DATABASE_URL=postgresql://$($CONFIG.DB_USER):$($CONFIG.DB_PASSWORD)@localhost:5432/$($CONFIG.DB_NAME)

# Отдельные переменные (для совместимости)
PGHOST=localhost
PGPORT=5432
PGUSER=$($CONFIG.DB_USER)
PGPASSWORD=$($CONFIG.DB_PASSWORD)
PGDATABASE=$($CONFIG.DB_NAME)

# ============================================
# JWT AUTHENTICATION
# ============================================
JWT_SECRET=$($CONFIG.JWT_SECRET)
JWT_EXPIRES_IN=15m

# Refresh Token (7 дней)
REFRESH_TOKEN_EXPIRES_IN=7d

# ============================================
# EMAIL (SMTP)
# ============================================
SMTP_HOST=$($CONFIG.SMTP_HOST)
SMTP_PORT=$($CONFIG.SMTP_PORT)
SMTP_SECURE=true
SMTP_USER=$($CONFIG.SMTP_USER)
SMTP_PASSWORD=$($CONFIG.SMTP_PASSWORD)
SMTP_FROM=$($CONFIG.SMTP_FROM)

# ============================================
# FILE UPLOADS
# ============================================
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# ============================================
# CORS
# ============================================
CORS_ORIGIN=$($CONFIG.CORS_ORIGIN)

# ============================================
# RATE LIMITING
# ============================================
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# ============================================
# LOGGING
# ============================================
LOG_LEVEL=info
LOG_FILE=./logs/app.log

# ============================================
# URLs
# ============================================
API_BASE_URL=$($CONFIG.API_BASE_URL)
FRONTEND_URL=$($CONFIG.FRONTEND_URL)
"@
    
    try {
        $envContent | Out-File -FilePath $envPath -Encoding UTF8 -Force
        Write-Success ".env файл создан: $envPath"
        Write-Info "⚠️  ВАЖНО: Проверьте и обновите SMTP настройки в .env файле!"
    }
    catch {
        Write-Error "Ошибка при создании .env файла: $_"
        exit 1
    }
}

function Copy-BackendFiles {
    Write-Step "Копирование файлов backend"
    
    # Проверяем наличие папки backend в текущей директории
    if (Test-Path ".\backend") {
        Write-Info "Копирование файлов из .\backend в $($CONFIG.BACKEND_DIR)..."
        
        # Исключаем node_modules и .env при копировании
        $excludeItems = @("node_modules", ".env", "dist", "logs", "uploads")
        
        Get-ChildItem ".\backend" -Recurse | Where-Object {
            $item = $_
            $shouldExclude = $false
            foreach ($exclude in $excludeItems) {
                if ($item.FullName -like "*\$exclude\*" -or $item.Name -eq $exclude) {
                    $shouldExclude = $true
                    break
                }
            }
            -not $shouldExclude
        } | ForEach-Object {
            $targetPath = $_.FullName.Replace((Get-Location).Path + "\backend", $CONFIG.BACKEND_DIR)
            if ($_.PSIsContainer) {
                New-Item -ItemType Directory -Path $targetPath -Force | Out-Null
            } else {
                Copy-Item $_.FullName -Destination $targetPath -Force
            }
        }
        
        Write-Success "Файлы backend скопированы"
    } else {
        Write-Info "Папка .\backend не найдена"
        Write-Info "Убедитесь, что файлы backend уже находятся в $($CONFIG.BACKEND_DIR)"
    }
}

function Install-Dependencies {
    Write-Step "Установка зависимостей"
    
    if (-not (Test-Path "$($CONFIG.BACKEND_DIR)\package.json")) {
        Write-Error "package.json не найден в $($CONFIG.BACKEND_DIR)"
        Write-Error "Убедитесь, что файлы backend скопированы"
        exit 1
    }
    
    Push-Location $CONFIG.BACKEND_DIR
    
    try {
        Write-Info "Установка npm зависимостей (это может занять несколько минут)..."
        npm install --production 2>&1 | Out-Null
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Зависимости установлены"
        } else {
            throw "npm install завершился с ошибкой"
        }
    }
    catch {
        Write-Error "Ошибка при установке зависимостей: $_"
        Pop-Location
        exit 1
    }
    finally {
        Pop-Location
    }
}

function Install-PM2 {
    Write-Step "Установка PM2"
    
    if (Test-CommandExists "pm2") {
        Write-Success "PM2 уже установлен"
        return
    }
    
    try {
        Write-Info "Установка PM2 глобально..."
        npm install -g pm2 2>&1 | Out-Null
        
        if (Test-CommandExists "pm2") {
            Write-Success "PM2 установлен"
            
            Write-Info "Установка pm2-windows-startup..."
            npm install -g pm2-windows-startup 2>&1 | Out-Null
            
            Write-Info "Настройка автозапуска PM2..."
            pm2-startup install 2>&1 | Out-Null
            Write-Success "Автозапуск PM2 настроен"
        } else {
            throw "PM2 не установлен корректно"
        }
    }
    catch {
        Write-Error "Ошибка при установке PM2: $_"
        exit 1
    }
}

function Create-PM2Config {
    Write-Step "Создание конфигурации PM2"
    
    $pm2ConfigPath = "$($CONFIG.BACKEND_DIR)\ecosystem.config.js"
    
    $pm2Config = @"
module.exports = {
  apps: [{
    name: 'reshim-backend',
    script: 'src/server.ts',
    interpreter: 'node',
    interpreter_args: '--require ts-node/register',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 8000
    },
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_file: './logs/pm2-combined.log',
    time: true,
    max_memory_restart: '500M',
    autorestart: true,
    watch: false,
    max_restarts: 10,
    min_uptime: '10s'
  }]
};
"@
    
    try {
        $pm2Config | Out-File -FilePath $pm2ConfigPath -Encoding UTF8 -Force
        Write-Success "ecosystem.config.js создан"
    }
    catch {
        Write-Error "Ошибка при создании PM2 конфигурации: $_"
        exit 1
    }
}

function Run-DatabaseMigrations {
    Write-Step "Применение миграций базы данных"
    
    Push-Location $CONFIG.BACKEND_DIR
    
    try {
        # Проверяем наличие скрипта db:push
        $packageJson = Get-Content "package.json" | ConvertFrom-Json
        
        if ($packageJson.scripts."db:push") {
            Write-Info "Запуск db:push..."
            
            # Пробуем обычный push
            npm run db:push 2>&1 | Tee-Object -Variable output
            
            if ($LASTEXITCODE -ne 0) {
                Write-Info "Обычный db:push не удался, пробуем с --force..."
                npm run db:push -- --force 2>&1 | Tee-Object -Variable output
                
                if ($LASTEXITCODE -eq 0) {
                    Write-Success "Миграции применены (с --force)"
                } else {
                    Write-Error "Не удалось применить миграции"
                    Write-Info "Вывод: $output"
                }
            } else {
                Write-Success "Миграции применены"
            }
        } else {
            Write-Info "Скрипт db:push не найден, пропускаем миграции"
        }
    }
    catch {
        Write-Error "Ошибка при применении миграций: $_"
    }
    finally {
        Pop-Location
    }
}

function Start-Application {
    Write-Step "Запуск приложения через PM2"
    
    Push-Location $CONFIG.BACKEND_DIR
    
    try {
        # Останавливаем если уже запущено
        pm2 delete reshim-backend 2>&1 | Out-Null
        
        Write-Info "Запуск приложения..."
        pm2 start ecosystem.config.js 2>&1 | Out-Null
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Приложение запущено"
            
            # Сохраняем конфигурацию для автозапуска
            Write-Info "Сохранение конфигурации PM2..."
            pm2 save 2>&1 | Out-Null
            Write-Success "Конфигурация сохранена"
            
            # Показываем статус
            Start-Sleep -Seconds 3
            pm2 status
        } else {
            throw "Не удалось запустить приложение"
        }
    }
    catch {
        Write-Error "Ошибка при запуске приложения: $_"
        Write-Info "Проверьте логи: pm2 logs reshim-backend"
    }
    finally {
        Pop-Location
    }
}

function Create-BackupScript {
    Write-Step "Создание скрипта резервного копирования"
    
    $scriptsDir = "$($CONFIG.PROJECT_DIR)\scripts"
    if (-not (Test-Path $scriptsDir)) {
        New-Item -ItemType Directory -Path $scriptsDir -Force | Out-Null
    }
    
    $backupScriptPath = "$scriptsDir\backup.ps1"
    
    $backupScript = @"
# Скрипт резервного копирования Reshim
# Автоматически сгенерирован: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

`$backupDir = "$($CONFIG.BACKUP_DIR)"
`$timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
`$backupFile = "`$backupDir\reshim_`$timestamp.sql"

# Создаем директорию если не существует
New-Item -ItemType Directory -Path `$backupDir -Force | Out-Null

# PostgreSQL настройки
`$env:PGPASSWORD = "$($CONFIG.DB_PASSWORD)"

# Создаем backup
Write-Host "Создание резервной копии БД..." -ForegroundColor Cyan
& "$($CONFIG.POSTGRESQL_BIN)\pg_dump.exe" ``
  -U $($CONFIG.DB_USER) ``
  -h localhost ``
  -d $($CONFIG.DB_NAME) ``
  -F c ``
  -f `$backupFile

if (`$LASTEXITCODE -eq 0) {
    Write-Host "✅ Резервная копия создана: `$backupFile" -ForegroundColor Green
} else {
    Write-Host "❌ Ошибка при создании резервной копии" -ForegroundColor Red
    exit 1
}

# Удаляем старые бэкапы (старше 30 дней)
Get-ChildItem `$backupDir -Filter "*.sql" | 
  Where-Object {`$_.LastWriteTime -lt (Get-Date).AddDays(-30)} | 
  Remove-Item -Force

Write-Host "✅ Старые бэкапы удалены (>30 дней)" -ForegroundColor Green

# Очистка
`$env:PGPASSWORD = ""
"@
    
    try {
        $backupScript | Out-File -FilePath $backupScriptPath -Encoding UTF8 -Force
        Write-Success "Скрипт backup.ps1 создан: $backupScriptPath"
        Write-Info "Настройте Task Scheduler для автоматического запуска"
    }
    catch {
        Write-Error "Ошибка при создании скрипта резервного копирования: $_"
    }
}

function Show-Summary {
    Write-Host "`n" -NoNewline
    Write-Host "============================================" -ForegroundColor Green
    Write-Host "  🎉 РАЗВЕРТЫВАНИЕ ЗАВЕРШЕНО!" -ForegroundColor Green
    Write-Host "============================================" -ForegroundColor Green
    Write-Host ""
    
    Write-Host "📊 Информация о развертывании:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  Директория проекта:  $($CONFIG.BACKEND_DIR)" -ForegroundColor White
    Write-Host "  База данных:         $($CONFIG.DB_NAME)" -ForegroundColor White
    Write-Host "  Пользователь БД:     $($CONFIG.DB_USER)" -ForegroundColor White
    Write-Host "  API URL:             http://localhost:8000" -ForegroundColor White
    Write-Host "  Health Check:        http://localhost:8000/health" -ForegroundColor White
    Write-Host ""
    
    Write-Host "📝 Следующие шаги:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  1. Проверьте статус приложения:" -ForegroundColor Yellow
    Write-Host "     pm2 status" -ForegroundColor White
    Write-Host ""
    Write-Host "  2. Просмотрите логи:" -ForegroundColor Yellow
    Write-Host "     pm2 logs reshim-backend" -ForegroundColor White
    Write-Host ""
    Write-Host "  3. Проверьте API:" -ForegroundColor Yellow
    Write-Host "     curl http://localhost:8000/health" -ForegroundColor White
    Write-Host "     # или откройте в браузере" -ForegroundColor Gray
    Write-Host ""
    Write-Host "  4. Обновите SMTP настройки в .env:" -ForegroundColor Yellow
    Write-Host "     notepad $($CONFIG.BACKEND_DIR)\.env" -ForegroundColor White
    Write-Host ""
    Write-Host "  5. Настройте IIS Reverse Proxy (опционально)" -ForegroundColor Yellow
    Write-Host "     См. WINDOWS_SERVER_DEPLOYMENT.md" -ForegroundColor White
    Write-Host ""
    Write-Host "  6. Настройте Task Scheduler для бэкапов:" -ForegroundColor Yellow
    Write-Host "     $($CONFIG.PROJECT_DIR)\scripts\backup.ps1" -ForegroundColor White
    Write-Host ""
    
    Write-Host "⚠️  ВАЖНО:" -ForegroundColor Red
    Write-Host "  - Смените пароль БД в production!" -ForegroundColor Yellow
    Write-Host "  - Настройте SMTP для email уведомлений" -ForegroundColor Yellow
    Write-Host "  - Настройте SSL сертификат для HTTPS" -ForegroundColor Yellow
    Write-Host "  - Настройте Firewall (порты 80, 443, 8000)" -ForegroundColor Yellow
    Write-Host ""
    
    Write-Host "============================================" -ForegroundColor Green
    Write-Host ""
}

# ============================================
# ОСНОВНОЙ ПРОЦЕСС
# ============================================

Write-Host @"

╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   RESHIM BACKEND - АВТОМАТИЧЕСКОЕ РАЗВЕРТЫВАНИЕ           ║
║   Windows Server Deployment Script v1.0                   ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# Проверка прав администратора
if (-not (Test-Administrator)) {
    Write-Error "Скрипт должен быть запущен от имени администратора!"
    Write-Info "Правый клик на PowerShell -> Запустить от имени администратора"
    exit 1
}

Write-Success "Скрипт запущен с правами администратора"
Write-Host ""

# Показываем конфигурацию
Write-Host "📋 Конфигурация развертывания:" -ForegroundColor Cyan
Write-Host "  PostgreSQL версия:   14" -ForegroundColor White
Write-Host "  База данных:         $($CONFIG.DB_NAME)" -ForegroundColor White
Write-Host "  Директория:          $($CONFIG.BACKEND_DIR)" -ForegroundColor White
Write-Host ""

# Подтверждение
Write-Host "⚠️  Продолжить развертывание? (Y/N): " -ForegroundColor Yellow -NoNewline
$confirmation = Read-Host
if ($confirmation -ne 'Y' -and $confirmation -ne 'y') {
    Write-Info "Развертывание отменено"
    exit 0
}

Write-Host ""

# Запускаем развертывание
try {
    Install-NodeJS
    Setup-PostgreSQL
    Create-Directories
    Generate-JWTSecret
    Create-EnvFile
    Copy-BackendFiles
    Install-Dependencies
    Install-PM2
    Create-PM2Config
    Run-DatabaseMigrations
    Start-Application
    Create-BackupScript
    Show-Summary
}
catch {
    Write-Error "Критическая ошибка при развертывании: $_"
    Write-Info "Проверьте логи и повторите попытку"
    exit 1
}

Write-Host "Нажмите любую клавишу для выхода..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
