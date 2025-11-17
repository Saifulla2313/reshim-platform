# ============================================
# Reshim Backend - Windows Server Deployment
# Automated deployment script
# ============================================
# Requirements: PostgreSQL 14 already installed
# ============================================

#Requires -RunAsAdministrator

# Configuration
$CONFIG = @{
    # PostgreSQL settings
    POSTGRES_PASSWORD = "Saifulla23"
    POSTGRES_USER = "postgres"
    DB_NAME = "reshim_production"
    DB_USER = "reshim_user"
    DB_PASSWORD = "Reshim2025SecurePassword!"
    
    # Installation paths
    PROJECT_DIR = "C:\inetpub\reshim"
    BACKEND_DIR = "C:\inetpub\reshim\backend"
    BACKUP_DIR = "C:\Backups\reshim"
    POSTGRESQL_BIN = "C:\Program Files\PostgreSQL\14\bin"
    
    # Node.js version
    NODE_VERSION = "20.11.0"
    
    # JWT settings (will be auto-generated)
    JWT_SECRET = ""
    
    # SMTP settings (update with your credentials)
    SMTP_HOST = "smtp.yandex.ru"
    SMTP_PORT = "465"
    SMTP_USER = "your-email@yandex.ru"
    SMTP_PASSWORD = "your-smtp-password"
    SMTP_FROM = "noreply@reshim.ru"
    
    # Domains
    API_BASE_URL = "https://api.reshim.ru"
    FRONTEND_URL = "https://reshim.ru"
    CORS_ORIGIN = "https://reshim.ru,https://www.reshim.ru"
}

# ============================================
# Helper Functions
# ============================================

function Write-Step {
    param([string]$Message)
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "  $Message" -ForegroundColor Cyan
    Write-Host "========================================`n" -ForegroundColor Cyan
}

