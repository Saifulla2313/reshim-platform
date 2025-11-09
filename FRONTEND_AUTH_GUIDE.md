# 🔐 Руководство по работе с JWT токенами на фронтенде

## Обзор

Фронтенд получает JWT токен при регистрации или входе в систему. Токен сохраняется в `localStorage` и автоматически добавляется ко всем API запросам.

---

## 📦 Созданные утилиты

### 1. `frontend/lib/auth-storage.ts`
Управление токеном и данными пользователя в localStorage

### 2. `frontend/lib/api-client.ts`
HTTP клиент с автоматической отправкой JWT токена

### 3. `frontend/lib/auth-api.ts`
API функции для аутентификации

---

## 🚀 Примеры использования

### Регистрация нового пользователя

```typescript
import { register } from '@/lib/auth-api';

async function handleRegister() {
  try {
    const user = await register({
      name: 'Иван Иванов',
      email: 'ivan@example.com',
      password: 'securePassword123',
    });

    console.log('Успешная регистрация:', user);
    // Токен автоматически сохранен в localStorage
    // Перенаправляем на главную страницу
    router.push('/');
  } catch (error) {
    console.error('Ошибка регистрации:', error);
  }
}
```

### Вход в систему

```typescript
import { login } from '@/lib/auth-api';

async function handleLogin() {
  try {
    const user = await login({
      email: 'ivan@example.com',
      password: 'securePassword123',
    });

    console.log('Успешный вход:', user);
    // Токен автоматически сохранен в localStorage
    router.push('/');
  } catch (error) {
    console.error('Ошибка входа:', error);
  }
}
```

### Защищенные запросы к API

```typescript
import { api } from '@/lib/api-client';

// JWT токен добавляется автоматически!
async function getMyTasks() {
  try {
    const tasks = await api.get('/tasks/my');
    console.log('Мои задачи:', tasks);
  } catch (error) {
    // Если токен истек (401), пользователь автоматически перенаправится на /auth/login
    console.error('Ошибка:', error);
  }
}

async function createTask(taskData) {
  const task = await api.post('/tasks', taskData);
  return task;
}

async function updateProfile(profileData) {
  const updatedUser = await api.put('/users/profile', profileData);
  
  // Обновить данные в localStorage
  authStorage.updateUser(updatedUser);
  
  return updatedUser;
}
```

### Проверка авторизации

```typescript
import { isAuthenticated, getStoredUser } from '@/lib/auth-api';

export default function DashboardPage() {
  const user = getStoredUser();
  
  if (!isAuthenticated()) {
    redirect('/auth/login');
  }

  return (
    <div>
      <h1>Привет, {user?.name}!</h1>
      <p>Ваш рейтинг: {user?.rating}</p>
    </div>
  );
}
```

### Выход из системы

```typescript
import { logout } from '@/lib/auth-api';

async function handleLogout() {
  await logout();
  // localStorage автоматически очищен
  router.push('/auth/login');
}
```

---

## 🔒 Формат ответа от API

### POST /api/v1/auth/register
### POST /api/v1/auth/login

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Иван Иванов",
      "email": "ivan@example.com",
      "role": "both",
      "avatar": null,
      "rating": 4.5,
      "reviewsCount": 12,
      "completedTasks": 25,
      "hasCompletedOnboarding": true,
      "createdAt": "2025-11-09T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 86400
  }
}
```

---

## 🔄 Автоматические процессы

### 1. Сохранение токена
При успешном `login()` или `register()`:
```typescript
localStorage.setItem('reshim_auth_token', token);
localStorage.setItem('reshim_user', JSON.stringify(user));
```

### 2. Отправка токена
При каждом API запросе автоматически добавляется header:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. Обработка истечения токена
Если сервер возвращает `401 Unauthorized`:
- localStorage очищается
- Пользователь перенаправляется на `/auth/login`

---

## 📱 Использование в компонентах React

### Пример: Форма входа

```typescript
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { login } from '@/lib/auth-api';

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login({ email, password });
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}
      
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Пароль"
        required
      />
      
      <button type="submit" disabled={loading}>
        {loading ? 'Загрузка...' : 'Войти'}
      </button>
    </form>
  );
}
```

### Пример: Middleware для защиты маршрутов

```typescript
// app/dashboard/layout.tsx
import { redirect } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth-api';

export default function DashboardLayout({ children }) {
  // Проверяем авторизацию на сервере
  if (!isAuthenticated()) {
    redirect('/auth/login');
  }

  return <>{children}</>;
}
```

---

## ⚙️ Настройка окружения

Создайте `.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

Для production:

```bash
NEXT_PUBLIC_API_URL=https://api.reshim.ru/api/v1
```

---

## 🛡️ Безопасность

1. **Токен хранится в localStorage** - удобно, но уязвимо к XSS атакам
   - Альтернатива: httpOnly cookies (требует изменений на бэкенде)

2. **Токен действителен 24 часа** - после истечения пользователь должен войти снова

3. **Автоматическая очистка при 401** - защита от использования истекших токенов

4. **HTTPS обязателен в production** - защита от перехвата токенов

---

## ✅ Готово!

Теперь вы можете:
- ✅ Регистрировать пользователей и получать токен
- ✅ Входить в систему и сохранять токен
- ✅ Делать защищенные API запросы с автоматической отправкой токена
- ✅ Проверять авторизацию пользователя
- ✅ Выходить из системы с очисткой данных
