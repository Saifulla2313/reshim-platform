# 🚀 Быстрое развертывание Backend на Windows Server

## Автоматическая установка через PowerShell

### 📋 Требования

✅ **Уже установлено:**
- Windows Server 2016+ или Windows 10/11
- PostgreSQL 14 с паролем: `Saifulla23`

❌ **Будет установлено автоматически:**
- Node.js LTS v20.11.0
- npm зависимости
- PM2 (менеджер процессов)
- Автозапуск приложения

---

## 🎯 Шаг 1: Подготовка

### 1.1 Скопируйте файлы на сервер

```powershell
# Создайте временную папку
New-Item -ItemType Directory -Path "C:\Temp\reshim" -Force

# Скопируйте в эту папку:
# - папку backend (весь проект)
# - файл deploy-windows.ps1
```

**Структура должна быть:**
```
C:\Temp\reshim\
├── backend\
│   ├── src\
│   ├── package.json
│   └── ...
└── deploy-windows.ps1
```

---

## 🎯 Шаг 2: Настройка скрипта (опционально)

Откройте `deploy-windows.ps1` в Notepad и измените настройки если нужно:

```powershell
$CONFIG = @{
    # PostgreSQL настройки
    POSTGRES_PASSWORD = "Saifulla23"        # ✅ Уже правильно
    DB_PASSWORD = "Reshim2025SecurePassword!"  # ⚠️ ИЗМЕНИТЕ на свой пароль БД
    
    # SMTP настройки (для email)
    SMTP_HOST = "smtp.yandex.ru"            # Ваш SMTP сервер
    SMTP_USER = "your-email@yandex.ru"      # Ваш email
    SMTP_PASSWORD = "your-smtp-password"    # Пароль от email
    
    # Домены (если есть)
    API_BASE_URL = "https://api.reshim.ru"
    FRONTEND_URL = "https://reshim.ru"
}
```

---

## 🎯 Шаг 3: Запуск скрипта

### 3.1 Откройте PowerShell от имени администратора

```
1. Нажмите Win + X
2. Выберите "Windows PowerShell (Администратор)" 
   или "Terminal (Admin)"
```

### 3.2 Разрешите выполнение скриптов

```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force
```

### 3.3 Перейдите в директорию со скриптом

```powershell
cd C:\Temp\reshim
```

### 3.4 Запустите скрипт

```powershell
.\deploy-windows.ps1
```

### 3.5 Подтвердите развертывание

```
⚠️  Продолжить развертывание? (Y/N): Y
```

---

## 🎯 Шаг 4: Дождитесь завершения

Скрипт автоматически выполнит:

1. ✅ Установка Node.js v20.11.0
2. ✅ Создание БД `reshim_production`
3. ✅ Создание пользователя БД `reshim_user`
4. ✅ Создание директорий проекта
5. ✅ Генерация JWT Secret
6. ✅ Создание .env файла
7. ✅ Копирование файлов backend
8. ✅ Установка npm зависимостей
9. ✅ Установка PM2
10. ✅ Создание PM2 конфигурации
11. ✅ Применение миграций БД
12. ✅ Запуск приложения
13. ✅ Создание скрипта резервного копирования

**Время установки: 5-10 минут**

---

## 🎯 Шаг 5: Проверка

После успешной установки:

### 5.1 Проверьте статус приложения

```powershell
pm2 status
```

Должно показать:
```
┌─────┬──────────────────┬─────────┬─────────┬─────────┬──────────┐
│ id  │ name             │ status  │ restart │ uptime  │ cpu      │
├─────┼──────────────────┼─────────┼─────────┼─────────┼──────────┤
│ 0   │ reshim-backend   │ online  │ 0       │ 10s     │ 0%       │
│ 1   │ reshim-backend   │ online  │ 0       │ 10s     │ 0%       │
└─────┴──────────────────┴─────────┴─────────┴─────────┴──────────┘
```

### 5.2 Проверьте логи

```powershell
pm2 logs reshim-backend --lines 50
```

### 5.3 Проверьте API

Откройте браузер:
```
http://localhost:8000/health
```

Должен вернуть:
```json
{"status":"ok","timestamp":"2025-11-17T..."}
```

---

## 🎯 Шаг 6: Настройка SMTP (обязательно!)

Email уведомления не будут работать пока не настроен SMTP.

### 6.1 Откройте .env файл

