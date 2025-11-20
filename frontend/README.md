# Reshim Frontend

Frontend приложение для платформы Reshim - сервис поиска исполнителей для различных задач.

## 🚀 Технологический стек

- **Next.js** (v16.0.1) - React фреймворк с App Router
- **React** (v19.2.0) - библиотека для построения интерфейсов
- **TypeScript** (v5+) - типизация
- **Tailwind CSS** (v4) - стилизация
- **Radix UI** - компоненты UI
- **Motion** (v12.23.24) - анимации
- **Lucide React** - иконки
- **Date-fns** - работа с датами

## 📁 Структура проекта

```
frontend/
├── app/                  # Next.js App Router
│   ├── (auth)/          # Маршруты аутентификации
│   │   ├── login/       # Страница входа
│   │   ├── register/    # Страница регистрации
│   │   └── layout.tsx   # Layout для auth страниц
│   ├── dashboard/       # Личный кабинет
│   ├── tasks/           # Страницы задач
│   ├── layout.tsx       # Корневой layout
│   └── page.tsx         # Главная страница
├── components/          # React компоненты
│   ├── ui/             # UI компоненты (Radix UI)
│   ├── auth/           # Компоненты аутентификации
│   ├── tasks/          # Компоненты задач
│   └── layout/         # Компоненты layout
├── lib/                # Библиотеки и утилиты
│   ├── api-client.ts   # API клиент с auto-refresh
│   ├── auth-api.ts     # API функции аутентификации
│   └── auth-storage.ts # Управление токенами
├── context/            # React Context (глобальное состояние)
│   └── AppContext.tsx  # Основной контекст приложения
├── public/             # Статические файлы
├── .env.local          # Переменные окружения (локальные)
├── next.config.ts      # Конфигурация Next.js
├── tailwind.config.ts  # Конфигурация Tailwind CSS
├── tsconfig.json       # Конфигурация TypeScript
└── README.md           # Документация
```

## 🛠️ Установка и запуск

### 1. Установка зависимостей

```bash
npm install
```

### 2. Настройка переменных окружения

Создайте файл `.env.local` в корне проекта:

```bash
# API Backend URL
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### 3. Запуск в режиме разработки

```bash
npm run dev
```

Приложение будет доступно по адресу: http://localhost:5000

### 4. Сборка для production

```bash
npm run build
npm start
```

## 📝 Доступные команды

```bash
npm run dev          # Запуск в режиме разработки
npm run build        # Сборка production версии
npm start            # Запуск production версии
npm run lint         # Проверка кода с помощью ESLint
npm run lint:fix     # Автоматическое исправление ошибок ESLint
```

## 🔐 Аутентификация

Frontend использует **систему двух токенов**:

### Токены:

1. **Access Token** - короткоживущий токен (15 минут)
   - Используется для всех API запросов
   - Хранится в `localStorage` как `reshim_access_token`

2. **Refresh Token** - долгоживущий токен (7 дней)
   - Используется для обновления access token
   - Хранится в `localStorage` как `reshim_refresh_token`

### Автоматическое обновление токенов:

Когда `accessToken` истекает (получаем 401), система автоматически:
1. Берет `refreshToken` из localStorage
2. Отправляет запрос на `/auth/refresh`
3. Получает новую пару токенов
4. Сохраняет их в localStorage
5. Повторяет исходный запрос

### Пример использования:

```typescript
import { login, logout, isAuthenticated } from '@/lib/auth-api';

// Вход в систему
const user = await login({ email, password });
// Автоматически сохраняет оба токена в localStorage

// Проверка аутентификации
if (isAuthenticated()) {
  // Пользователь авторизован
}

// Выход из системы
await logout();
// Автоматически удаляет токены из localStorage
```

## 📚 API Клиент

API клиент находится в `lib/api-client.ts` и предоставляет следующие методы:

```typescript
import { api } from '@/lib/api-client';

// GET запрос
const data = await api.get('/tasks');

// POST запрос
const newTask = await api.post('/tasks', { title: 'Название' });

// PUT запрос
const updated = await api.put('/tasks/123', { title: 'Новое название' });

// DELETE запрос
await api.delete('/tasks/123');

// PATCH запрос
await api.patch('/tasks/123', { status: 'completed' });
```

### Автоматическая отправка токена:

Все запросы автоматически включают `Authorization: Bearer <token>` заголовок.

Для публичных эндпоинтов используйте:

```typescript
await api.get('/categories', { requireAuth: false });
```

## 🎨 Компоненты UI

Проект использует **Radix UI** для создания доступных компонентов:

- **Button** - кнопки
- **Dialog** - модальные окна
- **Dropdown Menu** - выпадающие меню
- **Select** - выбор опций
- **Tabs** - вкладки
- **Toast** - уведомления
- **Avatar** - аватары
- **Card** - карточки
- И другие...

### Пример использования:

```tsx
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function MyComponent() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Открыть</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Заголовок</DialogTitle>
        </DialogHeader>
        <p>Содержимое модального окна</p>
      </DialogContent>
    </Dialog>
  );
}
```

## 🌙 Темная тема

Приложение поддерживает темную тему через Tailwind CSS:

```css
/* Автоматическая поддержка темной темы */
.bg-background    /* Белый в светлой теме, темный в темной */
.text-foreground  /* Черный в светлой теме, белый в темной */
```

## 📱 Адаптивность

Все компоненты адаптивны благодаря Tailwind CSS breakpoints:

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
  {/* 1 колонка на мобильном, 2 на планшете, 3 на десктопе */}
</div>
```