function Write-Success {
    param([string]$Message)
    Write-Host "[OK] $Message" -ForegroundColor Green
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

function Write-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Yellow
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
    Write-Step "Installing Node.js"
    
    if (Test-CommandExists "node") {
        $nodeVersion = node --version
        Write-Success "Node.js already installed: $nodeVersion"
        return
    }
    
    Write-Info "Downloading Node.js v$($CONFIG.NODE_VERSION)..."
    
    $nodeInstaller = "$env:TEMP\node-v$($CONFIG.NODE_VERSION)-x64.msi"
    $nodeUrl = "https://nodejs.org/dist/v$($CONFIG.NODE_VERSION)/node-v$($CONFIG.NODE_VERSION)-x64.msi"
    
    try {
        Invoke-WebRequest -Uri $nodeUrl -OutFile $nodeInstaller
        Write-Success "Node.js downloaded"
        
        Write-Info "Installing Node.js (this may take a few minutes)..."
        Start-Process msiexec.exe -ArgumentList "/i `"$nodeInstaller`" /quiet /norestart" -Wait
        
        # Refresh PATH
        $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
        
        # Verify installation
        if (Test-CommandExists "node") {
            $nodeVersion = node --version
            $npmVersion = npm --version
            Write-Success "Node.js $nodeVersion installed"
            Write-Success "npm $npmVersion installed"
        } else {
            throw "Node.js installation failed"
        }
        
        Remove-Item $nodeInstaller -Force
    }
    catch {
        Write-Error "Failed to install Node.js: $_"
        exit 1
    }
}

function Setup-PostgreSQL {
    Write-Step "Configuring PostgreSQL"
    
    # Add PostgreSQL to PATH
    $env:Path += ";$($CONFIG.POSTGRESQL_BIN)"
    
    # Check if psql exists
    if (-not (Test-Path "$($CONFIG.POSTGRESQL_BIN)\psql.exe")) {
        Write-Error "PostgreSQL not found at $($CONFIG.POSTGRESQL_BIN)"
        Write-Error "Make sure PostgreSQL 14 is installed"
        exit 1
    }
    
    Write-Success "PostgreSQL found"
    
    # Set password environment variable
    $env:PGPASSWORD = $CONFIG.POSTGRES_PASSWORD
    
    # Create database
    Write-Info "Creating database $($CONFIG.DB_NAME)..."
    
    $sqlCommands = @"
SELECT 'CREATE DATABASE $($CONFIG.DB_NAME)' 
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = '$($CONFIG.DB_NAME)')\gexec

DO `$`$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_user WHERE usename = '$($CONFIG.DB_USER)') THEN
        CREATE USER $($CONFIG.DB_USER) WITH ENCRYPTED PASSWORD '$($CONFIG.DB_PASSWORD)';
    END IF;
END
`$`$;

GRANT ALL PRIVILEGES ON DATABASE $($CONFIG.DB_NAME) TO $($CONFIG.DB_USER);
"@
    
    try {
        $sqlCommands | & "$($CONFIG.POSTGRESQL_BIN)\psql.exe" -U $CONFIG.POSTGRES_USER -h localhost -p 5432 2>&1 | Out-Null
        Write-Success "Database $($CONFIG.DB_NAME) created"
        
        # Grant schema permissions
        $grantSchema = "GRANT ALL ON SCHEMA public TO $($CONFIG.DB_USER);"
        $grantSchema | & "$($CONFIG.POSTGRESQL_BIN)\psql.exe" -U $CONFIG.POSTGRES_USER -h localhost -p 5432 -d $CONFIG.DB_NAME 2>&1 | Out-Null
        Write-Success "Schema permissions granted"
        
        # Test connection
        $env:PGPASSWORD = $CONFIG.DB_PASSWORD
        $testConnection = "SELECT 1;" | & "$($CONFIG.POSTGRESQL_BIN)\psql.exe" -U $CONFIG.DB_USER -h localhost -p 5432 -d $CONFIG.DB_NAME 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Database connection verified"
        } else {
            Write-Error "Failed to connect to database"
        }
    }
    catch {
        Write-Error "PostgreSQL setup failed: $_"
        exit 1
    }
    finally {
        $env:PGPASSWORD = ""
    }
}

function Create-Directories {
    Write-Step "Creating directory structure"
    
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
            Write-Success "Created: $dir"
        } else {
            Write-Info "Already exists: $dir"
        }
    }
}

function Generate-JWTSecret {
    Write-Step "Generating JWT Secret"
    
    if (-not (Test-CommandExists "node")) {
        Write-Error "Node.js not found. Cannot generate JWT Secret"
        exit 1
    }
    
    $jwtScript = "console.log(require('crypto').randomBytes(64).toString('hex'))"
    $CONFIG.JWT_SECRET = node -e $jwtScript
    Write-Success "JWT Secret generated (64 bytes)"
}

function Create-EnvFile {
    Write-Step "Creating .env file"
    
    $envPath = "$($CONFIG.BACKEND_DIR)\.env"
    
    $envContent = @"
# ============================================
# RESHIM BACKEND - PRODUCTION ENVIRONMENT
# Auto-generated: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
# ============================================

# ============================================
# BASIC SETTINGS
# ============================================
NODE_ENV=production
PORT=8000

# ============================================
# DATABASE (PostgreSQL)
# ============================================
DATABASE_URL=postgresql://$($CONFIG.DB_USER):$($CONFIG.DB_PASSWORD)@localhost:5432/$($CONFIG.DB_NAME)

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
        Write-Success ".env file created: $envPath"
        Write-Info "IMPORTANT: Update SMTP settings in .env file!"
    }
    catch {
        Write-Error "Failed to create .env file: $_"
        exit 1
    }
}

function Copy-BackendFiles {
    Write-Step "Copying backend files"
    
    if (Test-Path ".\backend") {
        Write-Info "Copying files from .\backend to $($CONFIG.BACKEND_DIR)..."
        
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
        
        Write-Success "Backend files copied"
    } else {
        Write-Info ".\backend folder not found"
        Write-Info "Ensure backend files are already in $($CONFIG.BACKEND_DIR)"
    }
}

function Install-Dependencies {
    Write-Step "Installing dependencies"
    
    if (-not (Test-Path "$($CONFIG.BACKEND_DIR)\package.json")) {
        Write-Error "package.json not found in $($CONFIG.BACKEND_DIR)"
        Write-Error "Make sure backend files are copied"
        exit 1
    }
    
    Push-Location $CONFIG.BACKEND_DIR
    
    try {
        Write-Info "Installing npm dependencies (this may take several minutes)..."
        npm install --production 2>&1 | Out-Null
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Dependencies installed"
        } else {
            throw "npm install failed"
        }
    }
    catch {
        Write-Error "Failed to install dependencies: $_"
        Pop-Location
        exit 1
    }
    finally {
        Pop-Location
    }
}

function Install-PM2 {
    Write-Step "Installing PM2"
    
    if (Test-CommandExists "pm2") {
        Write-Success "PM2 already installed"
        return
    }
    
    try {
        Write-Info "Installing PM2 globally..."
        npm install -g pm2 2>&1 | Out-Null
        
        if (Test-CommandExists "pm2") {
            Write-Success "PM2 installed"
            
            Write-Info "Installing pm2-windows-startup..."
            npm install -g pm2-windows-startup 2>&1 | Out-Null
            
            Write-Info "Configuring PM2 auto-startup..."
            pm2-startup install 2>&1 | Out-Null
            Write-Success "PM2 auto-startup configured"
        } else {
            throw "PM2 installation failed"
        }
    }
    catch {
        Write-Error "Failed to install PM2: $_"
        exit 1
    }
}

function Create-PM2Config {
    Write-Step "Creating PM2 configuration"
    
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
        Write-Success "ecosystem.config.js created"
    }
    catch {
        Write-Error "Failed to create PM2 config: $_"
        exit 1
    }
}

function Run-DatabaseMigrations {
    Write-Step "Running database migrations"
    
    Push-Location $CONFIG.BACKEND_DIR
    
    try {
        $packageJson = Get-Content "package.json" | ConvertFrom-Json
        
        if ($packageJson.scripts."db:push") {
            Write-Info "Running db:push..."
            
            npm run db:push 2>&1 | Tee-Object -Variable output
            
            if ($LASTEXITCODE -ne 0) {
                Write-Info "Standard db:push failed, trying with --force..."
                npm run db:push -- --force 2>&1 | Tee-Object -Variable output
                
                if ($LASTEXITCODE -eq 0) {
                    Write-Success "Migrations applied (with --force)"
                } else {
                    Write-Error "Failed to apply migrations"
                    Write-Info "Output: $output"
                }
            } else {
                Write-Success "Migrations applied"
            }
        } else {
            Write-Info "db:push script not found, skipping migrations"
        }
    }
    catch {
        Write-Error "Error during migrations: $_"
    }
    finally {
        Pop-Location
    }
}

function Start-Application {
    Write-Step "Starting application via PM2"
    
    Push-Location $CONFIG.BACKEND_DIR
    
    try {
        # Stop if already running
        pm2 delete reshim-backend 2>&1 | Out-Null
        
        Write-Info "Starting application..."
        pm2 start ecosystem.config.js 2>&1 | Out-Null
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Application started"
            
            Write-Info "Saving PM2 configuration..."
            pm2 save 2>&1 | Out-Null
            Write-Success "Configuration saved"
            
            # Show status
            Start-Sleep -Seconds 3
            pm2 status
        } else {
            throw "Failed to start application"
        }
    }
    catch {
        Write-Error "Error starting application: $_"
        Write-Info "Check logs: pm2 logs reshim-backend"
    }
    finally {
        Pop-Location
    }
}

function Create-BackupScript {
    Write-Step "Creating backup script"
    
    $scriptsDir = "$($CONFIG.PROJECT_DIR)\scripts"
    if (-not (Test-Path $scriptsDir)) {
        New-Item -ItemType Directory -Path $scriptsDir -Force | Out-Null
    }
    
    $backupScriptPath = "$scriptsDir\backup.ps1"
    
    $backupScript = @"
# Reshim Database Backup Script
# Auto-generated: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

`$backupDir = "$($CONFIG.BACKUP_DIR)"
`$timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
`$backupFile = "`$backupDir\reshim_`$timestamp.sql"

New-Item -ItemType Directory -Path `$backupDir -Force | Out-Null

`$env:PGPASSWORD = "$($CONFIG.DB_PASSWORD)"

Write-Host "Creating database backup..." -ForegroundColor Cyan
& "$($CONFIG.POSTGRESQL_BIN)\pg_dump.exe" ``
  -U $($CONFIG.DB_USER) ``
  -h localhost ``
  -d $($CONFIG.DB_NAME) ``
  -F c ``
  -f `$backupFile

if (`$LASTEXITCODE -eq 0) {
    Write-Host "[OK] Backup created: `$backupFile" -ForegroundColor Green
} else {
    Write-Host "[ERROR] Backup failed" -ForegroundColor Red
    exit 1
}

Get-ChildItem `$backupDir -Filter "*.sql" | 
  Where-Object {`$_.LastWriteTime -lt (Get-Date).AddDays(-30)} | 
  Remove-Item -Force

