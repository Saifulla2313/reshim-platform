# API Endpoints - Платформа "Решим"

## 📌 Базовая информация

**Base URL:** `https://api.reshim.com/api/v1`  
**Формат данных:** JSON  
**Аутентификация:** Bearer Token (JWT)

### Общие заголовки запросов:
```
Content-Type: application/json
Authorization: Bearer {token}
```

### Стандартные коды ответов:
- `200` - Успешный запрос
- `201` - Ресурс создан
- `400` - Ошибка валидации
- `401` - Не авторизован
- `403` - Доступ запрещен
- `404` - Ресурс не найден
- `409` - Конфликт (например, email уже существует)
- `500` - Внутренняя ошибка сервера

---

## 🔐 Аутентификация

### ⚡ Система токенов

**Access Token:**
- Время жизни: **15 минут**
- Используется для всех API запросов
- Передается в header: `Authorization: Bearer {accessToken}`

**Refresh Token:**
- Время жизни: **7 дней**
- Используется для обновления access token
- Хранится на клиенте безопасно (HttpOnly cookie или secure storage)
- Каждый refresh token используется только **один раз** (token rotation)

---

### 1. Регистрация пользователя

**POST** `/auth/register`

**Описание:** Регистрация нового пользователя в системе.

**Тело запроса:**
```json
{
  "name": "Иван Иванов",
  "email": "ivan@example.com",
  "password": "securePassword123",
  "confirmPassword": "securePassword123"
}
```

**Валидация:**
- `name`: минимум 2 символа, обязательно
- `email`: валидный email, уникальный, обязательно
- `password`: минимум 6 символов, обязательно
- `confirmPassword`: должен совпадать с password

**Успешный ответ (201):**
```json
{
  "success": true,
  "message": "Пользователь успешно зарегистрирован",
  "data": {
    "user": {
      "id": "uuid-v4",
      "name": "Иван Иванов",
      "email": "ivan@example.com",
      "role": null,
      "avatar": null,
      "rating": 0,
      "reviewsCount": 0,
      "completedTasks": 0,
      "hasCompletedOnboarding": false,
      "createdAt": "2025-11-07T10:00:00Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 900
  }
}
```

**Поля ответа:**
- `accessToken` - Токен для API запросов (15 минут)
- `refreshToken` - Токен для обновления (7 дней)
- `expiresIn` - Время жизни access token в секундах (900 = 15 минут)

**Ошибки:**
```json
{
  "success": false,
  "message": "Ошибка валидации",
  "errors": {
    "email": "Email уже используется",
    "password": "Пароль должен содержать минимум 6 символов"
  }
}
```

---

### 2. Вход в систему

**POST** `/auth/login`

**Описание:** Аутентификация пользователя.

**Тело запроса:**
```json
{
  "email": "ivan@example.com",
  "password": "securePassword123"
}
```

**Успешный ответ (200):**
```json
{
  "success": true,
  "message": "Успешный вход",
  "data": {
    "user": {
      "id": "uuid-v4",
      "name": "Иван Иванов",
      "email": "ivan@example.com",
      "role": "both",
      "avatar": "https://cdn.reshim.com/avatars/user123.jpg",
      "rating": 4.8,
      "reviewsCount": 47,
      "completedTasks": 52,
      "hasCompletedOnboarding": true,
      "createdAt": "2023-03-15T10:00:00Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 900
  }
}
```

**Ошибки (401):**
```json
{
  "success": false,
  "message": "Неверный email или пароль"
}
```

**Rate Limiting:**
- Максимум 5 попыток за 15 минут
- После превышения: `"Слишком много попыток входа. Попробуйте через 15 минут."`

---

### 3. Получить текущего пользователя

**GET** `/auth/me`

**Требуется:** Authorization header