Breakpoints:
- `sm:` - ≥640px
- `md:` - ≥768px
- `lg:` - ≥1024px
- `xl:` - ≥1280px
- `2xl:` - ≥1536px

## 🔄 Глобальное состояние

Для управления глобальным состоянием используется **Context API**:

```tsx
import { useApp } from '@/context/AppContext';

export function MyComponent() {
  const { user, setUser, isLoading } = useApp();
  
  return (
    <div>
      {user ? `Привет, ${user.name}!` : 'Гость'}
    </div>
  );
}
```

## 🛣️ Роутинг

Next.js App Router использует файловую систему для роутинга:

- `/` - главная страница (`app/page.tsx`)
- `/login` - страница входа (`app/(auth)/login/page.tsx`)
- `/register` - страница регистрации (`app/(auth)/register/page.tsx`)
- `/dashboard` - личный кабинет (`app/dashboard/page.tsx`)
- `/tasks` - список задач (`app/tasks/page.tsx`)
- `/tasks/[id]` - страница задачи (`app/tasks/[id]/page.tsx`)

### Динамические маршруты:

```tsx
// app/tasks/[id]/page.tsx
export default function TaskPage({ params }: { params: { id: string } }) {
  const { id } = params;
  return <div>Задача #{id}</div>;
}
```

## 🔒 Защищенные маршруты

Для защиты маршрутов используйте middleware или проверку в компонентах:

```tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth-api';

export default function ProtectedPage() {
  const router = useRouter();
  
  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);
  
  return <div>Защищенный контент</div>;
}
```

## 🚀 Оптимизация

### Рекомендации:

1. **Использование Server Components** (по умолчанию)
```tsx
// Server Component (по умолчанию)
export default async function Page() {
  const data = await fetch('...');
  return <div>{data}</div>;
}
```

2. **Client Components** (когда нужна интерактивность)
```tsx
'use client';

export default function InteractiveComponent() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

3. **Кеширование изображений**
```tsx
import Image from 'next/image';

<Image 
  src="/image.jpg" 
  alt="описание" 
  width={500} 
  height={300}
/>
```

4. **Ленивая загрузка**
```tsx
import dynamic from 'next/dynamic';

const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <div>Загрузка...</div>
});
```

## 🌐 Переменные окружения

Создайте файл `.env.local`:

```bash
# API Backend URL (обязательно с NEXT_PUBLIC_ префиксом для клиента)
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

# Для production (пример)
# NEXT_PUBLIC_API_URL=https://api.reshim.ru/api/v1
```

**Важно**: Переменные для клиента должны начинаться с `NEXT_PUBLIC_`

## 📦 Деплой

### Production checklist:

- [ ] Установите правильный `NEXT_PUBLIC_API_URL` в `.env.production`
- [ ] Выполните `npm run build`
- [ ] Проверьте, что все ошибки исправлены
- [ ] Настройте CORS на бэкенде для вашего домена
- [ ] Настройте SSL сертификаты
- [ ] Оптимизируйте изображения
- [ ] Настройте CDN для статических файлов

### Развертывание:

```bash
# Сборка
npm run build

# Запуск production сервера
npm start
```

Приложение будет доступно на порту 5000.

## 📞 Документация

Дополнительная документация:

- [FRONTEND_AUTH_GUIDE.md](../FRONTEND_AUTH_GUIDE.md) - руководство по аутентификации
- [API_ENDPOINTS.md](../API_ENDPOINTS.md) - документация API
- [INTEGRATION_GUIDE.md](../INTEGRATION_GUIDE.md) - интеграция фронтенда и бэкенда

## 🐛 Отладка

### Логи в браузере:

```tsx
console.log('Отладочная информация:', data);
```

### React DevTools:

Установите расширение React Developer Tools для Chrome/Firefox

### Network вкладка:

Проверяйте все API запросы во вкладке Network в DevTools

### Распространенные проблемы:

1. **401 Unauthorized**
   - Проверьте, что токен сохранен в localStorage
   - Попробуйте заново войти в систему

2. **CORS ошибка**
   - Убедитесь, что бэкенд настроен на прием запросов с вашего домена
   - Проверьте переменную `CORS_ORIGIN` на бэкенде

3. **Hydration errors**
   - Убедитесь, что серверный и клиентский HTML совпадают
   - Не используйте `Date.now()` или `Math.random()` в Server Components

## 📄 Лицензия

MIT
