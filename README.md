# DELO - Платформа, где решаются дела

**Маркетплейс услуг и задач для России** - связываем заказчиков с исполнителями

![DELO Platform](https://img.shields.io/badge/Platform-DELO-blue)
![Node.js](https://img.shields.io/badge/Node.js-20.x-green)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)

---

## Описание проекта

DELO - это современная платформа для публикации задач и поиска исполнителей. Заказчики размещают задачи, исполнители откликаются с предложениями, общаются в чате и оставляют отзывы после выполнения.

### Основные возможности

- **Публикация задач** - создание задач с описанием, бюджетом, дедлайном
- **Отклики исполнителей** - предложения цены и сроков выполнения  
- **Чат в реальном времени** - общение через Socket.io
- **Система отзывов** - рейтинги и отзывы пользователей
- **Профили пользователей** - аватары, статистика, история работ
- **Уведомления** - о новых откликах, сообщениях, статусах задач

---

## Технический стек

### Frontend
- **Next.js 15** - React фреймворк с App Router
- **React 19** - UI библиотека
- **TypeScript** - типизация
- **Tailwind CSS 4** - стилизация
- **Radix UI** - компоненты (Dialog, Tabs, Avatar и др.)
- **Motion** - анимации
- **Socket.io Client** - real-time чат

### Backend
- **Express.js** - Node.js фреймворк
- **TypeScript** - типизация
- **PostgreSQL** - база данных
- **Socket.io** - WebSocket для чата
- **JWT** - аутентификация (access + refresh токены)
- **Bcrypt** - хеширование паролей
- **Joi** - валидация запросов
- **Winston** - логирование

---

## Быстрый старт

### Требования

- Node.js 20+ 
- PostgreSQL 14+
- npm или yarn

### 1. Клонирование репозитория

```bash
git clone <repository-url>
cd delo-platform
```

### 2. Установка зависимостей

```bash
# Frontend (корень проекта)
npm install

# Backend
cd backend
npm install
```

### 3. Настройка базы данных

```bash
# Создать базу данных PostgreSQL
createdb delo_db

# Применить миграции и заполнить категории
cd backend
npm run migrate
npm run seed

# Или используйте seed скрипт из корня проекта:
node backend/scripts/seed.js
```

### 4. Настройка переменных окружения

**Backend (.env в папке backend/):**
```env
PORT=8000
NODE_ENV=development

# PostgreSQL
DATABASE_URL=postgresql://user:password@localhost:5432/delo_db
# Или отдельные переменные:
PGHOST=localhost
PGPORT=5432
PGDATABASE=delo_db
PGUSER=postgres
PGPASSWORD=your_password

# JWT (обязательно замените!)
JWT_SECRET=your_super_secret_key_min_32_chars
JWT_ACCESS_TOKEN_EXPIRY=15m
JWT_REFRESH_TOKEN_EXPIRY=7d

# CORS
CORS_ORIGIN=http://localhost:5000
```

**Frontend (.env.local в корне):**
```env
NEXT_PUBLIC_API_BASE_URL=/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:8000
```

### 5. Запуск в режиме разработки

```bash
# Терминал 1 - Backend
cd backend
npm run dev

# Терминал 2 - Frontend
npm run dev
```

Приложение доступно:
- **Frontend:** http://localhost:5000
- **Backend API:** http://localhost:8000/api/v1
- **Swagger Docs:** http://localhost:8000/api/docs

---

## Структура проекта

```
delo-platform/
├── app/                    # Next.js App Router страницы
│   ├── page.tsx           # Главная страница
│   ├── login/             # Страница входа
│   ├── register/          # Страница регистрации
│   ├── tasks/             # Список задач
│   ├── tasks/[id]/        # Детали задачи
│   ├── create-task/       # Создание задачи
│   ├── my-profile/        # Профиль пользователя
│   ├── edit-profile/      # Редактирование профиля
│   ├── my-offers/         # Мои отклики
│   ├── messages/          # Список диалогов
│   └── messages/[id]/     # Чат
├── components/            # React компоненты
│   ├── ui/               # UI компоненты (Button, Card, etc.)
│   ├── Header.tsx        # Шапка сайта
│   ├── Footer.tsx        # Подвал
│   ├── TaskDetail.tsx    # Детали задачи
│   ├── MessagesPanel.tsx # Панель сообщений
│   └── ...
├── hooks/                 # React хуки
│   └── useAuthFetchWithBase.tsx  # Хук для API запросов
├── context/               # React контексты
│   └── AppContext.tsx    # Глобальное состояние
├── backend/               # Express.js Backend
│   ├── src/
│   │   ├── controllers/  # Контроллеры API
│   │   ├── services/     # Бизнес-логика
│   │   ├── repositories/ # Работа с БД
│   │   ├── routes/       # Маршруты API
│   │   ├── middlewares/  # Middleware (auth, validation)
│   │   ├── config/       # Конфигурация
│   │   └── utils/        # Утилиты
│   ├── docs/             # Документация API
│   └── package.json
├── docs/                  # Документация проекта
│   ├── API_ENDPOINTS.md  # Описание всех API
│   ├── ENV.md            # Переменные окружения
│   └── TESTING.md        # Инструкция по тестированию
└── public/               # Статические файлы
```

---

## API Endpoints

Полная документация: `backend/docs/API_ENDPOINTS.md`

| Модуль | Endpoints | Описание |
|--------|-----------|----------|
| Auth | 8 | Регистрация, вход, токены, сброс пароля |
| Users | 4 | Профиль, аватар, настройки |
| Tasks | 7 | CRUD задач, статусы |
| Offers | 6 | Отклики, принятие/отклонение |
| Reviews | 2 | Создание и просмотр отзывов |
| Chat | 6 | Диалоги, сообщения, Socket.io |
| Notifications | 3 | Уведомления пользователя |
| Categories | 1 | Список категорий |
| Storage | 1 | Загрузка файлов |

**Всего: 38 endpoints**

---

## Скрипты

### Frontend
```bash
npm run dev      # Запуск в режиме разработки
npm run build    # Сборка для production
npm run start    # Запуск production сборки
npm run lint     # Проверка кода
```

### Backend
```bash
npm run dev      # Запуск с nodemon
npm run build    # Компиляция TypeScript
npm run start    # Запуск production
npm run db:push  # Применить схему к БД
```

---

## Развертывание

### На Windows Server

Подробная инструкция: `WINDOWS_SERVER_DEPLOYMENT.md`

Краткие шаги:
1. Установить Node.js 20+, PostgreSQL 14+
2. Скопировать проект
3. Настроить .env файлы
4. `npm install` для frontend и backend
5. Запустить через PM2 или NSSM как Windows Service

### Скрипты для Windows

```powershell
# Запуск всего проекта
.\start-all.ps1

# Только backend
.\start-backend.ps1

# Только frontend
.\start-frontend.ps1
```

---

## Тестирование

Подробная инструкция: `docs/TESTING.md`

### Минимальные шаги:
1. Запустить backend и frontend
2. Зарегистрировать пользователя через /register
3. Войти через /login
4. Создать задачу через /create-task
5. Проверить отклики, чат, профиль

---

## Документация

| Файл | Описание |
|------|----------|
| `README.md` | Этот файл - обзор проекта |
| `backend/docs/API_ENDPOINTS.md` | Полная документация API |
| `docs/ENV.md` | Переменные окружения |
| `docs/TESTING.md` | Инструкция по тестированию |
| `WINDOWS_SERVER_DEPLOYMENT.md` | Развертывание на Windows |
| `replit.md` | Информация для Replit |

---

## Лицензия

MIT License

---

## Контакты

DELO Development Team