**Успешный ответ (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-v4",
    "name": "Иван Иванов",
    "email": "ivan@example.com",
    "phone": "+7 (999) 123-45-67",
    "role": "both",
    "avatar": "https://cdn.reshim.com/avatars/user123.jpg",
    "bio": "Профессиональный мастер по сборке мебели",
    "location": "Москва",
    "rating": 4.8,
    "reviewsCount": 47,
    "completedTasks": 52,
    "memberSince": "2023-03-15T10:00:00Z",
    "createdAt": "2023-03-15T10:00:00Z",
    "updatedAt": "2025-11-07T10:00:00Z"
  }
}
```

---

### 4. Обновить токены

**POST** `/auth/refresh`

**Описание:** Обновление истекшего access token используя refresh token.

**Тело запроса:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Успешный ответ (200):**
```json
{
  "success": true,
  "message": "Токены успешно обновлены",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 900
  }
}
```

**Важно:**
- Старый refresh token становится недействительным (token rotation)
- Используйте новый refresh token для следующего обновления
- Это защищает от переиспользования украденных токенов

**Ошибки (401):**
```json
{
  "success": false,
  "message": "Недействительный или истекший refresh token"
}
```

---

### 5. Выход из системы

**POST** `/auth/logout`

**Требуется:** Authorization header

**Тело запроса (опционально):**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Описание:**
- Если `refreshToken` передан - удаляет только этот токен (logout с одного устройства)
- Если `refreshToken` НЕ передан - удаляет все токены пользователя (logout со всех устройств)

**Успешный ответ (200):**
```json
{
  "success": true,
  "message": "Выход выполнен успешно"
}
```

---

### 5. Восстановление пароля

**POST** `/auth/forgot-password`

**Тело запроса:**
```json
{
  "email": "ivan@example.com"
}
```

**Успешный ответ (200):**
```json
{
  "success": true,
  "message": "Инструкции по восстановлению пароля отправлены на email"
}
```

---

## 👤 Управление профилями

### 6. Получить профиль пользователя

**GET** `/users/:userId`

**Параметры:**
- `userId` - ID пользователя

**Успешный ответ (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid-v4",
      "name": "Дмитрий Иванов",
      "avatar": "https://cdn.reshim.com/avatars/user456.jpg",
      "bio": "Профессиональный мастер по сборке мебели. Работаю более 5 лет.",
      "location": "Москва",
      "rating": 4.8,
      "reviewsCount": 47,
      "completedTasks": 52,
      "memberSince": "2023-03-15T10:00:00Z"
    },
    "stats": {
      "activeTasksAsPoster": 2,
      "activeTasksAsTasker": 3,
      "responseTime": "в течение часа"
    },
    "ratingDistribution": {
      "5": 38,
      "4": 7,
      "3": 2,
      "2": 0,
      "1": 0
    }
  }
}
```

---

### 7. Обновить профиль

**PUT** `/users/profile`

**Требуется:** Authorization header

**Тело запроса:**
```json
{
  "name": "Дмитрий Иванов",
  "bio": "Профессиональный мастер по сборке мебели",
  "location": "Москва",
  "phone": "+7 (999) 123-45-67",
  "role": "both"
}
```

**Успешный ответ (200):**
```json
{
  "success": true,
  "message": "Профиль успешно обновлен",
  "data": {
    "id": "uuid-v4",
    "name": "Дмитрий Иванов",
    "email": "dmitry@example.com",
    "phone": "+7 (999) 123-45-67",
    "role": "both",
    "avatar": "https://cdn.reshim.com/avatars/user123.jpg",
    "bio": "Профессиональный мастер по сборке мебели",
    "location": "Москва",
    "updatedAt": "2025-11-07T10:00:00Z"
  }
}
```

---

### 8. Загрузить аватар

**POST** `/users/avatar`

**Требуется:** Authorization header

**Тело запроса:** multipart/form-data
- `avatar` - файл изображения (JPG, PNG, max 5MB)

**Успешный ответ (200):**
```json
{
  "success": true,
  "message": "Аватар успешно загружен",
  "data": {
    "avatarUrl": "https://cdn.reshim.com/avatars/user123-timestamp.jpg"
  }
}
```

---

## 📋 Управление задачами

### 9. Получить список задач

**GET** `/tasks`

**Query параметры:**
- `category` - ID категории (опционально)
- `status` - Статус задачи: open, in_progress, completed (опционально)
- `location` - Локация (опционально)
- `minPrice` - Минимальная цена (опционально)
- `maxPrice` - Максимальная цена (опционально)
- `sortBy` - Сортировка: date, price_asc, price_desc, offers (по умолчанию: date)
- `page` - Номер страницы (по умолчанию: 1)
- `limit` - Количество на странице (по умолчанию: 10, макс: 50)
- `search` - Поисковый запрос (опционально)

