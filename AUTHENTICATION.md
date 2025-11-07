# Authentication & Authorization - Платформа "Решим"

## 🔐 Обзор системы аутентификации

Платформа использует **JWT (JSON Web Tokens)** для аутентификации и авторизации пользователей.

### Основные компоненты:
1. **Регистрация** - создание нового аккаунта
2. **Вход** - аутентификация существующего пользователя
3. **JWT токены** - для авторизации запросов
4. **Refresh токены** - для обновления access токенов (опционально)
5. **Восстановление пароля** - через email

---

## 📋 Процесс регистрации

### Шаг 1: Валидация данных

**Входные данные:**
```json
{
  "name": "Иван Иванов",
  "email": "ivan@example.com",
  "password": "securePassword123",
  "confirmPassword": "securePassword123"
}
```

**Правила валидации:**
- `name`: 
  - Обязательное поле
  - Минимум 2 символа
  - Максимум 100 символов
  - Только буквы, пробелы, дефисы

- `email`:
  - Обязательное поле
  - Валидный email формат
  - Уникальный (не существует в БД)
  - Максимум 255 символов
  - Приводить к нижнему регистру

- `password`:
  - Обязательное поле
  - Минимум 6 символов
  - Рекомендуется: минимум 8 символов с буквами, цифрами и спецсимволами
  - Максимум 128 символов

- `confirmPassword`:
  - Должен совпадать с password

### Шаг 2: Хеширование пароля

Использовать **bcrypt** для хеширования:

```javascript
const bcrypt = require('bcrypt');
const saltRounds = 10;

const passwordHash = await bcrypt.hash(password, saltRounds);
```

**Важно:**
- Никогда не хранить пароли в открытом виде
- Использовать минимум 10 раундов для bcrypt
- Не логировать пароли

### Шаг 3: Создание пользователя

```sql
INSERT INTO users (name, email, password_hash, created_at, updated_at)
VALUES ($1, $2, $3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
RETURNING id, name, email, created_at;
```

### Шаг 4: Генерация JWT токена

```javascript
const jwt = require('jsonwebtoken');

const token = jwt.sign(
  {
    userId: user.id,
    email: user.email,
    role: user.role
  },
  process.env.JWT_SECRET,
  {
    expiresIn: '24h' // или '7d' если rememberMe
  }
);
```

### Шаг 5: Ответ клиенту

```json
{
  "success": true,
  "message": "Пользователь успешно зарегистрирован",
  "data": {
    "user": {
      "id": "uuid",
      "name": "Иван Иванов",
      "email": "ivan@example.com",
      "role": null,
      "createdAt": "2025-11-07T10:00:00Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## 🔑 Процесс входа (Login)

### Шаг 1: Валидация входных данных

**Входные данные:**
```json
{
  "email": "ivan@example.com",
  "password": "securePassword123",
  "rememberMe": false
}
```

**Правила валидации:**
- `email`: обязательное, валидный формат
- `password`: обязательное
- `rememberMe`: boolean, опционально (по умолчанию false)

### Шаг 2: Поиск пользователя

```sql
SELECT id, name, email, password_hash, role, avatar_url, rating, reviews_count, completed_tasks, is_active
FROM users
WHERE email = $1 AND is_active = TRUE;
```

**Проверки:**
- Пользователь существует
- Аккаунт активен (`is_active = TRUE`)

### Шаг 3: Проверка пароля

```javascript
const isPasswordValid = await bcrypt.compare(password, user.password_hash);

if (!isPasswordValid) {
  throw new Error('Неверный email или пароль');
}
```

**Важно:**
- Не указывать конкретно, что неверно (email или пароль)
- Это защита от перебора существующих email

### Шаг 4: Генерация JWT токена

```javascript
const expiresIn = rememberMe ? '7d' : '24h';

