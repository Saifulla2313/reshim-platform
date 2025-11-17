# 🚀 Windows Server Deployment - Quick Start

## Automated Backend Installation

### 📋 Prerequisites

✅ **Already installed:**
- Windows Server 2016+ or Windows 10/11
- PostgreSQL 14 with password: `Saifulla23`

❌ **Will be installed automatically:**
- Node.js LTS v20.11.0
- npm dependencies
- PM2 (process manager)
- Application auto-startup

---

## 🎯 Step 1: Prepare Files

### 1.1 Copy files to server

```powershell
# Create temporary folder
New-Item -ItemType Directory -Path "C:\Temp\reshim" -Force

# Copy to this folder:
# - backend folder (entire project)
# - deploy-windows.ps1 file
```

**Directory structure:**
```
C:\Temp\reshim\
├── backend\
│   ├── src\
│   ├── package.json
│   └── ...
└── deploy-windows.ps1
```

---

## 🎯 Step 2: Configure Script (Optional)

Open `deploy-windows.ps1` in Notepad and update settings if needed:

```powershell
$CONFIG = @{
    # PostgreSQL settings
    POSTGRES_PASSWORD = "Saifulla23"        # Correct
    DB_PASSWORD = "Reshim2025SecurePassword!"  # Change this!
    
    # SMTP settings (for emails)
    SMTP_HOST = "smtp.yandex.ru"
    SMTP_USER = "your-email@yandex.ru"
    SMTP_PASSWORD = "your-smtp-password"
    
    # Domains (if available)
    API_BASE_URL = "https://api.reshim.ru"
    FRONTEND_URL = "https://reshim.ru"
}
```

---

## 🎯 Step 3: Run Script

### 3.1 Open PowerShell as Administrator

```
1. Press Win + X
2. Select "Windows PowerShell (Administrator)" 
   or "Terminal (Admin)"
```

### 3.2 Allow script execution

```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force
```

### 3.3 Navigate to script directory

```powershell
cd C:\Temp\reshim
```

### 3.4 Run the script

```powershell
.\deploy-windows.ps1
```

### 3.5 Confirm deployment

```
Continue with deployment? (Y/N): Y
```

---

## 🎯 Step 4: Wait for Completion

The script will automatically:

1. ✅ Install Node.js v20.11.0
2. ✅ Create `reshim_production` database
3. ✅ Create `reshim_user` database user
4. ✅ Create project directories
5. ✅ Generate JWT Secret
6. ✅ Create .env file
7. ✅ Copy backend files
8. ✅ Install npm dependencies
9. ✅ Install PM2
10. ✅ Create PM2 configuration
11. ✅ Apply database migrations
12. ✅ Start application
13. ✅ Create backup script

**Installation time: 5-10 minutes**

---

## 🎯 Step 5: Verify Installation

### 5.1 Check application status

```powershell
pm2 status
```

Should show:
```
┌─────┬──────────────────┬─────────┬─────────┬─────────┬──────────┐
│ id  │ name             │ status  │ restart │ uptime  │ cpu      │
├─────┼──────────────────┼─────────┼─────────┼─────────┼──────────┤
│ 0   │ reshim-backend   │ online  │ 0       │ 10s     │ 0%       │
│ 1   │ reshim-backend   │ online  │ 0       │ 10s     │ 0%       │
└─────┴──────────────────┴─────────┴─────────┴─────────┴──────────┘
```

### 5.2 Check logs

```powershell
pm2 logs reshim-backend --lines 50
```

### 5.3 Test API

Open browser:
```
http://localhost:8000/health
```

Should return:
```json
{"status":"ok","timestamp":"2025-11-17T..."}
```

---

## 🎯 Step 6: Configure SMTP (Required!)

Email notifications won't work until SMTP is configured.

### 6.1 Open .env file

```powershell
notepad C:\inetpub\reshim\backend\.env
```

### 6.2 Update SMTP settings

**For Yandex Mail:**
```env
SMTP_HOST=smtp.yandex.ru
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-email@yandex.ru
SMTP_PASSWORD=your-password
SMTP_FROM=noreply@reshim.ru
```

**For Gmail:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=noreply@reshim.ru
```

**For Mail.ru:**
```env
SMTP_HOST=smtp.mail.ru
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-email@mail.ru
SMTP_PASSWORD=your-password
SMTP_FROM=noreply@reshim.ru
```

### 6.3 Restart application

```powershell
pm2 restart reshim-backend
```

---

## 📂 File Locations

After installation:

```
C:\inetpub\reshim\
├── backend\              # Backend application
│   ├── src\
│   ├── logs\             # Application logs
│   ├── uploads\          # Uploaded files (avatars)
│   ├── .env              # Environment variables
│   └── ecosystem.config.js  # PM2 configuration
└── scripts\
    └── backup.ps1        # Database backup script

C:\Backups\reshim\        # Database backups
```

---

## 🔧 Useful Commands

### Application Management

```powershell
# View status
pm2 status

# View logs
pm2 logs reshim-backend

# Restart
pm2 restart reshim-backend

# Stop
pm2 stop reshim-backend

# Start
pm2 start reshim-backend

# Real-time monitoring
pm2 monit
```

### Database Backup

```powershell
# Manual backup
C:\inetpub\reshim\scripts\backup.ps1
```

### Database Access

```powershell
# Connect to database
psql -U reshim_user -d reshim_production

# Enter password: Reshim2025SecurePassword!
# (or the one you set in the script)

# List tables
\dt

# Exit
\q
```

---

## ⚠️ Important Post-Installation Steps

### 1. Security

- [ ] Change database password to a stronger one
- [ ] Configure Firewall (allow ports 80, 443)
- [ ] Update JWT_SECRET in .env if needed

### 2. Production Settings

- [ ] Configure IIS Reverse Proxy (see WINDOWS_SERVER_DEPLOYMENT.md)
- [ ] Install SSL certificate
- [ ] Configure domain name (api.reshim.ru)
- [ ] Update CORS_ORIGIN in .env to actual domain

### 3. Backup Automation

- [ ] Configure Task Scheduler for automatic backups:
  ```
  Open Task Scheduler
  Create Task -> Daily 02:00
  Program: powershell.exe
  Arguments: -File "C:\inetpub\reshim\scripts\backup.ps1"
  ```

---

## 🆘 Troubleshooting

### Issue: "Execution policy" error

```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force
```

### Issue: Node.js not installed

```powershell
# Download manually from https://nodejs.org/
# Install LTS version
```

### Issue: PostgreSQL not found

```powershell
# Add to PATH:
$env:Path += ";C:\Program Files\PostgreSQL\14\bin"
```

### Issue: Application won't start

```powershell
# Check logs
pm2 logs reshim-backend --lines 100

# Check .env file
notepad C:\inetpub\reshim\backend\.env

# Test database connection
psql -U reshim_user -d reshim_production
```

### Issue: Port 8000 already in use

```powershell
# Find process on port 8000
netstat -ano | findstr :8000

# Kill process (replace PID with actual number)
taskkill /PID <PID> /F
```

---

## 📞 Full Documentation

See **WINDOWS_SERVER_DEPLOYMENT.md** for:
- Detailed IIS configuration
- SSL certificates
- Monitoring
- Advanced troubleshooting

---

## 🎉 Success!

After completing all steps you will have:

✅ Backend running on port 8000  
✅ PostgreSQL database configured  
✅ PM2 managing the process  
✅ Auto-start on server reboot  
✅ Logging enabled  
✅ Backup script ready  

**Next step:** Configure IIS and SSL for production!

---

**Version:** 1.0  
**Date:** November 17, 2025