**Пример запроса:**
```
GET /tasks?category=repair&status=open&sortBy=date&page=1&limit=10
```

**Успешный ответ (200):**
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "task-uuid-1",
        "title": "Сборка мебели IKEA",
        "description": "Нужно собрать шкаф-купе и две тумбочки",
        "category": {
          "id": "repair",
          "name": "Ремонт и строительство"
        },
        "price": 3000,
        "priceType": "fixed",
        "priceMax": null,
        "location": "Москва, Чертаново",
        "locationCoords": {
          "lat": 55.6333,
          "lng": 37.6000
        },
        "deadline": "2025-10-25T23:59:59Z",
        "status": "open",
        "offersCount": 12,
        "author": {
          "id": "user-uuid",
          "name": "Анна Смирнова",
          "avatar": "https://cdn.reshim.com/avatars/user789.jpg",
          "rating": 4.8
        },
        "createdAt": "2025-10-19T10:00:00Z",
        "updatedAt": "2025-10-19T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 156,
      "totalPages": 16,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

---

### 10. Получить задачу по ID

**GET** `/tasks/:taskId`

**Параметры:**
- `taskId` - ID задачи

**Успешный ответ (200):**
```json
{
  "success": true,
  "data": {
    "id": "task-uuid-1",
    "title": "Сборка мебели IKEA",
    "description": "Нужно собрать шкаф-купе (3 метра) и две тумбочки. Все инструменты есть...",
    "category": {
      "id": "repair",
      "name": "Ремонт и строительство"
    },
    "price": 3000,
    "priceType": "range",
    "priceMax": 5000,
    "location": "Москва, Чертаново, ул. Чертановская 14",
    "locationCoords": {
      "lat": 55.6333,
      "lng": 37.6000
    },
    "deadline": "2025-10-25T23:59:59Z",
    "status": "open",
    "author": {
      "id": "user-uuid",
      "name": "Анна Смирнова",
      "avatar": "https://cdn.reshim.com/avatars/user789.jpg",
      "rating": 4.8,
      "reviewsCount": 15
    },
    "offersCount": 12,
    "createdAt": "2025-10-19T10:00:00Z",
    "updatedAt": "2025-10-19T10:00:00Z"
  }
}
```

---

### 11. Создать задачу

**POST** `/tasks`

**Требуется:** Authorization header

**Тело запроса:**
```json
{
  "title": "Сборка мебели IKEA",
  "category": "repair",
  "description": "Нужно собрать шкаф-купе и две тумбочки. Все инструменты есть.",
  "budgetType": "fixed",
  "budgetAmount": 3000,
  "budgetMax": null,
  "deadline": "2025-10-25T23:59:59Z",
  "location": "Москва, Чертаново",
  "locationCoords": {
    "lat": 55.6333,
    "lng": 37.6000
  }
}
```

**Валидация:**
- `title`: 5-200 символов, обязательно
- `category`: существующая категория, обязательно
- `description`: минимум 50 символов, обязательно
- `budgetType`: "fixed", "hourly", "range", "negotiable", обязательно
- `budgetAmount`: число > 0, обязательно для fixed/hourly/range
- `budgetMax`: число > budgetAmount, обязательно для range
- `deadline`: дата в будущем, обязательно
- `location`: минимум 5 символов, обязательно

**Успешный ответ (201):**
```json
{
  "success": true,
  "message": "Задача успешно создана",
  "data": {
    "id": "task-uuid-new",
    "title": "Сборка мебели IKEA",
    "category": {
      "id": "repair",
      "name": "Ремонт и строительство"
    },
    "description": "Нужно собрать шкаф-купе и две тумбочки...",
    "price": 3000,
    "priceType": "fixed",
    "location": "Москва, Чертаново",
    "deadline": "2025-10-25T23:59:59Z",
    "status": "open",
    "createdAt": "2025-11-07T10:00:00Z"
  }
}
```

---

### 12. Обновить задачу

**PUT** `/tasks/:taskId`

**Требуется:** Authorization header (только автор задачи)