const token = jwt.sign(
  {
    userId: user.id,
    email: user.email,
    role: user.role
  },
  process.env.JWT_SECRET,
  { expiresIn }
);
```

### Шаг 5: Обновление last_login_at

```sql
UPDATE users
SET last_login_at = CURRENT_TIMESTAMP
WHERE id = $1;
```

### Шаг 6: Ответ клиенту

```json
{
  "success": true,
  "message": "Успешный вход",
  "data": {
    "user": {
      "id": "uuid",
      "name": "Иван Иванов",
      "email": "ivan@example.com",
      "role": "both",
      "avatar": "https://cdn.reshim.com/avatars/user123.jpg",
      "rating": 4.8,
      "reviewsCount": 47,
      "completedTasks": 52
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 86400
  }
}
```

---

## 🛡️ Middleware для защиты маршрутов

### Базовая аутентификация

```javascript
const jwt = require('jsonwebtoken');

async function authenticateToken(req, res, next) {
  try {
    // Получить токен из заголовка
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Токен не предоставлен'
      });
    }

    // Проверить токен
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Получить пользователя из БД
    const user = await getUserById(decoded.userId);

    if (!user || !user.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Пользователь не найден или неактивен'
      });
    }

    // Добавить пользователя в request
    req.user = user;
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
}

// Использование
app.get('/api/v1/tasks/my', authenticateToken, getMyTasks);
```

---

## 🔄 Восстановление пароля

### Шаг 1: Запрос на восстановление

**POST** `/auth/forgot-password`

```json
{
  "email": "ivan@example.com"
}
```

**Процесс:**
1. Проверить, существует ли пользователь
2. Сгенерировать уникальный токен
3. Сохранить токен в БД с временем истечения
4. Отправить email с ссылкой

```javascript
const crypto = require('crypto');

// Генерация токена
const resetToken = crypto.randomBytes(32).toString('hex');
const resetTokenHash = crypto
  .createHash('sha256')
  .update(resetToken)
  .digest('hex');

// Сохранение в БД
const expiresAt = new Date(Date.now() + 3600000); // +1 час

await db.query(
  `INSERT INTO password_reset_tokens (user_id, token, expires_at)
   VALUES ($1, $2, $3)`,
  [userId, resetTokenHash, expiresAt]
);

// Отправка email
const resetUrl = `https://reshim.com/reset-password?token=${resetToken}`;
await sendEmail({
  to: user.email,
  subject: 'Восстановление пароля',
  html: `
    <p>Вы запросили восстановление пароля.</p>
    <p>Перейдите по ссылке для сброса пароля:</p>
    <a href="${resetUrl}">${resetUrl}</a>
    <p>Ссылка действительна в течение 1 часа.</p>
  `
});
```

### Шаг 2: Сброс пароля

**POST** `/auth/reset-password`

```json
{
  "token": "abc123...",
  "newPassword": "newSecurePassword123",
  "confirmPassword": "newSecurePassword123"
}
```

**Процесс:**
1. Хешировать токен из запроса
2. Найти токен в БД
3. Проверить срок действия
4. Проверить, не использован ли токен
5. Обновить пароль
6. Пометить токен как использованный

```javascript
// Хешировать токен
const tokenHash = crypto
  .createHash('sha256')
  .update(token)
  .digest('hex');

// Найти токен
const resetToken = await db.query(
  `SELECT * FROM password_reset_tokens
   WHERE token = $1 
     AND expires_at > CURRENT_TIMESTAMP
     AND used_at IS NULL`,
  [tokenHash]
);

if (!resetToken) {
  throw new Error('Недействительный или истекший токен');
}

// Обновить пароль
const newPasswordHash = await bcrypt.hash(newPassword, 10);

await db.query(
  `UPDATE users SET password_hash = $1 WHERE id = $2`,
  [newPasswordHash, resetToken.user_id]
);

// Пометить токен как использованный
await db.query(
  `UPDATE password_reset_tokens SET used_at = CURRENT_TIMESTAMP WHERE id = $1`,
  [resetToken.id]
);
```

---

## 🔐 JWT Token Structure

### Payload структура

```javascript
{
  "userId": "uuid-v4",
  "email": "ivan@example.com",
  "role": "both",
  "iat": 1699356000,  // issued at
  "exp": 1699442400   // expires at
}
```

### Рекомендуемые настройки

```javascript
const JWT_CONFIG = {
  secret: process.env.JWT_SECRET, // Минимум 32 символа
  accessTokenExpiry: '24h',       // Access token
  refreshTokenExpiry: '7d',       // Refresh token (опционально)
  algorithm: 'HS256'
};
```

---

## 🔄 Refresh Tokens (Опционально)

Для повышения безопасности можно использовать систему refresh токенов.

### Структура:
- **Access Token** - короткий срок жизни (15 минут - 1 час)
- **Refresh Token** - длинный срок жизни (7-30 дней)

### Процесс:

```javascript
// При входе генерировать оба токена
const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
const refreshToken = jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' });

