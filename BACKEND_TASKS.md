# Backend Tasks - Платформа "Решим"

## 📋 Полный список заданий для Backend разработчика

Этот документ содержит пошаговый список всех задач для разработки backend части платформы "Решим". Задачи разделены на фазы и приоритизированы.

---

## 🎯 Обозначения

- ✅ **Критично** - обязательно для MVP
- 🔶 **Важно** - необходимо для полноценной работы
- 🔵 **Желательно** - улучшает UX, но не критично
- 🟢 **Опционально** - можно отложить на потом

**Оценка сложности:**
- 🟢 Легко (1-2 часа)
- 🟡 Средне (3-6 часов)
- 🔴 Сложно (1-2 дня)
- 🟣 Очень сложно (3+ дня)

---

## 📦 Фаза 0: Подготовка и настройка проекта

### Задача 0.1: Инициализация проекта ✅ 🟢
**Приоритет:** Критично  
**Сложность:** Легко (1-2 часа)

**Описание:**
Создать структуру проекта и настроить базовое окружение.

**Шаги:**
1. Создать директорию проекта `backend/`
2. Инициализировать npm проект: `npm init -y`
3. Установить основные зависимости:
   ```bash
   npm install express cors dotenv bcrypt jsonwebtoken
   npm install --save-dev typescript @types/node @types/express ts-node nodemon
   ```
4. Создать структуру папок:
   ```
   backend/
   ├── src/
   │   ├── config/
   │   ├── controllers/
   │   ├── models/
   │   ├── routes/
   │   ├── middleware/
   │   ├── services/
   │   ├── utils/
   │   └── app.ts
   ├── migrations/
   ├── tests/
   ├── .env.example
   ├── .gitignore
   ├── package.json
   └── tsconfig.json
   ```
5. Настроить TypeScript (`tsconfig.json`)
6. Создать `.env.example` с переменными окружения
7. Настроить скрипты в `package.json`:
   ```json
   {
     "scripts": {
       "dev": "nodemon src/app.ts",
       "build": "tsc",
       "start": "node dist/app.js",
       "test": "jest"
     }
   }
   ```

**Результат:**
- ✅ Проект инициализирован
- ✅ Зависимости установлены
- ✅ Структура папок создана
- ✅ TypeScript настроен

**Документация:** BACKEND_REQUIREMENTS.md, INTEGRATION_GUIDE.md

---

### Задача 0.2: Настройка базы данных PostgreSQL ✅ 🟡
**Приоритет:** Критично  
**Сложность:** Средне (3-4 часа)

**Описание:**
Установить PostgreSQL, создать базу данных и настроить подключение.

**Шаги:**
1. Установить PostgreSQL 14+ (если еще не установлен)
2. Создать базу данных:
   ```sql
   CREATE DATABASE reshim_db;
   CREATE USER reshim_user WITH PASSWORD 'secure_password';
   GRANT ALL PRIVILEGES ON DATABASE reshim_db TO reshim_user;
   ```
3. Установить pg (PostgreSQL клиент для Node.js):
   ```bash
   npm install pg
   npm install --save-dev @types/pg
   ```
4. Создать файл `src/config/database.ts`:
   ```typescript
   import { Pool } from 'pg';
   
   const pool = new Pool({
     host: process.env.DB_HOST || 'localhost',
     port: parseInt(process.env.DB_PORT || '5432'),
     database: process.env.DB_NAME || 'reshim_db',
     user: process.env.DB_USER || 'reshim_user',
     password: process.env.DB_PASSWORD,
     max: 20,
     idleTimeoutMillis: 30000,
     connectionTimeoutMillis: 2000,
   });
   
   export default pool;
   ```
