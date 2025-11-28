# DELO Platform - Маркетплейс задач и услуг

## Overview
DELO - это русскоязычная платформа маркетплейса, связывающая заказчиков (постеров) с исполнителями (таскерами). Платформа позволяет пользователям публиковать задачи, просматривать доступные возможности, отправлять отклики, общаться в чате и оставлять отзывы. Поддерживает три роли: Заказчик, Исполнитель и Оба.

## User Preferences
Preferred communication style: Simple, everyday language (Russian).

## System Architecture

### Frontend Architecture
- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript
- **UI**: Radix UI primitives + Tailwind CSS v4
- **Animations**: Motion library
- **State**: Context API (AppContext)
- **Auth**: js-cookie для хранения токенов
- **Real-time**: Socket.io Client
- **Port**: 5000

### Backend Architecture  
- **Framework**: Express.js + TypeScript
- **Architecture**: Controller → Service → Repository
- **Security**: Helmet, CORS, rate limiting, Bcrypt, JWT
- **Logging**: Winston + Morgan
- **Validation**: Joi
- **Real-time**: Socket.io
- **Port**: 8000

### Database Architecture
- **DBMS**: PostgreSQL 14+
- **Tables**: users, categories, tasks, offers, reviews, notifications, refresh_tokens, password_reset_tokens, conversations, messages
- **Features**: 15+ индексов, 12+ триггеров, полнотекстовый поиск на русском

### Authentication System
**Dual-Token JWT Strategy:**
- **Access Token**: 15 минут, для API запросов
- **Refresh Token**: 7 дней, хешируется SHA-256, хранится в БД
- **Token Rotation**: При обновлении старый токен удаляется
- **Cookies**: `access` и `refresh` через js-cookie

**Endpoints:**
- `POST /auth/register` - Регистрация
- `POST /auth/login` - Вход
- `POST /auth/refresh` - Обновление токенов
- `POST /auth/logout` - Выход
- `GET /auth/me` - Текущий пользователь

## Key Files

### Frontend
- `app/` - Next.js страницы (App Router)
- `components/` - React компоненты
- `hooks/useAuthFetchWithBase.tsx` - Хук для API с авторизацией
- `context/AppContext.tsx` - Глобальное состояние

### Backend
- `backend/src/controllers/` - Контроллеры API
- `backend/src/services/` - Бизнес-логика
- `backend/src/routes/` - Маршруты
- `backend/src/middlewares/auth/` - JWT middleware
- `backend/src/config/database.ts` - Подключение к PostgreSQL

## API Endpoints (38 total)

| Module | Count | Key Endpoints |
|--------|-------|---------------|
| Auth | 8 | register, login, refresh, logout, me |
| Users | 4 | profile, avatar |
| Tasks | 8 | CRUD, my-tasks, complete, cancel |
| Offers | 6 | create, my, for-my-tasks, accept, reject |
| Reviews | 2 | create, user reviews |
| Chat | 6 | conversations, messages, Socket.io |
| Notifications | 3 | list, read |
| Categories | 1 | list |
| Storage | 1 | presigned upload URL |

**Swagger Docs**: http://localhost:8000/api/docs

## Data Format Notes

**IMPORTANT**: API responses use nested format:
```javascript
// Tasks
{ success: true, data: { tasks: [...], pagination: {...} } }

// Offers  
{ success: true, data: { offers: [...], pagination: {...} } }

// Messages
{ success: true, data: { messages: [...], pagination: {...} } }

// Unread count
{ success: true, data: { unread_count: number } }
```

Frontend должен извлекать массивы из `data.data.tasks`, `data.data.offers` и т.д.

## External Dependencies

### Frontend
- next@15, react@19, typescript
- @radix-ui/*, lucide-react, embla-carousel-react
- tailwindcss@4, motion, socket.io-client

### Backend
- express@4.18, typescript, ts-node
- pg@8.11, bcrypt, jsonwebtoken
- helmet, cors, express-rate-limit
- joi, winston, morgan, socket.io

### Services
- PostgreSQL (via Replit or local)
- Replit Object Storage (for avatars)

## Recent Changes (Nov 2025)

### Chat System Implementation
- Created `/messages` page - list of conversations
- Created `/messages/[id]` page - chat with real-time messaging
- Socket.io integration for new messages, typing indicators
- "Написать" button in TaskDetail and offers

### API Fixes
- Fixed data format handling (tasks, offers use nested objects)
- Fixed `req.user.id` vs `req.userId` inconsistency
- Added `/chat` prefix to chat routes
- Fixed unread count field (`unread_count` not `count`)

### Documentation Added
- `README.md` - Full project overview
- `docs/TESTING.md` - Testing instructions
- `docs/ENV.md` - Environment variables
- `WINDOWS_SERVER_DEPLOYMENT.md` - Windows deployment
- `backend/docs/API_ENDPOINTS.md` - API documentation

### Scripts for Windows
- `install.bat` - Install dependencies
- `start-all.bat` / `start-all.ps1` - Start both servers
- `start-backend.bat` - Start backend only
- `start-frontend.bat` - Start frontend only
- `backend/scripts/seed.js` - Seed categories

## Quick Start

```bash
# Install
npm install
cd backend && npm install

# Seed database (categories)
node backend/scripts/seed.js

# Run
npm run dev          # Frontend (port 5000)
cd backend && npm run dev  # Backend (port 8000)
```

## Known Limitations

1. **SMTP not configured** - Password reset emails don't work
2. **Object Storage** - Works only in Replit environment
3. **Empty database** - Need to seed categories before creating tasks

## Environment Variables

See `docs/ENV.md` for full list. Required:
- `DATABASE_URL` or `PG*` variables
- `JWT_SECRET` (must change in production!)
- `CORS_ORIGIN` for production domains