// Сохранить refresh token в БД
await db.query(
  `INSERT INTO user_sessions (user_id, token_hash, expires_at)
   VALUES ($1, $2, $3)`,
  [userId, hashToken(refreshToken), expiresAt]
);

// Endpoint для обновления токена
app.post('/auth/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  
  // Проверить refresh token
  const decoded = jwt.verify(refreshToken, REFRESH_SECRET);
  
  // Проверить в БД
  const session = await findSession(hashToken(refreshToken));
  
  if (!session) {
    return res.status(401).json({ message: 'Недействительный токен' });
  }
  
  // Сгенерировать новый access token
  const newAccessToken = jwt.sign(
    { userId: decoded.userId, email: decoded.email },
    JWT_SECRET,
    { expiresIn: '1h' }
  );
  
  res.json({ accessToken: newAccessToken });
});
```

---

## 🛡️ Безопасность

### 1. Защита JWT Secret

```bash
# .env файл
JWT_SECRET=your-super-secret-key-min-32-characters-long
REFRESH_SECRET=another-super-secret-key-for-refresh-tokens

# Генерация безопасного секрета
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

**Важно:**
- Никогда не коммитить .env в git
- Использовать разные секреты для разных окружений
- Регулярно менять секреты в продакшене

### 2. Rate Limiting

Ограничение количества попыток входа:

```javascript
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 5, // 5 попыток
  message: 'Слишком много попыток входа. Попробуйте позже.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.post('/auth/login', loginLimiter, loginController);
```

### 3. HTTPS Only

В продакшене использовать только HTTPS:

```javascript
// Middleware для редиректа на HTTPS
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production' && !req.secure) {
    return res.redirect('https://' + req.headers.host + req.url);
  }
  next();
});
```

### 4. Secure Cookie настройки (если используются)

```javascript
res.cookie('token', token, {
  httpOnly: true,      // Не доступен из JavaScript
  secure: true,        // Только HTTPS
  sameSite: 'strict',  // CSRF защита
  maxAge: 24 * 60 * 60 * 1000 // 24 часа
});
```

### 5. Защита от брутфорса

```javascript
const loginAttempts = new Map();

function checkLoginAttempts(email) {
  const attempts = loginAttempts.get(email) || { count: 0, lastAttempt: Date.now() };
  
  // Сброс после 15 минут
  if (Date.now() - attempts.lastAttempt > 15 * 60 * 1000) {
    attempts.count = 0;
  }
  
  if (attempts.count >= 5) {
    throw new Error('Слишком много неудачных попыток. Попробуйте через 15 минут.');
  }
  
  return attempts;
}

function recordFailedLogin(email) {
  const attempts = loginAttempts.get(email) || { count: 0, lastAttempt: Date.now() };
  attempts.count++;
  attempts.lastAttempt = Date.now();
  loginAttempts.set(email, attempts);
}
```

---

## 🔍 Проверка прав доступа

### Middleware для проверки роли

```javascript
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Требуется аутентификация'
      });
    }
    
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Недостаточно прав'
      });
    }
    
    next();
  };
}

// Использование
app.post('/tasks', authenticateToken, requireRole('poster', 'both'), createTask);
```

### Проверка владельца ресурса

```javascript
async function requireTaskOwner(req, res, next) {
  const taskId = req.params.taskId;
  const userId = req.user.id;
  
  const task = await db.query(
    'SELECT author_id FROM tasks WHERE id = $1',
    [taskId]
  );
  
  if (!task || task.author_id !== userId) {
    return res.status(403).json({
      success: false,
      message: 'У вас нет прав на эту задачу'
    });
  }
  
  next();
}

// Использование
app.put('/tasks/:taskId', authenticateToken, requireTaskOwner, updateTask);
```