**Тело запроса:** (все поля опциональны)
```json
{
  "title": "Сборка мебели IKEA (обновлено)",
  "description": "Обновленное описание",
  "budgetAmount": 3500,
  "deadline": "2025-10-26T23:59:59Z",
  "location": "Москва, Чертаново, ул. Чертановская 14"
}
```

**Успешный ответ (200):**
```json
{
  "success": true,
  "message": "Задача успешно обновлена",
  "data": {
    "id": "task-uuid-1",
    "title": "Сборка мебели IKEA (обновлено)",
    "updatedAt": "2025-11-07T10:30:00Z"
  }
}
```

---

### 13. Удалить задачу

**DELETE** `/tasks/:taskId`

**Требуется:** Authorization header (только автор задачи)

**Успешный ответ (200):**
```json
{
  "success": true,
  "message": "Задача успешно удалена"
}
```

**Примечание:** Задачу можно удалить только если:
- Статус задачи "open"
- Нет принятых откликов
- Пользователь является автором

---

### 14. Получить мои задачи

**GET** `/tasks/my`

**Требуется:** Authorization header

**Query параметры:**
- `status` - Фильтр по статусу (опционально)
- `page`, `limit` - Пагинация

**Успешный ответ (200):**
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "task-uuid-1",
        "title": "Сборка мебели IKEA",
        "category": {
          "id": "repair",
          "name": "Ремонт и строительство"
        },
        "price": 3000,
        "status": "open",
        "offersCount": 12,
        "createdAt": "2025-10-19T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 5,
      "totalPages": 1
    }
  }
}
```

---

## 💼 Управление откликами

### 15. Создать отклик на задачу

**POST** `/tasks/:taskId/offers`

**Требуется:** Authorization header

**Тело запроса:**
```json
{
  "price": 3500,
  "description": "Здравствуйте! Соберу вашу мебель качественно и аккуратно. Есть опыт сборки мебели IKEA более 3 лет.",
  "estimatedTime": "3-4 часа"
}
```

**Валидация:**
- `price`: число > 0, обязательно
- `description`: минимум 20 символов, обязательно
- `estimatedTime`: строка, обязательно

**Успешный ответ (201):**
```json
{
  "success": true,
  "message": "Отклик успешно отправлен",
  "data": {
    "id": "offer-uuid-new",
    "taskId": "task-uuid-1",
    "taskerId": "user-uuid",
    "price": 3500,
    "description": "Здравствуйте! Соберу вашу мебель...",
    "estimatedTime": "3-4 часа",
    "status": "pending",
    "createdAt": "2025-11-07T10:00:00Z"
  }
}
```

**Ошибки:**
- `400` - Нельзя откликнуться на свою задачу
- `409` - Вы уже откликнулись на эту задачу
- `404` - Задача не найдена или закрыта

---

### 16. Получить отклики на задачу

**GET** `/tasks/:taskId/offers`

**Требуется:** Authorization header (только автор задачи)

**Успешный ответ (200):**
```json
{
  "success": true,
  "data": {
    "offers": [
      {
        "id": "offer-uuid-1",
        "tasker": {
          "id": "tasker-uuid-1",
          "name": "Дмитрий Иванов",
          "avatar": "https://cdn.reshim.com/avatars/user123.jpg",
          "rating": 4.9,
          "reviewsCount": 47,
          "completedTasks": 52
        },
        "price": 3500,
        "description": "Здравствуйте! Соберу вашу мебель качественно и аккуратно...",
        "estimatedTime": "3-4 часа",
        "status": "pending",
        "createdAt": "2025-10-19T10:30:00Z"
      }
    ],
    "total": 12
  }
}
```

---

### 17. Получить мои отклики

**GET** `/offers/my`

**Требуется:** Authorization header

**Query параметры:**
- `status` - Фильтр по статусу: pending, accepted, rejected (опционально)
- `page`, `limit` - Пагинация

**Успешный ответ (200):**
```json
{
  "success": true,
  "data": {
    "offers": [
      {
        "id": "offer-uuid-1",
        "task": {
          "id": "task-uuid-1",
          "title": "Сборка мебели IKEA",
          "category": "Ремонт и строительство",
          "location": "Москва, Чертаново",
          "deadline": "2025-10-25T23:59:59Z",
          "author": {
            "id": "user-uuid",
            "name": "Анна Смирнова",
            "avatar": "https://cdn.reshim.com/avatars/user789.jpg"
          }
        },
        "myPrice": 3500,
        "myDescription": "Здравствуйте! Соберу вашу мебель...",
        "status": "pending",
        "createdAt": "2025-10-19T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 8,
      "totalPages": 1
    }
  }
}
```

---

### 18. Принять отклик

**POST** `/offers/:offerId/accept`

**Требуется:** Authorization header (только автор задачи)

**Успешный ответ (200):**
```json
{
  "success": true,
  "message": "Отклик принят. Исполнитель назначен на задачу",
  "data": {
    "offerId": "offer-uuid-1",
    "status": "accepted",
    "task": {
      "id": "task-uuid-1",
      "status": "in_progress"
    }
  }
}
```

**Примечание:** При принятии отклика:
- Статус отклика меняется на "accepted"
- Статус задачи меняется на "in_progress"
- Все остальные отклики автоматически отклоняются
- Отправляются уведомления

---

### 19. Отклонить отклик

**POST** `/offers/:offerId/reject`

**Требуется:** Authorization header (только автор задачи)

**Тело запроса:** (опционально)
```json
{
  "reason": "Выбрали другого исполнителя"
}
```

**Успешный ответ (200):**
```json
{
  "success": true,
  "message": "Отклик отклонен",
  "data": {
    "offerId": "offer-uuid-1",
    "status": "rejected"
  }
}
```

---

## ⭐ Система отзывов

### 20. Оставить отзыв

**POST** `/reviews`

**Требуется:** Authorization header

**Тело запроса:**
```json
{
  "taskId": "task-uuid-1",
  "revieweeId": "user-uuid-tasker",
  "rating": 5,
  "comment": "Отличный мастер! Собрал шкаф быстро и аккуратно. Все инструменты свои, работал чисто. Рекомендую!"
}
```

**Валидация:**
- `taskId`: существующая задача, обязательно
- `revieweeId`: ID исполнителя или заказчика, обязательно
- `rating`: число от 1 до 5, обязательно
- `comment`: минимум 10 символов, обязательно

**Успешный ответ (201):**
```json
{
  "success": true,
  "message": "Отзыв успешно опубликован",
  "data": {
    "id": "review-uuid-new",
    "taskId": "task-uuid-1",
    "taskTitle": "Сборка мебели IKEA",
    "reviewerId": "user-uuid-poster",
    "revieweeId": "user-uuid-tasker",
    "rating": 5,
    "comment": "Отличный мастер! Собрал шкаф быстро и аккуратно...",
    "createdAt": "2025-11-07T10:00:00Z"
  }
}
```

**Ошибки:**
- `400` - Задача не завершена
- `409` - Вы уже оставили отзыв для этой задачи
- `403` - Вы не участвовали в этой задаче

---

### 21. Получить отзывы пользователя

**GET** `/users/:userId/reviews`

**Query параметры:**
- `page`, `limit` - Пагинация

**Успешный ответ (200):**
```json
{
  "success": true,
  "data": {
    "reviews": [
      {
        "id": "review-uuid-1",
        "author": {
          "id": "user-uuid-author",
          "name": "Анна Смирнова",
          "avatar": "https://cdn.reshim.com/avatars/user789.jpg"
        },
        "rating": 5,
        "comment": "Отличный мастер! Собрал шкаф быстро и аккуратно...",
        "taskTitle": "Сборка мебели IKEA",
        "createdAt": "2025-10-15T14:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 47,
      "totalPages": 5
    },
    "averageRating": 4.8
  }
}
```

---

## 📂 Категории

### 22. Получить список категорий

**GET** `/categories`

**Успешный ответ (200):**
```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "id": "repair",
        "name": "Ремонт и строительство",
        "icon": "wrench",
        "tasksCount": 234
      },
      {
        "id": "delivery",
        "name": "Доставка",
        "icon": "package",
        "tasksCount": 156
      },
      {
        "id": "courier",
        "name": "Курьерские поручения",
        "icon": "bike",
        "tasksCount": 89
      },
      {
        "id": "cleaning",
        "name": "Уборка",
        "icon": "sparkles",
        "tasksCount": 178
      },
      {
        "id": "education",
        "name": "Репетиторы и обучение",
        "icon": "graduation-cap",
        "tasksCount": 145
      },
      {
        "id": "it",
        "name": "IT и цифровые услуги",
        "icon": "laptop",
        "tasksCount": 267
      },
      {
        "id": "beauty",
        "name": "Красота и здоровье",
        "icon": "heart",
        "tasksCount": 92
      },
      {
        "id": "media",
        "name": "Фото / Видео / Дизайн",
        "icon": "camera",
        "tasksCount": 103
      },
      {
        "id": "auto",
        "name": "Автоуслуги",
        "icon": "car",
        "tasksCount": 67
      },
      {
        "id": "legal",
        "name": "Юридические и финансовые",
        "icon": "scale",
        "tasksCount": 54
      },
      {
        "id": "other",
        "name": "Прочее",
        "icon": "more-horizontal",
        "tasksCount": 198
      }
    ]
  }
}
```

---

## 🔍 Поиск

### 23. Поиск задач

**GET** `/search/tasks`

**Query параметры:**
- `q` - Поисковый запрос (обязательно)
- `category` - Фильтр по категории (опционально)
- `location` - Фильтр по локации (опционально)
- `page`, `limit` - Пагинация

**Пример:**
```
GET /search/tasks?q=сборка мебели&category=repair&location=Москва
```

**Успешный ответ (200):**
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "task-uuid-1",
        "title": "Сборка мебели IKEA",
        "description": "Нужно собрать шкаф-купе...",
        "category": {
          "id": "repair",
          "name": "Ремонт и строительство"
        },
        "price": 3000,
        "location": "Москва, Чертаново",
        "relevance": 0.95
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 23,
      "totalPages": 3
    }
  }
}
```