5. Добавить переменные в `.env`:
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=reshim_db
   DB_USER=reshim_user
   DB_PASSWORD=your_password
   ```
6. Протестировать подключение

**Результат:**
- ✅ PostgreSQL установлен и настроен
- ✅ База данных создана
- ✅ Подключение работает

**Документация:** DATABASE_SCHEMA.md

---

### Задача 0.3: Создание схемы базы данных ✅ 🔴
**Приоритет:** Критично  
**Сложность:** Сложно (1-2 дня)

**Описание:**
Создать все таблицы, индексы, триггеры и начальные данные согласно схеме.

**Шаги:**
1. Создать миграционные файлы в `migrations/`:
   - `001_create_users_table.sql`
   - `002_create_categories_table.sql`
   - `003_create_tasks_table.sql`
   - `004_create_offers_table.sql`
   - `005_create_reviews_table.sql`
   - `006_create_notifications_table.sql`
   - `007_create_password_reset_tokens_table.sql`
   - `008_create_indexes.sql`
   - `009_create_triggers.sql`
   - `010_seed_categories.sql`

2. Реализовать каждую таблицу из DATABASE_SCHEMA.md

3. Создать все индексы для оптимизации

4. Создать триггеры:
   - `update_updated_at_column()` - автообновление updated_at
   - `update_user_rating()` - пересчет рейтинга
   - `update_offers_count()` - счетчик откликов
   - `reject_other_offers()` - автоотклонение при принятии

5. Заполнить справочник категорий (11 категорий)

6. Создать скрипт для запуска миграций:
   ```typescript
   // src/utils/migrate.ts
   import fs from 'fs';
   import path from 'path';
   import pool from '../config/database';
   
   async function runMigrations() {
     const migrationsDir = path.join(__dirname, '../../migrations');
     const files = fs.readdirSync(migrationsDir).sort();
     
     for (const file of files) {
       if (file.endsWith('.sql')) {
         console.log(`Running migration: ${file}`);
         const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
         await pool.query(sql);
       }
     }
     
     console.log('All migrations completed!');
   }
   
   runMigrations().catch(console.error);
   ```

**Результат:**
- ✅ Все 8 таблиц созданы
- ✅ Индексы добавлены
- ✅ Триггеры работают
- ✅ Категории загружены

**Документация:** DATABASE_SCHEMA.md

---

## 🔐 Фаза 1: Аутентификация и авторизация

### Задача 1.1: Регистрация пользователей ✅ 🟡
**Приоритет:** Критично  
**Сложность:** Средне (4-6 часов)

**Описание:**
Реализовать эндпоинт регистрации с валидацией и хешированием пароля.

**Шаги:**
1. Создать `src/controllers/auth.controller.ts`
2. Реализовать функцию `register`:
   - Валидация входных данных (name, email, password)
   - Проверка уникальности email
   - Хеширование пароля (bcrypt, 10 раундов)
   - Создание пользователя в БД
   - Генерация JWT токена
   - Возврат данных пользователя + токен

3. Создать `src/routes/auth.routes.ts`:
   ```typescript
   import express from 'express';
   import { register, login } from '../controllers/auth.controller';
   
   const router = express.Router();
   
   router.post('/register', register);
   router.post('/login', login);
   
   export default router;
   ```

4. Добавить валидацию с помощью express-validator:
   ```bash
   npm install express-validator
   ```

5. Создать middleware для валидации:
   ```typescript
   // src/middleware/validation.middleware.ts
   import { body, validationResult } from 'express-validator';
   
   export const registerValidation = [
     body('name').trim().isLength({ min: 2 }).withMessage('Имя должно содержать минимум 2 символа'),
     body('email').isEmail().normalizeEmail().withMessage('Введите корректный email'),
     body('password').isLength({ min: 6 }).withMessage('Пароль должен содержать минимум 6 символов'),
   ];
   ```

6. Настроить JWT:
   ```typescript
   // src/config/jwt.ts
   import jwt from 'jsonwebtoken';
   
   export const generateToken = (userId: string, email: string, role: string | null) => {
     return jwt.sign(
       { userId, email, role },
       process.env.JWT_SECRET!,
       { expiresIn: '24h' }
     );
   };
   ```

**Результат:**
- ✅ POST `/api/v1/auth/register` работает
- ✅ Валидация данных реализована
- ✅ Пароли хешируются
- ✅ JWT токены генерируются

**Тесты:**
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Иван Иванов",
    "email": "ivan@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

**Документация:** API_ENDPOINTS.md (пункт 1), AUTHENTICATION.md

---

### Задача 1.2: Вход в систему ✅ 🟡
**Приоритет:** Критично  
**Сложность:** Средне (3-4 часа)

**Описание:**
Реализовать эндпоинт входа с проверкой пароля и генерацией токена.

**Шаги:**
1. Реализовать функцию `login` в `auth.controller.ts`:
   - Валидация email и password
   - Поиск пользователя по email
   - Проверка активности аккаунта
   - Сравнение паролей (bcrypt.compare)
   - Генерация JWT токена
   - Обновление last_login_at
   - Возврат данных пользователя + токен

2. Добавить rate limiting для защиты от брутфорса:
   ```bash
   npm install express-rate-limit
   ```
   ```typescript
   import rateLimit from 'express-rate-limit';
   
   const loginLimiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 минут
     max: 5, // 5 попыток
     message: 'Слишком много попыток входа. Попробуйте позже.',
   });
   
   router.post('/login', loginLimiter, login);
   ```

3. Добавить логирование попыток входа:
   ```typescript
   // src/utils/logger.ts
   import winston from 'winston';
   
   const logger = winston.createLogger({
     level: 'info',
     format: winston.format.json(),
     transports: [
       new winston.transports.File({ filename: 'error.log', level: 'error' }),
       new winston.transports.File({ filename: 'combined.log' }),
     ],
   });
   
   export default logger;
   ```

**Результат:**
- ✅ POST `/api/v1/auth/login` работает
- ✅ Проверка пароля реализована
- ✅ Rate limiting настроен
- ✅ Логирование работает

**Тесты:**
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ivan@example.com",
    "password": "password123",
    "rememberMe": false
  }'
```

**Документация:** API_ENDPOINTS.md (пункт 2), AUTHENTICATION.md

---

### Задача 1.3: Middleware аутентификации ✅ 🟢
**Приоритет:** Критично  
**Сложность:** Легко (2-3 часа)

**Описание:**
Создать middleware для проверки JWT токена и защиты маршрутов.

