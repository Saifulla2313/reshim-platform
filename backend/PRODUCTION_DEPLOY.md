# Развертывание на Production (Windows Server)

## 🚀 Пошаговая инструкция для Windows Server

### Шаг 1: Остановите текущий процесс

```powershell
cd C:\inetpub\reshim\backend

# Остановите PM2
pm2 stop all
pm2 delete all
```

### Шаг 2: Обновите код (если нужно)

```powershell
cd C:\inetpub\reshim

# Получите последние изменения
git pull origin main
```

### Шаг 3: Установите зависимости

```powershell
cd C:\inetpub\reshim\backend

# Установите зависимости
npm install
```

### Шаг 4: Проверьте переменные окружения

Создайте или обновите файл `.env` в `C:\inetpub\reshim\backend\.env`:

```env
# База данных
DATABASE_URL=postgresql://postgres:Saifulla23@localhost:5432/reshim_db

# JWT секреты (ВАЖНО: используйте свои уникальные секреты!)
JWT_ACCESS_SECRET=ваш_очень_длинный_и_сложный_секретный_ключ_для_access_токена
JWT_REFRESH_SECRET=другой_очень_длинный_и_сложный_секретный_ключ_для_refresh_токена

# Окружение
NODE_ENV=production

# Порт
PORT=8000

# CORS (разрешить все домены или укажите конкретный)
CORS_ORIGIN=*
```

**ВАЖНО**: Замените JWT секреты на свои уникальные значения!

Сгенерируйте секреты командой:
```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Шаг 5: Синхронизируйте базу данных

```powershell
cd C:\inetpub\reshim\backend

# Синхронизируйте схему БД (создаст таблицу refresh_tokens если её нет)
npm run db:push

# Если ошибка, используйте force:
npm run db:push -- --force
```

### Шаг 6: Скомпилируйте TypeScript

```powershell
cd C:\inetpub\reshim\backend

# Скомпилируйте проект
npm run build
```

Должна появиться папка `dist/` с JavaScript файлами.

### Шаг 7: Запустите через PM2

```powershell
cd C:\inetpub\reshim\backend

# Запустите с помощью конфигурации
pm2 start ecosystem.config.js

# Сохраните конфигурацию для автозапуска
pm2 save

# Настройте автозапуск при старте Windows (выполнить один раз)
pm2 startup
```

### Шаг 8: Проверьте статус

```powershell
# Проверьте процесс
pm2 status

# Посмотрите логи
pm2 logs reshim-backend

# Или только ошибки
pm2 logs reshim-backend --err

# Проверьте health endpoint
curl http://localhost:8000/health
```

## 🔧 Полезные команды PM2

```powershell
# Перезапустить
pm2 restart reshim-backend

# Остановить
pm2 stop reshim-backend

# Удалить
pm2 delete reshim-backend

# Посмотреть логи в реальном времени
pm2 logs reshim-backend --lines 100

# Очистить старые логи
pm2 flush

# Мониторинг
pm2 monit
```

## 🐛 Решение проблем

### Ошибка: "Converting circular structure to JSON"

**Причина**: PM2 запускает ts-node вместо скомпилированного кода

**Решение**:
1. Удалите все процессы: `pm2 delete all`
2. Скомпилируйте: `npm run build`
3. Запустите снова: `pm2 start ecosystem.config.js`

### Ошибка: "relation 'refresh_tokens' does not exist"

**Причина**: Таблица не создана в БД

**Решение**:
```powershell
npm run db:push -- --force
```

### Ошибка: "Cannot connect to database"

**Причина**: PostgreSQL не запущен или неверные данные подключения

**Решение**:
1. Проверьте, что PostgreSQL запущен:
   ```powershell
   # В Windows Services найдите postgresql-x64-14
   Get-Service -Name postgresql*
   ```

2. Проверьте DATABASE_URL в .env файле

3. Подключитесь к БД вручную:
   ```powershell
   psql -U postgres -d reshim_db
   ```

### Сервер не отвечает на внешних запросах

**Причина**: Файрвол блокирует порт 8000

**Решение**:
```powershell
# Добавьте правило в Windows Firewall
New-NetFirewallRule -DisplayName "Reshim Backend" -Direction Inbound -LocalPort 8000 -Protocol TCP -Action Allow
```

## 📊 Мониторинг

### Проверка работы сервера

```powershell
# Health check
curl http://185.244.22.130:8000/health

# Swagger документация
# Откройте в браузере: http://185.244.22.130:8000/api/docs

# Тест регистрации
curl -X POST http://185.244.22.130:8000/api/v1/auth/register `
  -H "Content-Type: application/json" `
  -d '{"name":"Test","email":"test@test.ru","password":"Test123!","confirmPassword":"Test123!"}'
```

### Просмотр логов приложения

```powershell
cd C:\inetpub\reshim\backend

# PM2 логи
pm2 logs reshim-backend

# Логи приложения (Winston)
type logs\app.log | Select-Object -Last 50
```

## 🔄 Обновление кода

Когда нужно обновить код на сервере:

```powershell
cd C:\inetpub\reshim

# 1. Получите изменения
git pull origin main

# 2. Установите зависимости (если изменились)
cd backend
npm install

# 3. Синхронизируйте БД (если изменилась схема)
npm run db:push

# 4. Скомпилируйте
npm run build

# 5. Перезапустите
pm2 restart reshim-backend

# 6. Проверьте логи
pm2 logs reshim-backend --lines 50
```

## ✅ Проверка успешного развертывания

Если всё работает правильно, вы увидите:

```powershell
pm2 status
```

```
┌─────┬──────────────────┬─────────┬─────────┬───────┬────────┐
│ id  │ name             │ status  │ ↺       │ cpu   │ memory │
├─────┼──────────────────┼─────────┼─────────┼───────┼────────┤
│ 0   │ reshim-backend   │ online  │ 0       │ 0%    │ 50 MB  │
└─────┴──────────────────┴─────────┴─────────┴───────┴────────┘
```

И при проверке:

```powershell
curl http://localhost:8000/health
```

```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2025-11-20T22:30:00.000Z",
  "environment": "production"
}
```

## 🎯 Быстрое исправление текущей ошибки

**Выполните эти команды прямо сейчас:**

```powershell
cd C:\inetpub\reshim\backend

# Остановите всё
pm2 delete all

# Скомпилируйте проект
npm run build

# Убедитесь, что появилась папка dist
dir dist

# Запустите правильно
pm2 start ecosystem.config.js

# Сохраните
pm2 save

# Проверьте
pm2 logs reshim-backend --lines 20
```

Теперь сервер должен работать без ошибок! ✅