Write-Host "[OK] Old backups removed (>30 days)" -ForegroundColor Green

`$env:PGPASSWORD = ""
"@
    
    try {
        $backupScript | Out-File -FilePath $backupScriptPath -Encoding UTF8 -Force
        Write-Success "backup.ps1 created: $backupScriptPath"
        Write-Info "Configure Task Scheduler to run this script automatically"
    }
    catch {
        Write-Error "Failed to create backup script: $_"
    }
}

function Show-Summary {
    Write-Host "`n" -NoNewline
    Write-Host "============================================" -ForegroundColor Green
    Write-Host "  DEPLOYMENT COMPLETED!" -ForegroundColor Green
    Write-Host "============================================" -ForegroundColor Green
    Write-Host ""
    
    Write-Host "Deployment Information:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  Project directory:  $($CONFIG.BACKEND_DIR)" -ForegroundColor White
    Write-Host "  Database:           $($CONFIG.DB_NAME)" -ForegroundColor White
    Write-Host "  Database user:      $($CONFIG.DB_USER)" -ForegroundColor White
    Write-Host "  API URL:            http://localhost:8000" -ForegroundColor White
    Write-Host "  Health Check:       http://localhost:8000/health" -ForegroundColor White
    Write-Host ""
    
    Write-Host "Next Steps:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  1. Check application status:" -ForegroundColor Yellow
    Write-Host "     pm2 status" -ForegroundColor White
    Write-Host ""
    Write-Host "  2. View logs:" -ForegroundColor Yellow
    Write-Host "     pm2 logs reshim-backend" -ForegroundColor White
    Write-Host ""
    Write-Host "  3. Test API:" -ForegroundColor Yellow
    Write-Host "     curl http://localhost:8000/health" -ForegroundColor White
    Write-Host ""
    Write-Host "  4. Update SMTP settings in .env:" -ForegroundColor Yellow
    Write-Host "     notepad $($CONFIG.BACKEND_DIR)\.env" -ForegroundColor White
    Write-Host ""
    Write-Host "  5. Configure IIS Reverse Proxy (optional)" -ForegroundColor Yellow
    Write-Host "     See WINDOWS_SERVER_DEPLOYMENT.md" -ForegroundColor White
    Write-Host ""
    
    Write-Host "IMPORTANT:" -ForegroundColor Red
    Write-Host "  - Change DB password in production!" -ForegroundColor Yellow
    Write-Host "  - Configure SMTP for email notifications" -ForegroundColor Yellow
    Write-Host "  - Setup SSL certificate for HTTPS" -ForegroundColor Yellow
    Write-Host "  - Configure Firewall (ports 80, 443)" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "============================================" -ForegroundColor Green
    Write-Host ""
}