**Шаги:**
1. Создать `src/middleware/auth.middleware.ts`:
   ```typescript
   import { Request, Response, NextFunction } from 'express';
   import jwt from 'jsonwebtoken';
   import pool from '../config/database';
   
   export interface AuthRequest extends Request {
     user?: {
       id: string;
       email: string;
       role: string | null;
     };
   }
   
   export const authenticateToken = async (
     req: AuthRequest,
     res: Response,
     next: NextFunction
   ) => {
     try {
       const authHeader = req.headers['authorization'];
       const token = authHeader && authHeader.split(' ')[1];
       
       if (!token) {
         return res.status(401).json({
           success: false,
           message: 'Токен не предоставлен'
         });
       }
       
       const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
       
       // Проверить пользователя в БД
       const result = await pool.query(
         'SELECT id, email, role, is_active FROM users WHERE id = $1',
         [decoded.userId]
       );
       
       if (result.rows.length === 0 || !result.rows[0].is_active) {
         return res.status(401).json({
           success: false,
           message: 'Пользователь не найден или неактивен'
         });
       }
       
       req.user = {
         id: result.rows[0].id,
         email: result.rows[0].email,
         role: result.rows[0].role
       };
       
       next();
     } catch (error) {
       if (error.name === 'TokenExpiredError') {
         return res.status(401).json({
           success: false,
           message: 'Токен истек'
         });
       }
       
       return res.status(403).json({
         success: false,
         message: 'Недействительный токен'
       });
     }
   };
   ```

2. Создать middleware для проверки роли:
   ```typescript
   export const requireRole = (...allowedRoles: string[]) => {
     return (req: AuthRequest, res: Response, next: NextFunction) => {
       if (!req.user) {
         return res.status(401).json({
           success: false,
           message: 'Требуется аутентификация'
         });
       }
       
       if (!allowedRoles.includes(req.user.role || '')) {
         return res.status(403).json({
           success: false,
           message: 'Недостаточно прав'
         });
       }
       
       next();
     };
   };
   ```

3. Применить middleware к защищенным маршрутам

**Результат:**
- ✅ Middleware аутентификации работает
- ✅ Проверка роли реализована
- ✅ Защищенные маршруты настроены

**Документация:** AUTHENTICATION.md

---

### Задача 1.4: Получение текущего пользователя ✅ 🟢
**Приоритет:** Критично  
**Сложность:** Легко (1-2 часа)

**Описание:**
Реализовать эндпоинт для получения данных текущего пользователя.

**Шаги:**
1. Добавить функцию `getCurrentUser` в `auth.controller.ts`
2. Получить данные пользователя из БД по ID из токена
3. Вернуть полные данные профиля

**Результат:**
- ✅ GET `/api/v1/auth/me` работает

**Документация:** API_ENDPOINTS.md (пункт 3)

---

### Задача 1.5: Восстановление пароля 🔶 🟡
**Приоритет:** Важно  
**Сложность:** Средне (4-5 часов)

**Описание:**
Реализовать функционал восстановления пароля через email.

**Шаги:**
1. Установить nodemailer:
   ```bash
   npm install nodemailer
   npm install --save-dev @types/nodemailer
   ```

2. Настроить email сервис:
   ```typescript
   // src/services/email.service.ts
   import nodemailer from 'nodemailer';
   
   const transporter = nodemailer.createTransport({
     host: process.env.SMTP_HOST,
     port: parseInt(process.env.SMTP_PORT || '587'),
     secure: false,
     auth: {
       user: process.env.SMTP_USER,
       pass: process.env.SMTP_PASS,
     },
   });
   
   export const sendPasswordResetEmail = async (email: string, token: string) => {
     const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
     
     await transporter.sendMail({
       from: process.env.SMTP_FROM,
       to: email,
       subject: 'Восстановление пароля - Решим',
       html: `
         <p>Вы запросили восстановление пароля.</p>
         <p>Перейдите по ссылке для сброса пароля:</p>
         <a href="${resetUrl}">${resetUrl}</a>
         <p>Ссылка действительна в течение 1 часа.</p>
       `,
     });
   };
   ```

3. Реализовать POST `/auth/forgot-password`:
   - Проверить существование email
   - Сгенерировать токен (crypto.randomBytes)
   - Сохранить токен в БД с временем истечения
   - Отправить email

4. Реализовать POST `/auth/reset-password`:
   - Проверить токен
   - Проверить срок действия
   - Обновить пароль
   - Пометить токен как использованный

**Результат:**
- ✅ Восстановление пароля работает
- ✅ Email отправляются

**Документация:** API_ENDPOINTS.md (пункты 5), AUTHENTICATION.md

---

## 📋 Фаза 2: Управление задачами

### Задача 2.1: Получение списка задач ✅ 🟡
**Приоритет:** Критично  
**Сложность:** Средне (4-5 часов)

**Описание:**
Реализовать эндпоинт для получения списка задач с фильтрацией, сортировкой и пагинацией.

**Шаги:**
1. Создать `src/controllers/task.controller.ts`
2. Реализовать функцию `getTasks`:
   - Парсинг query параметров (category, status, location, minPrice, maxPrice, sortBy, page, limit, search)
   - Построение SQL запроса с фильтрами
   - Применение сортировки
   - Пагинация (LIMIT, OFFSET)
   - Full-text search (если есть search параметр)
   - Подсчет общего количества
   - Возврат задач + метаданные пагинации

3. Создать `src/routes/task.routes.ts`