```powershell
notepad C:\inetpub\reshim\backend\.env
```

### 6.2 Обновите SMTP настройки

**Для Yandex Mail:**
```env
SMTP_HOST=smtp.yandex.ru
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-email@yandex.ru
SMTP_PASSWORD=your-password
SMTP_FROM=noreply@reshim.ru
```

**Для Gmail:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password  # Требуется App Password!
SMTP_FROM=noreply@reshim.ru
```

**Для Mail.ru:**
```env
SMTP_HOST=smtp.mail.ru
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-email@mail.ru
SMTP_PASSWORD=your-password
SMTP_FROM=noreply@reshim.ru
```

### 6.3 Перезапустите приложение

```powershell
pm2 restart reshim-backend
```

---

## 📂 Где находятся файлы?

После установки:

```
C:\inetpub\reshim\
├── backend\              # Backend приложение
│   ├── src\
│   ├── logs\             # Логи приложения
│   ├── uploads\          # Загруженные файлы (аватары)
│   ├── .env              # Переменные окружения
│   └── ecosystem.config.js  # PM2 конфигурация
└── scripts\
    └── backup.ps1        # Скрипт резервного копирования

C:\Backups\reshim\        # Резервные копии БД
```

---

## 🔧 Полезные команды

### Управление приложением

```powershell
# Просмотр статуса
pm2 status

# Просмотр логов
pm2 logs reshim-backend

# Перезапуск
pm2 restart reshim-backend

# Остановка
pm2 stop reshim-backend

# Запуск
pm2 start reshim-backend

# Мониторинг в реальном времени
pm2 monit
```

### Резервное копирование БД

```powershell
# Ручной запуск backup
C:\inetpub\reshim\scripts\backup.ps1
```

### Проверка базы данных

```powershell
# Подключение к БД
psql -U reshim_user -d reshim_production

# Введите пароль: Reshim2025SecurePassword!
# (или тот который установили в скрипте)

# Список таблиц
\dt

# Выход
\q
```

---

## ⚠️ Важно после установки

### 1. Безопасность

- [ ] Смените пароль БД на более надежный
- [ ] Настройте Firewall (разрешите порты 80, 443)
- [ ] Обновите JWT_SECRET в .env (если нужно)

### 2. Production настройки

- [ ] Настройте IIS Reverse Proxy (см. WINDOWS_SERVER_DEPLOYMENT.md)
- [ ] Установите SSL сертификат
- [ ] Настройте доменное имя (api.reshim.ru)
- [ ] Обновите CORS_ORIGIN в .env на реальный домен

### 3. Резервное копирование

- [ ] Настройте Task Scheduler для автоматического backup:
  ```
  Откройте Task Scheduler
  Create Task -> Daily 02:00
  Program: powershell.exe
  Arguments: -File "C:\inetpub\reshim\scripts\backup.ps1"
  ```

---

## 🆘 Если что-то пошло не так

### Проблема: "Execution policy"

```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force
```

### Проблема: Node.js не установлен

```powershell
# Скачайте вручную с https://nodejs.org/
# Установите LTS версию
```

### Проблема: PostgreSQL не найден

```powershell
# Добавьте в PATH:
$env:Path += ";C:\Program Files\PostgreSQL\14\bin"
```

### Проблема: Приложение не запускается

```powershell
# Проверьте логи
pm2 logs reshim-backend --lines 100

# Проверьте .env файл
notepad C:\inetpub\reshim\backend\.env

# Проверьте подключение к БД
psql -U reshim_user -d reshim_production
```

### Проблема: Порт 8000 занят

```powershell
# Найдите процесс на порту 8000
netstat -ano | findstr :8000

# Завершите процесс (замените PID на реальный)
taskkill /PID <PID> /F
```

---

## 📞 Полная документация

Смотрите **WINDOWS_SERVER_DEPLOYMENT.md** для:
- Детальной настройки IIS
- SSL сертификатов
- Мониторинга
- Troubleshooting

---

## 🎉 Готово!

После выполнения всех шагов у вас будет:

✅ Backend запущен на порту 8000  
✅ База данных PostgreSQL настроена  
✅ PM2 управляет процессом  
✅ Автозапуск при перезагрузке сервера  
✅ Логирование работает  
✅ Резервное копирование готово  

**Следующий шаг:** Настройте IIS и SSL для production!

---

**Версия:** 1.0  
**Дата:** 17 ноября 2025