# ============================================
# MAIN PROCESS
# ============================================

Write-Host @"

============================================================
   RESHIM BACKEND - AUTOMATED DEPLOYMENT
   Windows Server Deployment Script v1.0
============================================================

"@ -ForegroundColor Cyan

# Check administrator privileges
if (-not (Test-Administrator)) {
    Write-Error "Script must be run as Administrator!"
    Write-Info "Right-click PowerShell -> Run as Administrator"
    exit 1
}

Write-Success "Running with Administrator privileges"
Write-Host ""

# Show configuration
Write-Host "Deployment Configuration:" -ForegroundColor Cyan
Write-Host "  PostgreSQL version:   14" -ForegroundColor White
Write-Host "  Database:             $($CONFIG.DB_NAME)" -ForegroundColor White
Write-Host "  Directory:            $($CONFIG.BACKEND_DIR)" -ForegroundColor White
Write-Host ""

# Confirmation
Write-Host "Continue with deployment? (Y/N): " -ForegroundColor Yellow -NoNewline
$confirmation = Read-Host
if ($confirmation -ne 'Y' -and $confirmation -ne 'y') {
    Write-Info "Deployment cancelled"
    exit 0
}

Write-Host ""

# Run deployment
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
    Write-Error "Critical error during deployment: $_"
    Write-Info "Check logs and try again"
    exit 1
}

Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