4. Оптимизировать запрос с JOIN для получения данных автора и категории

**Результат:**
- ✅ GET `/api/v1/tasks` работает
- ✅ Фильтрация реализована
- ✅ Сортировка работает
- ✅ Пагинация настроена

**Документация:** API_ENDPOINTS.md (пункт 9), BUSINESS_LOGIC.md

---

### Задача 2.2: Получение задачи по ID ✅ 🟢
**Приоритет:** Критично  
**Сложность:** Легко (2-3 часа)

**Описание:**
Реализовать эндпоинт для получения детальной информации о задаче.

**Шаги:**
1. Реализовать функцию `getTaskById`
2. Получить задачу с JOIN автора и категории
3. Увеличить счетчик просмотров (views_count)
4. Вернуть полные данные

**Результат:**
- ✅ GET `/api/v1/tasks/:taskId` работает

**Документация:** API_ENDPOINTS.md (пункт 10)

---

### Задача 2.3: Создание задачи ✅ 🟡
**Приоритет:** Критично  
**Сложность:** Средне (4-5 часов)

**Описание:**
Реализовать эндпоинт для создания новой задачи.

**Шаги:**
1. Защитить маршрут middleware аутентификации
2. Проверить роль пользователя (poster или both)
3. Валидировать все поля согласно BUSINESS_LOGIC.md:
   - title: 5-200 символов
   - description: минимум 50 символов
   - category: существует в справочнике
   - budget: корректный тип и значения
   - deadline: дата в будущем
   - location: минимум 5 символов

4. Создать задачу в БД со статусом 'open'
5. Вернуть созданную задачу

**Результат:**
- ✅ POST `/api/v1/tasks` работает
- ✅ Валидация реализована
- ✅ Проверка прав работает

**Документация:** API_ENDPOINTS.md (пункт 11), BUSINESS_LOGIC.md

---

### Задача 2.4: Редактирование задачи 🔶 🟡
**Приоритет:** Важно  
**Сложность:** Средне (3-4 часа)

**Описание:**
Реализовать эндпоинт для редактирования задачи.

**Шаги:**
1. Проверить, что пользователь - автор задачи
2. Проверить статус задачи (нельзя редактировать completed/cancelled)
3. Применить ограничения для задач in_progress
4. Обновить только разрешенные поля
5. Обновить updated_at (автоматически через триггер)

**Результат:**
- ✅ PUT `/api/v1/tasks/:taskId` работает
- ✅ Бизнес-правила соблюдены

**Документация:** API_ENDPOINTS.md (пункт 12), BUSINESS_LOGIC.md

---

### Задача 2.5: Удаление задачи 🔶 🟢
**Приоритет:** Важно  
**Сложность:** Легко (2-3 часа)

**Описание:**
Реализовать эндпоинт для удаления задачи.

**Шаги:**
1. Проверить права (только автор)
2. Проверить статус (только open)
3. Если есть отклики - перевести в cancelled
4. Иначе - soft delete (is_active = false)
5. Отправить уведомления исполнителям

**Результат:**
- ✅ DELETE `/api/v1/tasks/:taskId` работает

**Документация:** API_ENDPOINTS.md (пункт 13), BUSINESS_LOGIC.md

---

### Задача 2.6: Получение моих задач ✅ 🟢
**Приоритет:** Критично  
**Сложность:** Легко (2-3 часа)

**Описание:**
Реализовать эндпоинт для получения задач текущего пользователя.

**Шаги:**
1. Получить задачи где author_id = current_user_id
2. Применить фильтры по статусу
3. Добавить пагинацию

**Результат:**
- ✅ GET `/api/v1/tasks/my` работает

**Документация:** API_ENDPOINTS.md (пункт 14)

---

## 💼 Фаза 3: Управление откликами

### Задача 3.1: Создание отклика ✅ 🟡
**Приоритет:** Критично  
**Сложность:** Средне (4-5 часов)

**Описание:**
Реализовать эндпоинт для создания отклика на задачу.

**Шаги:**
1. Проверить роль (tasker или both)
2. Валидировать бизнес-правила:
   - Нельзя откликнуться на свою задачу
   - Нельзя откликнуться дважды
   - Задача должна быть в статусе open
3. Валидировать данные (price > 0, description минимум 20 символов)
4. Создать отклик со статусом pending
5. Увеличить offers_count у задачи (автоматически через триггер)
6. Отправить уведомление автору задачи

**Результат:**
- ✅ POST `/api/v1/tasks/:taskId/offers` работает
- ✅ Валидация реализована
- ✅ Уведомления отправляются

**Документация:** API_ENDPOINTS.md (пункт 15), BUSINESS_LOGIC.md

---

### Задача 3.2: Получение откликов на задачу ✅ 🟢
**Приоритет:** Критично  
**Сложность:** Легко (2-3 часа)

**Описание:**
Реализовать эндпоинт для получения откликов (только для автора задачи).

**Шаги:**
1. Проверить, что пользователь - автор задачи
2. Получить все отклики с данными исполнителей (JOIN users)
3. Отсортировать по дате создания

**Результат:**
- ✅ GET `/api/v1/tasks/:taskId/offers` работает

**Документация:** API_ENDPOINTS.md (пункт 16)