---

## 📧 Email верификация (Опционально)

### Процесс верификации:

1. **При регистрации:**
```javascript
const verificationToken = crypto.randomBytes(32).toString('hex');

await db.query(
  `UPDATE users SET email_verification_token = $1 WHERE id = $2`,
  [verificationToken, userId]
);

const verifyUrl = `https://reshim.com/verify-email?token=${verificationToken}`;
await sendEmail({
  to: user.email,
  subject: 'Подтвердите ваш email',
  html: `<a href="${verifyUrl}">Подтвердить email</a>`
});
```

2. **При подтверждении:**
```javascript
app.get('/auth/verify-email', async (req, res) => {
  const { token } = req.query;
  
  const user = await db.query(
    `UPDATE users 
     SET email_verified = TRUE, email_verification_token = NULL
     WHERE email_verification_token = $1
     RETURNING id`,
    [token]
  );
  
  if (!user) {
    return res.status(400).json({ message: 'Недействительный токен' });
  }
  
  res.json({ message: 'Email успешно подтвержден' });
});
```

---

## 🔄 Выход (Logout)

### Простой вариант (без сохранения сессий):

```javascript
app.post('/auth/logout', authenticateToken, (req, res) => {
  // На клиенте удалить токен из localStorage/cookies
  res.json({
    success: true,
    message: 'Успешный выход'
  });
});
```

### С сохранением сессий:

```javascript
app.post('/auth/logout', authenticateToken, async (req, res) => {
  const token = req.headers.authorization.split(' ')[1];
  const tokenHash = hashToken(token);
  
  // Удалить сессию из БД
  await db.query(
    'DELETE FROM user_sessions WHERE token_hash = $1',
    [tokenHash]
  );
  
  res.json({
    success: true,
    message: 'Успешный выход'
  });
});
```

---

## 📊 Логирование

### Что логировать:

```javascript
// Успешный вход
logger.info('User login', {
  userId: user.id,
  email: user.email,
  ip: req.ip,
  userAgent: req.headers['user-agent']
});

// Неудачная попытка входа
logger.warn('Failed login attempt', {
  email: email,
  ip: req.ip,
  reason: 'Invalid password'
});

// Восстановление пароля
logger.info('Password reset requested', {
  userId: user.id,
  email: user.email,
  ip: req.ip
});
```

---

## 🧪 Тестирование

### Примеры тестов:

```javascript
describe('Authentication', () => {
  describe('POST /auth/register', () => {
    it('should register new user with valid data', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
          confirmPassword: 'password123'
        });
      
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
    });
    
    it('should reject duplicate email', async () => {
      // Создать пользователя
      await createUser({ email: 'test@example.com' });
      
      const res = await request(app)
        .post('/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
          confirmPassword: 'password123'
        });
      
      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });
  });
  
  describe('POST /auth/login', () => {
    it('should login with valid credentials', async () => {
      const user = await createUser({
        email: 'test@example.com',
        password: 'password123'
      });
      
      const res = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });
      
      expect(res.status).toBe(200);
      expect(res.body.data.token).toBeDefined();
    });
    
    it('should reject invalid password', async () => {
      await createUser({
        email: 'test@example.com',
        password: 'password123'
      });
      
      const res = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        });
      
      expect(res.status).toBe(401);
    });
  });
});
```

---

## 📝 Checklist для реализации

- [ ] Установить необходимые пакеты (bcrypt, jsonwebtoken)
- [ ] Настроить JWT_SECRET в .env
- [ ] Реализовать регистрацию с валидацией
- [ ] Реализовать вход с проверкой пароля
- [ ] Создать middleware для аутентификации
- [ ] Добавить rate limiting для входа
- [ ] Реализовать восстановление пароля
- [ ] Настроить отправку email
- [ ] Добавить логирование
- [ ] Написать тесты
- [ ] Настроить HTTPS в продакшене
- [ ] Документировать API

---

**Версия:** 1.0  
**Дата создания:** 7 ноября 2025  
**Статус:** В разработке