---

## 📊 Статистика

### 24. Получить статистику пользователя

**GET** `/users/:userId/stats`

**Успешный ответ (200):**
```json
{
  "success": true,
  "data": {
    "completedTasks": 52,
    "activeTasksAsPoster": 2,
    "activeTasksAsTasker": 3,
    "totalEarned": 156000,
    "totalSpent": 89000,
    "averageRating": 4.8,
    "reviewsCount": 47,
    "responseTime": "в течение часа",
    "completionRate": 98.5,
    "memberSince": "2023-03-15T10:00:00Z"
  }
}
```

---

## 🔔 Уведомления (будущая функциональность)

### 25. Получить уведомления

**GET** `/notifications`

**Требуется:** Authorization header

**Query параметры:**
- `unreadOnly` - Только непрочитанные (boolean, опционально)
- `page`, `limit` - Пагинация

**Успешный ответ (200):**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "notif-uuid-1",
        "type": "new_offer",
        "title": "Новый отклик на вашу задачу",
        "message": "Дмитрий Иванов откликнулся на задачу 'Сборка мебели IKEA'",
        "data": {
          "taskId": "task-uuid-1",
          "offerId": "offer-uuid-1"
        },
        "isRead": false,
        "createdAt": "2025-11-07T10:00:00Z"
      }
    ],
    "unreadCount": 5,
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "totalPages": 3
    }
  }
}
```

---

### 26. Отметить уведомление как прочитанное

**PUT** `/notifications/:notificationId/read`

**Требуется:** Authorization header

**Успешный ответ (200):**
```json
{
  "success": true,
  "message": "Уведомление отмечено как прочитанное"
}
```

---

## 📝 Примечания

### Rate Limiting:
- Аутентификация: 5 запросов в минуту
- Создание задач: 10 запросов в час
- Создание откликов: 20 запросов в час
- Общие запросы: 100 запросов в минуту

### Пагинация:
- По умолчанию: `page=1`, `limit=10`
- Максимальный `limit`: 50

### Даты:
- Все даты в формате ISO 8601 (UTC)
- Пример: `2025-11-07T10:00:00Z`

### Ошибки:
Все ошибки возвращаются в едином формате:
```json
{
  "success": false,
  "message": "Описание ошибки",
  "errors": {
    "field": "Детали ошибки"
  }
}
```

---

**Версия API:** v1  
**Дата обновления:** 7 ноября 2025  
**Статус:** В разработке