---

### Задача 3.3: Получение моих откликов ✅ 🟢
**Приоритет:** Критично  
**Сложность:** Легко (2-3 часа)

**Описание:**
Реализовать эндпоинт для получения откликов текущего пользователя.

**Шаги:**
1. Получить отклики где tasker_id = current_user_id
2. JOIN с задачами для получения информации
3. Применить фильтры по статусу
4. Добавить пагинацию

**Результат:**
- ✅ GET `/api/v1/offers/my` работает

**Документация:** API_ENDPOINTS.md (пункт 17)

---

### Задача 3.4: Принятие отклика ✅ 🔴
**Приоритет:** Критично  
**Сложность:** Сложно (1 день)

**Описание:**
Реализовать эндпоинт для принятия отклика с автоматическим отклонением остальных.

**Шаги:**
1. Проверить права (только автор задачи)
2. Проверить статусы (offer.status = pending, task.status = open)
3. Использовать транзакцию для атомарности:
   ```typescript
   const client = await pool.connect();
   try {
     await client.query('BEGIN');
     
     // 1. Обновить статус отклика
     await client.query(
       'UPDATE offers SET status = $1, accepted_at = NOW() WHERE id = $2',
       ['accepted', offerId]
     );
     
     // 2. Обновить задачу
     await client.query(
       'UPDATE tasks SET status = $1, assigned_tasker_id = $2 WHERE id = $3',
       ['in_progress', taskerId, taskId]
     );
     
     // 3. Отклонить остальные отклики
     await client.query(
       `UPDATE offers 
        SET status = 'rejected', rejected_at = NOW(), rejection_reason = $1 
        WHERE task_id = $2 AND id != $3 AND status = 'pending'`,
       ['Выбран другой исполнитель', taskId, offerId]
     );
     
     await client.query('COMMIT');
   } catch (e) {
     await client.query('ROLLBACK');
     throw e;
   } finally {
     client.release();
   }
   ```
4. Отправить уведомления всем участникам

**Результат:**
- ✅ POST `/api/v1/offers/:offerId/accept` работает
- ✅ Транзакция работает корректно
- ✅ Уведомления отправляются

**Документация:** API_ENDPOINTS.md (пункт 18), BUSINESS_LOGIC.md

---

### Задача 3.5: Отклонение отклика 🔶 🟢
**Приоритет:** Важно  
**Сложность:** Легко (2-3 часа)

**Описание:**
Реализовать эндпоинт для отклонения отклика.

**Шаги:**
1. Проверить права (только автор задачи)
2. Проверить статус (offer.status = pending)
3. Обновить статус на rejected
4. Сохранить причину отклонения (опционально)
5. Отправить уведомление исполнителю

**Результат:**
- ✅ POST `/api/v1/offers/:offerId/reject` работает

**Документация:** API_ENDPOINTS.md (пункт 19), BUSINESS_LOGIC.md

---

## ⭐ Фаза 4: Система отзывов

### Задача 4.1: Создание отзыва ✅ 🟡
**Приоритет:** Критично  
**Сложность:** Средне (4-5 часов)

**Описание:**
Реализовать эндпоинт для создания отзыва после завершения задачи.

**Шаги:**
1. Валидировать бизнес-правила:
   - Задача должна быть завершена (status = completed)
   - Пользователь должен быть участником задачи
   - Один отзыв на задачу от каждого участника
   - Нельзя оставить отзыв самому себе
2. Валидировать данные (rating 1-5, comment минимум 10 символов)
3. Создать отзыв
4. Пересчитать рейтинг получателя (автоматически через триггер)
5. Отправить уведомление получателю

**Результат:**
- ✅ POST `/api/v1/reviews` работает
- ✅ Рейтинг пересчитывается автоматически

**Документация:** API_ENDPOINTS.md (пункт 20), BUSINESS_LOGIC.md

---

### Задача 4.2: Получение отзывов пользователя ✅ 🟢
**Приоритет:** Критично  
**Сложность:** Легко (2-3 часа)

**Описание:**
Реализовать эндпоинт для получения отзывов пользователя.

**Шаги:**
1. Получить отзывы где reviewee_id = userId
2. JOIN с авторами для получения данных
3. Фильтровать только видимые отзывы (is_visible = true)
4. Добавить пагинацию
5. Вернуть средний рейтинг

**Результат:**
- ✅ GET `/api/v1/users/:userId/reviews` работает

**Документация:** API_ENDPOINTS.md (пункт 21)

---

## 👤 Фаза 5: Управление профилями

### Задача 5.1: Получение профиля пользователя ✅ 🟢
**Приоритет:** Критично  
**Сложность:** Легко (2-3 часа)

**Описание:**
Реализовать эндпоинт для получения публичного профиля пользователя.

**Шаги:**
1. Получить данные пользователя (без приватных полей)
2. Рассчитать статистику
3. Получить распределение рейтингов

**Результат:**
- ✅ GET `/api/v1/users/:userId` работает

**Документация:** API_ENDPOINTS.md (пункт 6)

---

### Задача 5.2: Обновление профиля ✅ 🟡
**Приоритет:** Критично  
**Сложность:** Средне (3-4 часа)

**Описание:**
Реализовать эндпоинт для обновления профиля текущего пользователя.

