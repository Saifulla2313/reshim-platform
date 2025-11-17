# 🖥️ Развертывание Backend на Windows Server

**Полная инструкция по установке и настройке Reshim Backend на Windows Server**

---

## 📋 Содержание

1. [Требования к системе](#требования-к-системе)
2. [Установка необходимого ПО](#установка-необходимого-по)
3. [Настройка PostgreSQL](#настройка-postgresql)
4. [Подготовка проекта](#подготовка-проекта)
5. [Настройка переменных окружения](#настройка-переменных-окружения)
6. [Запуск приложения](#запуск-приложения)
7. [Настройка Windows Service](#настройка-windows-service)
8. [Настройка Reverse Proxy (IIS)](#настройка-reverse-proxy-iis)
9. [SSL сертификаты](#ssl-сертификаты)
10. [Мониторинг и логи](#мониторинг-и-логи)
11. [Резервное копирование](#резервное-копирование)
12. [Troubleshooting](#troubleshooting)

---

## 📌 Требования к системе

### Минимальные требования:
- **ОС:** Windows Server 2016 или новее (рекомендуется Windows Server 2022)
- **CPU:** 2 ядра
- **RAM:** 4 GB
- **Диск:** 50 GB свободного места
- **Сеть:** Статический IP адрес, открытые порты 80, 443, 8000

### Рекомендуемые требования:
- **CPU:** 4+ ядра
- **RAM:** 8+ GB
- **Диск:** 100+ GB SSD
- **Резервный канал интернета**

---

## 🔧 Установка необходимого ПО

### 1. Установка Node.js

**Шаг 1:** Скачайте Node.js LTS версию
- Откройте https://nodejs.org/
- Скачайте **LTS версию** для Windows (рекомендуется v20.x)
- Файл: `node-v20.x.x-x64.msi`

**Шаг 2:** Установите Node.js
```powershell
# Запустите установщик от имени администратора
# Следуйте инструкциям установщика
# ✅ Отметьте: "Automatically install necessary tools"
```

**Шаг 3:** Проверьте установку
```powershell
node --version
# Должно показать: v20.x.x

npm --version
# Должно показать: 10.x.x
```

---

### 2. Установка PostgreSQL

**Шаг 1:** Скачайте PostgreSQL
- Откройте https://www.postgresql.org/download/windows/
- Скачайте **PostgreSQL 14** или новее
- Или используйте EnterpriseDB installer

**Шаг 2:** Установите PostgreSQL
```
1. Запустите установщик от имени администратора
2. Выберите компоненты:
   ✅ PostgreSQL Server
   ✅ pgAdmin 4
   ✅ Command Line Tools
   ❌ Stack Builder (необязательно)

3. Выберите директорию: C:\Program Files\PostgreSQL\14

4. Установите пароль для пользователя postgres
   ⚠️ ВАЖНО: Запомните этот пароль!
   
5. Порт: 5432 (по умолчанию)

6. Locale: Russian, Russia
```

**Шаг 3:** Проверьте установку
```powershell
# Откройте PowerShell от имени администратора
cd "C:\Program Files\PostgreSQL\14\bin"

.\psql --version
# Должно показать: psql (PostgreSQL) 14.x
```

**Шаг 4:** Настройте PATH
```powershell
# Добавьте PostgreSQL в системную переменную PATH
$env:Path += ";C:\Program Files\PostgreSQL\14\bin"

# Сделайте постоянным через System Properties:
# Система -> Дополнительные параметры системы -> Переменные среды
# Добавьте: C:\Program Files\PostgreSQL\14\bin
```

---

### 3. Установка Git (опционально)

```powershell
# Скачайте Git для Windows
# https://git-scm.com/download/win

# Или через winget (Windows 10/11)
winget install Git.Git
```

---

## 🗄️ Настройка PostgreSQL

### 1. Создание базы данных

**Шаг 1:** Подключитесь к PostgreSQL
```powershell
# Откройте PowerShell от имени администратора
psql -U postgres

# Введите пароль, который установили при установке
```

**Шаг 2:** Создайте базу данных
```sql
-- Создайте базу данных
CREATE DATABASE reshim_production;

-- Создайте пользователя для приложения
CREATE USER reshim_user WITH ENCRYPTED PASSWORD 'ВАШ_НАДЕЖНЫЙ_ПАРОЛЬ';

-- Выдайте права
GRANT ALL PRIVILEGES ON DATABASE reshim_production TO reshim_user;

-- Переключитесь на новую БД
\c reshim_production

-- Выдайте права на схему
GRANT ALL ON SCHEMA public TO reshim_user;

-- Выйдите
\q
```

**Шаг 3:** Проверьте подключение
```powershell
psql -U reshim_user -d reshim_production

# Должно подключиться успешно
# \q для выхода
```

### 2. Настройка удаленного доступа (если нужен)

**Файл:** `C:\Program Files\PostgreSQL\14\data\postgresql.conf`
```conf
# Найдите и измените строку:
listen_addresses = 'localhost'
# На:
listen_addresses = '*'  # Для доступа из любой сети
# Или:
listen_addresses = 'localhost,192.168.1.100'  # Только с конкретных IP
```

**Файл:** `C:\Program Files\PostgreSQL\14\data\pg_hba.conf`
```conf
# Добавьте в конец файла:
# TYPE  DATABASE        USER            ADDRESS                 METHOD
host    reshim_production    reshim_user     192.168.1.0/24          md5
```

**Перезапустите PostgreSQL:**
```powershell
# Откройте Services (services.msc)
# Найдите: postgresql-x64-14
# Правый клик -> Restart
```

---

## 📦 Подготовка проекта

### 1. Создайте директорию для проекта

```powershell
# Создайте директорию
New-Item -ItemType Directory -Path "C:\inetpub\reshim" -Force

# Перейдите в директорию
cd C:\inetpub\reshim
```

### 2. Скопируйте файлы проекта

**Вариант А: Через Git**
```powershell
# Если проект в Git репозитории
git clone https://your-repository-url.git backend
cd backend
```

**Вариант Б: Вручную**
```
1. Скопируйте папку "backend" на сервер
2. Разместите в: C:\inetpub\reshim\backend
```

### 3. Установите зависимости

```powershell
cd C:\inetpub\reshim\backend

# Установите зависимости
npm install

# Для production окружения (без dev зависимостей):
npm install --production
```

---

## 🔐 Настройка переменных окружения

### 1. Создайте файл .env

```powershell
cd C:\inetpub\reshim\backend

# Создайте файл .env
notepad .env
```

### 2. Заполните .env файл

```env
# ======================
# ОСНОВНЫЕ НАСТРОЙКИ
# ======================
NODE_ENV=production
PORT=8000

# ======================
# DATABASE (PostgreSQL)
# ======================
# Формат: postgresql://пользователь:пароль@хост:порт/база_данных
DATABASE_URL=postgresql://reshim_user:ВАШ_ПАРОЛЬ@localhost:5432/reshim_production

# Или отдельные переменные:
PGHOST=localhost
PGPORT=5432
PGUSER=reshim_user
PGPASSWORD=ВАШ_ПАРОЛЬ
PGDATABASE=reshim_production

# ======================
# JWT AUTHENTICATION
# ======================
# Сгенерируйте надежный секретный ключ!
# Для генерации используйте: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_SECRET=ваш_очень_длинный_и_случайный_секретный_ключ_минимум_32_символа
JWT_EXPIRES_IN=15m

# Refresh Token (7 дней)
REFRESH_TOKEN_EXPIRES_IN=7d

# ======================
# EMAIL (SMTP)
# ======================
# Для Yandex Mail:
SMTP_HOST=smtp.yandex.ru
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-email@yandex.ru
SMTP_PASSWORD=ваш_пароль_или_app_password
SMTP_FROM=noreply@reshim.ru

# Для Mail.ru:
# SMTP_HOST=smtp.mail.ru
# SMTP_PORT=465

# Для Gmail (требуется App Password):
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=465

# ======================
# FILE UPLOADS
# ======================
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# ======================
# CORS
# ======================
# URL вашего фронтенда
CORS_ORIGIN=https://reshim.ru,https://www.reshim.ru

# Для разработки:
# CORS_ORIGIN=http://localhost:5000

# ======================
# RATE LIMITING
# ======================
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# ======================
# LOGGING
# ======================
LOG_LEVEL=info
LOG_FILE=./logs/app.log

# ======================
# ДРУГИЕ НАСТРОЙКИ
# ======================
# Базовый URL API (для email ссылок и т.д.)
API_BASE_URL=https://api.reshim.ru
FRONTEND_URL=https://reshim.ru
```

**⚠️ ВАЖНО:**
```powershell
# Сгенерируйте JWT_SECRET:
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Скопируйте результат в .env как JWT_SECRET
```

### 3. Создайте необходимые директории

```powershell
# Создайте директорию для загрузок
New-Item -ItemType Directory -Path "C:\inetpub\reshim\backend\uploads" -Force

# Создайте директорию для логов
New-Item -ItemType Directory -Path "C:\inetpub\reshim\backend\logs" -Force
```

---

## 🚀 Запуск приложения

### 1. Примените миграции базы данных

```powershell
cd C:\inetpub\reshim\backend

# Если используете Drizzle ORM:
npm run db:push

# Или с force (если есть конфликты):
npm run db:push -- --force
```

### 2. Проверьте сборку TypeScript

```powershell
# Скомпилируйте TypeScript (если есть build скрипт)
npm run build

# Или используйте ts-node напрямую
```

### 3. Запустите приложение (тестовый запуск)

```powershell
# Для production:
npm start

# Или через node напрямую:
node dist/server.js

# Или через ts-node:
npx ts-node src/server.ts
```

**Проверьте, что сервер запустился:**
```
✅ Database connection successful
🚀 Server is running on port 8000
📝 Environment: production
🔗 API Base URL: http://localhost:8000/api/v1
💚 Health Check: http://localhost:8000/health
```

**Протестируйте API:**
```powershell
# Откройте браузер или используйте curl
curl http://localhost:8000/health

# Должно вернуть:
# {"status":"ok","timestamp":"..."}
```

**Остановите сервер:** `Ctrl+C`

---

## 🔄 Настройка Windows Service

Для автоматического запуска приложения при старте сервера используйте **PM2** или **node-windows**.

### Вариант А: Использование PM2 (Рекомендуется)

**Шаг 1: Установите PM2 глобально**
```powershell
npm install -g pm2
npm install -g pm2-windows-startup

# Настройте автозапуск
pm2-startup install
```

**Шаг 2: Создайте конфигурационный файл**

Создайте `ecosystem.config.js` в корне backend:
```javascript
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
```

**Шаг 3: Запустите приложение через PM2**
```powershell
cd C:\inetpub\reshim\backend

# Запустите приложение
pm2 start ecosystem.config.js

# Сохраните конфигурацию для автозапуска
pm2 save

# Проверьте статус
pm2 status

# Просмотрите логи
pm2 logs reshim-backend

# Остановить
pm2 stop reshim-backend

# Перезапустить
pm2 restart reshim-backend

# Удалить из PM2
pm2 delete reshim-backend
```

**Полезные команды PM2:**
```powershell
pm2 list              # Список всех процессов
pm2 monit             # Мониторинг в реальном времени
pm2 logs              # Просмотр логов
pm2 flush             # Очистить логи
pm2 reload all        # Перезагрузить все приложения (0 downtime)
pm2 startup           # Настроить автозапуск
pm2 save              # Сохранить текущие процессы
```

---

### Вариант Б: Использование NSSM (Node Service Service Manager)

**Шаг 1: Скачайте NSSM**
```powershell
# Скачайте с https://nssm.cc/download
# Распакуйте в C:\nssm
```

**Шаг 2: Создайте Windows Service**
```powershell
# Запустите от имени администратора
cd C:\nssm\win64

# Установите сервис
.\nssm.exe install ReshimBackend

# В открывшемся окне:
# Path: C:\Program Files\nodejs\node.exe
# Startup directory: C:\inetpub\reshim\backend
# Arguments: --require ts-node/register src/server.ts

# Или создайте через командную строку:
.\nssm.exe install ReshimBackend "C:\Program Files\nodejs\node.exe" "--require ts-node/register src/server.ts"
.\nssm.exe set ReshimBackend AppDirectory "C:\inetpub\reshim\backend"
.\nssm.exe set ReshimBackend AppEnvironmentExtra "NODE_ENV=production"

# Запустите сервис
.\nssm.exe start ReshimBackend

# Проверьте статус
.\nssm.exe status ReshimBackend
```

**Управление сервисом:**
```powershell
# Через NSSM
nssm start ReshimBackend
nssm stop ReshimBackend
nssm restart ReshimBackend
nssm remove ReshimBackend

# Или через Windows Services
services.msc
# Найдите ReshimBackend
```

---

## 🌐 Настройка Reverse Proxy (IIS)

### Установка IIS и компонентов

**Шаг 1: Установите IIS**
```powershell
# Откройте PowerShell от имени администратора
Install-WindowsFeature -name Web-Server -IncludeManagementTools
```

**Шаг 2: Установите URL Rewrite Module**
```
1. Скачайте: https://www.iis.net/downloads/microsoft/url-rewrite
2. Установите: rewrite_amd64_en-US.msi
```

**Шаг 3: Установите Application Request Routing (ARR)**
```
1. Скачайте: https://www.iis.net/downloads/microsoft/application-request-routing
2. Установите: requestRouter_amd64.msi
```

### Настройка IIS

**Шаг 1: Создайте новый сайт**
```
1. Откройте IIS Manager (inetmgr)
2. Правый клик на "Sites" -> "Add Website"
3. Заполните:
   - Site name: Reshim API
   - Physical path: C:\inetpub\reshim\wwwroot (создайте пустую папку)
   - Binding:
     - Type: http
     - IP: All Unassigned
     - Port: 80
     - Host name: api.reshim.ru
```

**Шаг 2: Настройте URL Rewrite**

Создайте файл `web.config` в `C:\inetpub\reshim\wwwroot`:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="ReverseProxyInboundRule" stopProcessing="true">
          <match url="(.*)" />
          <action type="Rewrite" url="http://localhost:8000/{R:1}" />
          <serverVariables>
            <set name="HTTP_X_FORWARDED_PROTO" value="http" />
            <set name="HTTP_X_FORWARDED_HOST" value="{HTTP_HOST}" />
          </serverVariables>
        </rule>
      </rules>
    </rewrite>
    <httpProtocol>
      <customHeaders>
        <add name="X-Powered-By" value="" />
      </customHeaders>
    </httpProtocol>
  </system.webServer>
</configuration>
```

**Шаг 3: Включите Proxy в ARR**
```
1. В IIS Manager, выберите сервер (корневой узел)
2. Откройте "Application Request Routing Cache"
3. Справа: "Server Proxy Settings"
4. Поставьте галочку: "Enable proxy"
5. Apply
```

**Шаг 4: Перезапустите IIS**
```powershell
iisreset
```

**Тестирование:**
```powershell
# В браузере или через curl:
curl http://api.reshim.ru/health

# Должно вернуть ответ от вашего backend
```

---

## 🔒 SSL сертификаты

### Вариант А: Let's Encrypt (бесплатно)

**Используйте win-acme:**

**Шаг 1: Скачайте win-acme**
```
https://www.win-acme.com/
Скачайте и распакуйте в C:\win-acme
```

**Шаг 2: Запустите win-acme**
```powershell
cd C:\win-acme
.\wacs.exe

# Следуйте инструкциям:
# 1. N - Create new certificate
# 2. 4 - Manual input
# 3. Введите домены: api.reshim.ru
# 4. Выберите IIS сайт
# 5. Установите автоматическое обновление
```

**Шаг 3: Обновите web.config для HTTPS**
```xml
<set name="HTTP_X_FORWARDED_PROTO" value="https" />
```

---

### Вариант Б: Коммерческий SSL сертификат

**Шаг 1: Сгенерируйте CSR**
```
1. В IIS Manager выберите сервер
2. Server Certificates -> Create Certificate Request
3. Заполните данные организации
4. Сохраните CSR файл
```

**Шаг 2: Закажите SSL сертификат**
```
Отправьте CSR в центр сертификации (CA)
Получите файлы: certificate.crt, intermediate.crt, root.crt
```

**Шаг 3: Установите сертификат**
```
1. В IIS Manager: Server Certificates
2. Complete Certificate Request
3. Укажите certificate.crt
4. Friendly name: api.reshim.ru
5. Certificate store: Web Hosting
```

**Шаг 4: Привяжите к сайту**
```
1. Выберите сайт в IIS
2. Bindings -> Add
3. Type: https
4. Port: 443
5. SSL certificate: api.reshim.ru
```

---

## 📊 Мониторинг и логи

### 1. Логи приложения

**Winston логи:**
```powershell
# Логи находятся в:
C:\inetpub\reshim\backend\logs\

# Просмотр последних логов:
Get-Content C:\inetpub\reshim\backend\logs\app.log -Tail 50 -Wait

# Поиск ошибок:
Select-String -Path "C:\inetpub\reshim\backend\logs\*.log" -Pattern "error"
```

**PM2 логи:**
```powershell
pm2 logs reshim-backend
pm2 logs reshim-backend --lines 100
```

### 2. Мониторинг производительности

**Task Manager:**
```
Откройте Task Manager (Ctrl+Shift+Esc)
Вкладка "Details" -> найдите node.exe процессы
Мониторьте CPU, Memory
```

**Performance Monitor:**
```powershell
# Запустите Performance Monitor
perfmon

# Добавьте счетчики:
# - Processor -> % Processor Time
# - Memory -> Available MBytes
# - Network Interface -> Bytes Total/sec
```

### 3. Windows Event Viewer

```
1. Откройте Event Viewer (eventvwr.msc)
2. Windows Logs -> Application
3. Фильтр по источнику: Node.js, PM2, IIS
```

---

## 💾 Резервное копирование

### 1. Резервная копия базы данных

**Создайте скрипт backup.ps1:**
```powershell
# C:\inetpub\reshim\scripts\backup.ps1

$backupDir = "C:\Backups\reshim"
$timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$backupFile = "$backupDir\reshim_$timestamp.sql"

# Создайте директорию если не существует
New-Item -ItemType Directory -Path $backupDir -Force

# Создайте backup
$env:PGPASSWORD = "ВАШ_ПАРОЛЬ"
& "C:\Program Files\PostgreSQL\14\bin\pg_dump.exe" `
  -U reshim_user `
  -h localhost `
  -d reshim_production `
  -F c `
  -f $backupFile

# Удалите старые бэкапы (старше 30 дней)
Get-ChildItem $backupDir -Filter "*.sql" | 
  Where-Object {$_.LastWriteTime -lt (Get-Date).AddDays(-30)} | 
  Remove-Item

Write-Host "Backup created: $backupFile"
```

**Настройте Task Scheduler:**
```
1. Откройте Task Scheduler (taskschd.msc)
2. Create Basic Task
3. Name: Reshim DB Backup
4. Trigger: Daily, 02:00
5. Action: Start a program
   - Program: powershell.exe
   - Arguments: -File "C:\inetpub\reshim\scripts\backup.ps1"
6. Finish
```

### 2. Резервная копия файлов

```powershell
# Скрипт для backup файлов
$source = "C:\inetpub\reshim\backend\uploads"
$destination = "C:\Backups\reshim\uploads"
$timestamp = Get-Date -Format "yyyy-MM-dd"

# Создайте архив
Compress-Archive -Path $source -DestinationPath "$destination\uploads_$timestamp.zip" -Force
```

---

## 🔧 Troubleshooting

### Проблема: Приложение не запускается

**Проверьте:**
```powershell
# 1. Node.js установлен?
node --version

# 2. Зависимости установлены?
cd C:\inetpub\reshim\backend
npm install

# 3. .env файл существует?
Test-Path .env

# 4. База данных доступна?
psql -U reshim_user -d reshim_production

# 5. Порт 8000 свободен?
netstat -ano | findstr :8000

# 6. Проверьте логи
Get-Content logs\app.log -Tail 50
```

---

### Проблема: Ошибка подключения к БД

```powershell
# Проверьте PostgreSQL сервис
Get-Service postgresql*

# Запустите если остановлен
Start-Service postgresql-x64-14

# Проверьте подключение
psql -U reshim_user -d reshim_production -h localhost

# Проверьте DATABASE_URL в .env
# Должно быть:
# postgresql://reshim_user:пароль@localhost:5432/reshim_production
```

---

### Проблема: 502 Bad Gateway в IIS

```powershell
# 1. Backend запущен?
pm2 status

# 2. Порт 8000 слушается?
netstat -ano | findstr :8000

# 3. ARR Proxy включен?
# IIS Manager -> ARR -> Server Proxy Settings -> Enable proxy

# 4. Перезапустите IIS
iisreset
```

---

### Проблема: Высокое использование памяти

```powershell
# Проверьте использование памяти
pm2 monit

# Настройте ограничение памяти в ecosystem.config.js
# max_memory_restart: '500M'

# Перезапустите приложение
pm2 restart reshim-backend
```

---

## 📋 Чеклист развертывания

### Перед запуском:
- [ ] Windows Server обновлен
- [ ] Node.js установлен
- [ ] PostgreSQL установлен и настроен
- [ ] База данных создана
- [ ] Файлы проекта скопированы
- [ ] `npm install` выполнен
- [ ] `.env` файл создан и заполнен
- [ ] JWT_SECRET сгенерирован
- [ ] Миграции БД применены (`npm run db:push`)
- [ ] Тестовый запуск успешен

### Для production:
- [ ] PM2 или NSSM настроен
- [ ] Windows Service создан и запущен
- [ ] IIS настроен как reverse proxy
- [ ] DNS настроен (api.reshim.ru -> IP сервера)
- [ ] SSL сертификат установлен
- [ ] HTTPS работает
- [ ] Firewall настроен (порты 80, 443)
- [ ] SMTP настроен для email
- [ ] Резервное копирование настроено
- [ ] Мониторинг настроен

---

## 📞 Поддержка

### Полезные команды

```powershell
# Проверка статуса всех служб
pm2 status
Get-Service postgresql*
Get-Service W3SVC

# Перезапуск всех служб
pm2 restart all
Restart-Service postgresql-x64-14
iisreset

# Просмотр логов
pm2 logs
Get-Content C:\inetpub\reshim\backend\logs\app.log -Tail 100

# Очистка логов
pm2 flush
```

### Лог-файлы для отладки:

```
C:\inetpub\reshim\backend\logs\app.log          - Логи приложения
C:\inetpub\reshim\backend\logs\pm2-error.log    - Ошибки PM2
C:\Windows\System32\LogFiles\HTTPERR\           - HTTP ошибки IIS
C:\inetpub\logs\LogFiles\                       - IIS access логи
```

---

**Версия документа:** 1.0  
**Дата обновления:** 17 ноября 2025  
**Автор:** Reshim Development Team

**Успешного развертывания! 🚀**
