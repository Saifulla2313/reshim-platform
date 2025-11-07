# Настройка проекта в Replit

## 📋 Обзор

Этот проект "Решим" представляет собой платформу для публикации задач и поиска исполнителей. Проект состоит из двух частей:

- **Frontend**: Next.js 16 с React 19, TypeScript, Tailwind CSS (корневая директория)
- **Backend**: Express.js с TypeScript, PostgreSQL (директория `/backend`)

## 🚀 Быстрый старт в Replit

### 1. Переменные окружения

Для работы приложения необходимо настроить следующие переменные окружения в Replit Secrets:

#### Frontend (.env.local)
```bash
# ВАЖНО: Backend API работает на порту 8000, НЕ 5000!
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_APP_NAME=Решим
```

> **⚠️ Важно:** Frontend работает на порту **5000**, а Backend API на порту **8000**.  
> При разработке нужно запустить оба сервера одновременно!

#### Backend (backend/.env)
```bash
# Сервер
PORT=8000
NODE_ENV=development

# База данных PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=reshim_db
DB_USER=postgres
DB_PASSWORD=your_password_here
DB_SSL=false

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_ACCESS_TOKEN_EXPIRY=15m
JWT_REFRESH_TOKEN_EXPIRY=7d

# CORS
CORS_ORIGIN=http://localhost:5000
```

### 2. Установка зависимостей

Frontend (выполняется автоматически):
```bash
npm install
```

Backend (если нужно):
```bash
cd backend
npm install
```

### 3. Настройка базы данных

Для работы backend требуется PostgreSQL. В Replit можно использовать встроенную PostgreSQL database:

1. Откройте вкладку "Database" в Replit
2. Создайте новую PostgreSQL базу данных
3. Используйте предоставленные Replit переменные окружения (DATABASE_URL, PGHOST, PGPORT, etc.)

Выполните миграции:
```bash
cd backend
npm run migrate
npm run seed  # опционально, для тестовых данных
```

### 4. Запуск проекта

В Replit проект запускается автоматически через workflow, который выполняет:
```bash
npm run dev
```

Это запустит Next.js dev server на порту 5000, доступный по адресу:
- Локально: `http://localhost:5000`
- В Replit: через встроенный webview

## 🔧 Конфигурация Replit

### Workflow
Проект настроен на запуск frontend через workflow:
- **Команда**: `npm run dev`
- **Порт**: 5000 (обязательно для webview в Replit)
- **Host**: 0.0.0.0 (для доступа из браузера)

### Backend запуск (обязательно для API!)
Backend работает отдельно на порту **8000** и должен быть запущен одновременно с frontend:
```bash
cd backend
npm run dev
```

> **⚠️ Критично:** Без запущенного backend на порту 8000, все API запросы с frontend будут падать с ошибкой подключения. Frontend отправляет запросы на `http://localhost:8000/api/v1`.

## 📁 Структура проекта

```
/
├── app/                    # Next.js App Router pages
├── components/            # React компоненты
│   ├── ui/               # UI компоненты (buttons, inputs, etc.)
│   ├── Login.tsx
│   ├── Register.tsx
│   ├── HomePage.tsx
│   └── ...
├── context/              # React Context providers
├── backend/              # Express.js Backend API
│   ├── src/
│   │   ├── config/       # Конфигурация (DB, JWT, App)
│   │   ├── database/     # Миграции и seeds
│   │   ├── types/        # TypeScript типы
│   │   └── utils/        # Утилиты
│   └── package.json
├── public/               # Статические файлы
├── package.json          # Frontend dependencies
└── README.md
```

## 📚 Документация

Проект содержит подробную документацию:

- `README.md` - Основная документация Next.js
- `STATUS.md` - Статус разработки проекта
- `DATABASE_SCHEMA.md` - Схема базы данных PostgreSQL
- `API_ENDPOINTS.md` - Документация API endpoints
- `BACKEND_README.md` - Документация backend
- `BACKEND_TASKS.md` - Список задач для разработки
- `AUTHENTICATION.md` - Система аутентификации
- `BUSINESS_LOGIC.md` - Бизнес-правила
- `INTEGRATION_GUIDE.md` - Руководство по интеграции frontend-backend

## 🔐 Безопасность

- Не коммитьте .env файлы (они в .gitignore)
- Используйте Replit Secrets для хранения чувствительных данных
- Измените JWT_SECRET на production
- Backend использует bcrypt для хеширования паролей
- Реализован rate limiting для защиты от атак

## ⚠️ Важные замечания для Replit

1. **Порт 5000 обязателен** для webview - не меняйте его
2. **Host 0.0.0.0** обязателен для доступа извне
3. Backend должен работать на другом порту (8000)
4. Используйте встроенную PostgreSQL database от Replit
5. CORS настроен на localhost:5000 для dev режима

## 🐛 Устранение неполадок

### Frontend не запускается
```bash
# Очистите кеш и переустановите зависимости
rm -rf .next node_modules package-lock.json
npm install
npm run dev
```

### Backend ошибки подключения к БД
- Проверьте переменные окружения в backend/.env
- Убедитесь что PostgreSQL запущена в Replit
- Проверьте что миграции выполнены: `cd backend && npm run migrate`

### Ошибки TypeScript/LSP
- Backend использует отдельный tsconfig.json
- LSP ошибки в backend/src/config/ - это нормально до установки зависимостей
- Выполните `cd backend && npm install`

## 🎯 Следующие шаги

1. Настройте переменные окружения
2. Создайте PostgreSQL database в Replit
3. Запустите frontend (npm run dev)
4. Запустите backend отдельно (cd backend && npm run dev)
5. Откройте webview и проверьте работу приложения
6. Следуйте BACKEND_TASKS.md для дальнейшей разработки

## 📞 Поддержка

Для вопросов обращайтесь к документации в корне проекта или проверьте STATUS.md для текущего состояния разработки.