**Шаги:**
1. Валидировать данные
2. Обновить разрешенные поля
3. Вернуть обновленный профиль

**Результат:**
- ✅ PUT `/api/v1/users/profile` работает

**Документация:** API_ENDPOINTS.md (пункт 7)

---

### Задача 5.3: Загрузка аватара 🔶 🟡
**Приоритет:** Важно  
**Сложность:** Средне (4-5 часов)

**Описание:**
Реализовать эндпоинт для загрузки аватара.

**Шаги:**
1. Установить multer для обработки файлов:
   ```bash
   npm install multer
   npm install --save-dev @types/multer
   ```

2. Настроить multer:
   ```typescript
   // src/middleware/upload.middleware.ts
   import multer from 'multer';
   import path from 'path';
   
   const storage = multer.diskStorage({
     destination: './uploads/avatars/',
     filename: (req, file, cb) => {
       const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(7)}`;
       cb(null, `${uniqueName}${path.extname(file.originalname)}`);
     },
   });
   
   export const uploadAvatar = multer({
     storage,
     limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
     fileFilter: (req, file, cb) => {
       const allowedTypes = /jpeg|jpg|png|webp/;
       const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
       const mimetype = allowedTypes.test(file.mimetype);
       
       if (extname && mimetype) {
         cb(null, true);
       } else {
         cb(new Error('Поддерживаются только JPG, PNG и WebP'));
       }
     },
   }).single('avatar');
   ```

3. Опционально: интегрировать с Cloudinary или AWS S3
4. Обновить avatar_url в БД

**Результат:**
- ✅ POST `/api/v1/users/avatar` работает
- ✅ Файлы загружаются и сохраняются

**Документация:** API_ENDPOINTS.md (пункт 8), INTEGRATION_GUIDE.md

---

## 📂 Фаза 6: Дополнительный функционал

### Задача 6.1: Получение категорий ✅ 🟢
**Приоритет:** Критично  
**Сложность:** Легко (1-2 часа)

**Описание:**
Реализовать эндпоинт для получения списка категорий.

**Шаги:**
1. Получить все категории с количеством задач
2. Отсортировать по sort_order
3. Добавить кеширование (опционально)

**Результат:**
- ✅ GET `/api/v1/categories` работает

**Документация:** API_ENDPOINTS.md (пункт 22)

---

### Задача 6.2: Поиск задач 🔶 🟡
**Приоритет:** Важно  
**Сложность:** Средне (4-5 часов)

**Описание:**
Реализовать полнотекстовый поиск задач.

**Шаги:**
1. Использовать PostgreSQL full-text search:
   ```sql
   SELECT t.*, 
          ts_rank(to_tsvector('russian', t.title || ' ' || t.description), 
                  plainto_tsquery('russian', $1)) as relevance
   FROM tasks t
   WHERE to_tsvector('russian', t.title || ' ' || t.description) @@ 
         plainto_tsquery('russian', $1)
   ORDER BY relevance DESC
   ```
2. Применить фильтры
3. Добавить пагинацию

**Результат:**
- ✅ GET `/api/v1/search/tasks` работает

**Документация:** API_ENDPOINTS.md (пункт 23)

---

### Задача 6.3: Статистика пользователя 🔵 🟢
**Приоритет:** Желательно  
**Сложность:** Легко (2-3 часа)

**Описание:**
Реализовать эндпоинт для получения статистики пользователя.

**Шаги:**
1. Использовать представление user_statistics или написать запрос
2. Рассчитать все метрики

**Результат:**
- ✅ GET `/api/v1/users/:userId/stats` работает

**Документация:** API_ENDPOINTS.md (пункт 24)

---

### Задача 6.4: Уведомления 🔵 🟡
**Приоритет:** Желательно  
**Сложность:** Средне (5-6 часов)

**Описание:**
Реализовать систему уведомлений.

**Шаги:**
1. Создать сервис для создания уведомлений:
   ```typescript
   // src/services/notification.service.ts
   export const createNotification = async (
     userId: string,
     type: string,
     title: string,
     message: string,
     data?: any
   ) => {
     await pool.query(
       `INSERT INTO notifications (user_id, type, title, message, data)
        VALUES ($1, $2, $3, $4, $5)`,
       [userId, type, title, message, JSON.stringify(data)]
     );
   };
   ```

2. Интегрировать создание уведомлений в контроллеры:
   - При создании отклика
   - При принятии/отклонении отклика
   - При завершении задачи
   - При новом отзыве

3. Реализовать GET `/api/v1/notifications`
4. Реализовать PUT `/api/v1/notifications/:id/read`

**Результат:**
- ✅ Уведомления создаются автоматически
- ✅ API для получения уведомлений работает

**Документация:** API_ENDPOINTS.md (пункты 25-26), BUSINESS_LOGIC.md

---

## 🔧 Фаза 7: Оптимизация и тестирование

### Задача 7.1: Обработка ошибок 🔶 🟡
**Приоритет:** Важно  
**Сложность:** Средне (3-4 часа)

**Описание:**
Создать централизованную обработку ошибок.

**Шаги:**
1. Создать `src/middleware/error.middleware.ts`:
   ```typescript
   import { Request, Response, NextFunction } from 'express';
   import logger from '../utils/logger';
   
   export class AppError extends Error {
     statusCode: number;
     isOperational: boolean;
     
     constructor(message: string, statusCode: number) {
       super(message);
       this.statusCode = statusCode;
       this.isOperational = true;
       Error.captureStackTrace(this, this.constructor);
     }
   }
   
   export const errorHandler = (
     err: Error,
     req: Request,
     res: Response,
     next: NextFunction
   ) => {
     if (err instanceof AppError) {
       logger.error(`${err.statusCode} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
       
       return res.status(err.statusCode).json({
         success: false,
         message: err.message,
       });
     }
     
     // Неизвестная ошибка
     logger.error(`500 - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
     logger.error(err.stack);
     
     return res.status(500).json({
       success: false,
       message: 'Внутренняя ошибка сервера',
     });
   };
   ```

2. Применить middleware в app.ts
3. Использовать AppError в контроллерах

**Результат:**
- ✅ Централизованная обработка ошибок работает
- ✅ Все ошибки логируются

**Документация:** INTEGRATION_GUIDE.md

---

### Задача 7.2: Валидация данных 🔶 🟡
**Приоритет:** Важно  
**Сложность:** Средне (4-5 часов)

**Описание:**
Добавить валидацию для всех эндпоинтов.

**Шаги:**
1. Создать схемы валидации для каждого эндпоинта
2. Применить express-validator middleware
3. Создать универсальный обработчик ошибок валидации

**Результат:**
- ✅ Все эндпоинты валидируются
- ✅ Понятные сообщения об ошибках

**Документация:** BUSINESS_LOGIC.md

---

### Задача 7.3: Unit тесты 🔶 🔴
**Приоритет:** Важно  
**Сложность:** Сложно (2-3 дня)

**Описание:**
Написать unit тесты для основного функционала.

**Шаги:**
1. Установить Jest:
   ```bash
   npm install --save-dev jest ts-jest @types/jest supertest @types/supertest
   ```

2. Настроить Jest (`jest.config.js`)

3. Написать тесты для:
   - Аутентификации (регистрация, вход)
   - Создания задач
   - Создания откликов
   - Принятия откликов
   - Создания отзывов

4. Использовать тестовую БД

**Результат:**
- ✅ Покрытие тестами > 70%
- ✅ Все критичные функции протестированы

**Документация:** AUTHENTICATION.md, BUSINESS_LOGIC.md

---

### Задача 7.4: API документация (Swagger) 🔵 🟡
**Приоритет:** Желательно  
**Сложность:** Средне (4-5 часов)

**Описание:**
Создать интерактивную документацию API с помощью Swagger.

**Шаги:**
1. Установить swagger:
   ```bash
   npm install swagger-ui-express swagger-jsdoc
   npm install --save-dev @types/swagger-ui-express @types/swagger-jsdoc
   ```

2. Настроить Swagger:
   ```typescript
   // src/config/swagger.ts
   import swaggerJsdoc from 'swagger-jsdoc';
   
   const options = {
     definition: {
       openapi: '3.0.0',
       info: {
         title: 'Решим API',
         version: '1.0.0',
         description: 'API документация для платформы Решим',
       },
       servers: [
         {
           url: 'http://localhost:5000/api/v1',
           description: 'Development server',
         },
       ],
     },
     apis: ['./src/routes/*.ts'],
   };
   
   export const swaggerSpec = swaggerJsdoc(options);
   ```

3. Добавить JSDoc комментарии к маршрутам
4. Подключить в app.ts

**Результат:**
- ✅ Swagger UI доступен на `/api-docs`
- ✅ Все эндпоинты документированы

**Документация:** API_ENDPOINTS.md

---

### Задача 7.5: CORS и безопасность 🔶 🟢
**Приоритет:** Важно  
**Сложность:** Легко (2-3 часа)

**Описание:**
Настроить CORS и добавить security headers.

**Шаги:**
1. Настроить CORS:
   ```typescript
   import cors from 'cors';
   
   app.use(cors({
     origin: process.env.FRONTEND_URL || 'http://localhost:3000',
     credentials: true,
   }));
   ```

2. Установить helmet:
   ```bash
   npm install helmet
   ```

3. Применить helmet middleware:
   ```typescript
   import helmet from 'helmet';
   app.use(helmet());
   ```

4. Настроить rate limiting для всех маршрутов

**Результат:**
- ✅ CORS настроен
- ✅ Security headers добавлены
- ✅ Rate limiting работает

**Документация:** AUTHENTICATION.md

---

## 🚀 Фаза 8: Деплой и продакшен

### Задача 8.1: Docker контейнеризация 🟢 🟡
**Приоритет:** Опционально  
**Сложность:** Средне (3-4 часа)

**Описание:**
Создать Docker контейнер для приложения.

**Шаги:**
1. Создать `Dockerfile`:
   ```dockerfile
   FROM node:18-alpine
   
   WORKDIR /app
   
   COPY package*.json ./
   RUN npm ci --only=production
   
   COPY . .
   RUN npm run build
   
   EXPOSE 5000
   
   CMD ["node", "dist/app.js"]
   ```

2. Создать `docker-compose.yml`:
   ```yaml
   version: '3.8'
   
   services:
     postgres:
       image: postgres:14
       environment:
         POSTGRES_DB: reshim_db
         POSTGRES_USER: reshim_user
         POSTGRES_PASSWORD: secure_password
       ports:
         - "5432:5432"
       volumes:
         - postgres_data:/var/lib/postgresql/data
     
     backend:
       build: .
       ports:
         - "5000:5000"
       environment:
         - NODE_ENV=production
         - DB_HOST=postgres
       depends_on:
         - postgres
   
   volumes:
     postgres_data:
   ```

**Результат:**
- ✅ Docker образ создан
- ✅ docker-compose работает

---

### Задача 8.2: CI/CD 🟢 🟡
**Приоритет:** Опционально  
**Сложность:** Средне (4-5 часов)

**Описание:**
Настроить автоматическое тестирование и деплой.

**Шаги:**
1. Создать `.github/workflows/ci.yml` для GitHub Actions
2. Настроить автоматический запуск тестов
3. Настроить деплой на сервер (Heroku, DigitalOcean, AWS)

**Результат:**
- ✅ CI/CD pipeline работает

---

### Задача 8.3: Мониторинг и логирование 🟢 🟡
**Приоритет:** Опционально  
**Сложность:** Средне (3-4 часа)

**Описание:**
Настроить мониторинг и централизованное логирование.

**Шаги:**
1. Интегрировать Sentry для отслеживания ошибок
2. Настроить Winston для логирования
3. Добавить health check endpoint
4. Настроить мониторинг производительности

**Результат:**
- ✅ Ошибки отслеживаются
- ✅ Логи централизованы
- ✅ Health check работает

---

## 📊 Сводная таблица задач

| Фаза | Задач | Критичных | Важных | Желательных | Опциональных |
|------|-------|-----------|--------|-------------|--------------|
| 0. Подготовка | 3 | 3 | 0 | 0 | 0 |
| 1. Аутентификация | 5 | 4 | 1 | 0 | 0 |
| 2. Задачи | 6 | 5 | 1 | 0 | 0 |
| 3. Отклики | 5 | 4 | 1 | 0 | 0 |
| 4. Отзывы | 2 | 2 | 0 | 0 | 0 |
| 5. Профили | 3 | 2 | 1 | 0 | 0 |
| 6. Дополнительно | 4 | 1 | 1 | 2 | 0 |
| 7. Оптимизация | 5 | 0 | 4 | 1 | 0 |
| 8. Деплой | 3 | 0 | 0 | 0 | 3 |
| **ИТОГО** | **36** | **21** | **9** | **3** | **3** |

---

## ⏱️ Оценка времени

### MVP (Фазы 0-4):
- **Критичные задачи:** ~15-20 рабочих дней
- **Важные задачи:** +5-7 рабочих дней
- **Итого MVP:** ~20-27 рабочих дней (4-5 недель)

### Полная версия (Фазы 0-7):
- **MVP:** 20-27 дней
- **Дополнительный функционал:** +5-7 дней
- **Оптимизация и тесты:** +7-10 дней
- **Итого:** ~32-44 рабочих дня (6-9 недель)

### С деплоем (Фазы 0-8):
- **Полная версия:** 32-44 дня
- **Деплой и настройка:** +3-5 дней
- **Итого:** ~35-49 рабочих дней (7-10 недель)

---

## 📝 Рекомендации по выполнению

### Порядок выполнения:
1. **Начните с Фазы 0** - настройте окружение
2. **Фаза 1** - реализуйте аутентификацию полностью
3. **Фазы 2-4** - основной функционал (задачи, отклики, отзывы)
4. **Фаза 5** - профили пользователей
5. **Фаза 6** - дополнительный функционал
6. **Фаза 7** - оптимизация и тесты
7. **Фаза 8** - деплой (опционально)

### Советы:
- ✅ Коммитьте код после каждой завершенной задачи
- ✅ Тестируйте каждый эндпоинт сразу после реализации
- ✅ Используйте Postman/Insomnia для тестирования API
- ✅ Документируйте код и API
- ✅ Следуйте бизнес-правилам из BUSINESS_LOGIC.md
- ✅ Обращайтесь к документации при возникновении вопросов

---

## 🎯 Критерии готовности MVP

MVP считается готовым, когда выполнены все критичные задачи (✅):

- [x] База данных создана и настроена
- [x] Регистрация и вход работают
- [x] JWT аутентификация реализована
- [x] CRUD для задач работает
- [x] CRUD для откликов работает
- [x] Принятие откликов с транзакциями работает
- [x] Система отзывов работает
- [x] Рейтинг пересчитывается автоматически
- [x] Профили пользователей работают
- [x] Все критичные эндпоинты протестированы

---

## 📞 Поддержка

При возникновении вопросов:
1. Проверьте соответствующий MD файл в документации
2. Изучите примеры из INTEGRATION_GUIDE.md
3. Проверьте бизнес-правила в BUSINESS_LOGIC.md
4. Убедитесь, что API соответствует спецификации в API_ENDPOINTS.md

---

**Версия:** 1.0  
**Дата создания:** 7 ноября 2025  
**Статус:** Готово к работе ✅

**Удачи в разработке! 🚀**

