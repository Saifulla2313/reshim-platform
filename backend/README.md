# Reshim Backend API

Backend API для платформы Reshim - сервис поиска исполнителей для различных задач.

## ✅ Статус: Фаза 0 завершена!

**Проект полностью настроен и готов к разработке!**

## 🚀 Технологический стек

- **Node.js** (v18+)
- **TypeScript** (v5+)
- **Express.js** - веб-фреймворк
- **PostgreSQL** - база данных
- **JWT** - аутентификация
- **Bcrypt** - хеширование паролей
- **Joi** - валидация данных
- **Winston** - логирование

## 📁 Структура проекта

```
backend/
├── src/
│   ├── config/           # Конфигурация приложения
│   ├── controllers/      # Контроллеры (обработка запросов)
│   ├── middlewares/      # Middleware функции
│   ├── models/           # Модели данных
│   ├── routes/           # Определение маршрутов
│   ├── services/         # Бизнес-логика
│   ├── types/            # TypeScript типы и интерфейсы
│   ├── utils/            # Утилиты и хелперы
│   ├── validators/       # Схемы валидации
│   ├── database/         # Работа с БД
│   │   ├── migrations/   # Миграции БД
│   │   └── seeds/        # Начальные данные
│   ├── app.ts            # Настройка Express приложения
│   └── server.ts         # Точка входа
├── dist/                 # Скомпилированный код
├── logs/                 # Логи приложения
├── uploads/              # Загруженные файлы
├── .env                  # Переменные окружения
├── .env.example          # Пример переменных окружения
├── package.json
├── tsconfig.json
└── README.md
```

## 🛠️ Установка и запуск

### 1. Установка зависимостей

```bash
cd backend
npm install
```

### 2. Настройка переменных окружения

```bash
cp .env.example .env
# Отредактируйте .env файл с вашими настройками
```

### 3. Настройка базы данных

```bash
# Создайте базу данных PostgreSQL
createdb reshim_db

# Запустите миграции
npm run migrate
```

### 4. Запуск в режиме разработки

```bash
npm run dev
```

### 5. Сборка для production

```bash
npm run build
npm start
```

## 📝 Доступные команды

```bash
npm run dev          # Запуск в режиме разработки с hot-reload
npm run build        # Компиляция TypeScript в JavaScript
npm start            # Запуск production версии
npm run lint         # Проверка кода с помощью ESLint
npm run lint:fix     # Автоматическое исправление ошибок ESLint
npm test             # Запуск тестов
npm run test:watch   # Запуск тестов в watch режиме
npm run migrate      # Запуск миграций БД
npm run seed         # Заполнение БД тестовыми данными
```

## 🔐 Аутентификация

API использует JWT токены для аутентификации:

1. **Access Token** - короткоживущий токен (15 минут)
2. **Refresh Token** - долгоживущий токен (7 дней)

Добавьте токен в заголовок запроса:

```
Authorization: Bearer <your_access_token>
```

## 📚 API Документация

Подробная документация API доступна в файле [API_ENDPOINTS.md](../API_ENDPOINTS.md)

### Основные эндпоинты:

- **Auth**: `/api/v1/auth/*` - регистрация, вход, обновление токена
- **Users**: `/api/v1/users/*` - управление пользователями
- **Tasks**: `/api/v1/tasks/*` - управление задачами
- **Offers**: `/api/v1/offers/*` - управление откликами
- **Reviews**: `/api/v1/reviews/*` - управление отзывами
- **Categories**: `/api/v1/categories/*` - категории задач

## 🗄️ База данных

Схема базы данных описана в [DATABASE_SCHEMA.md](../DATABASE_SCHEMA.md)

### Основные таблицы:

- `users` - пользователи
- `tasks` - задачи
- `offers` - отклики
- `reviews` - отзывы
- `categories` - категории
- `notifications` - уведомления

## 🔒 Безопасность

- Хеширование паролей с помощью bcrypt
- JWT токены для аутентификации
- Helmet для защиты HTTP заголовков
- Rate limiting для предотвращения DDoS
- CORS настройки
- Валидация всех входящих данных
- SQL injection защита через параметризованные запросы

## 📊 Логирование

Приложение использует Winston для логирования:

- **Console** - в режиме разработки
- **File** - в production (logs/app.log)
- Уровни: error, warn, info, debug

## 🧪 Тестирование

```bash
# Запуск всех тестов
npm test

# Запуск с покрытием кода
npm test -- --coverage

# Запуск в watch режиме
npm run test:watch
```

## 🚀 Деплой

### Production checklist:

- [ ] Установите NODE_ENV=production
- [ ] Настройте безопасные JWT секреты
- [ ] Настройте PostgreSQL с SSL
- [ ] Настройте reverse proxy (nginx)
- [ ] Настройте SSL сертификаты
- [ ] Настройте логирование
- [ ] Настройте мониторинг
- [ ] Настройте бэкапы БД

## 📞 Поддержка

Если у вас возникли вопросы, обратитесь к документации:

- [BACKEND_REQUIREMENTS.md](../BACKEND_REQUIREMENTS.md) - требования
- [API_ENDPOINTS.md](../API_ENDPOINTS.md) - API документация
- [DATABASE_SCHEMA.md](../DATABASE_SCHEMA.md) - схема БД
- [AUTHENTICATION.md](../AUTHENTICATION.md) - аутентификация
- [BUSINESS_LOGIC.md](../BUSINESS_LOGIC.md) - бизнес-логика
- [BACKEND_TASKS.md](../BACKEND_TASKS.md) - список задач

## 📄 Лицензия

MIT

