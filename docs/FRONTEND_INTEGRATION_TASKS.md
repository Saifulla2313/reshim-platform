# Задачи интеграции фронтенда с бэкендом

## Статус компонентов

| Компонент | API интеграция | Статус | Примечания |
|-----------|---------------|--------|------------|
| Login.tsx | `/auth/login` | Работает | Сохраняет токены в cookies |
| Register.tsx | `/auth/register` | Работает | Сохраняет токены в cookies |
| HomePage.tsx | `/categories` | Работает | Загружает категории |
| TaskList.tsx | `/tasks` | Работает | Фильтрация, пагинация |
| TaskDetail.tsx | `/api/tasks/:id` | Требует исправления | Неправильный endpoint |
| CreateTask.tsx | `/tasks` POST | Работает | Создание задачи |
| MyProfile.tsx | `/auth/me`, `/tasks/my-tasks` | Частично | Требует доработки |
| MyOffers.tsx | `/offers/my` | Работает | Загружает отклики |
| EditProfile.tsx | - | Не интегрирован | Нужно добавить API |
| MessagesPanel.tsx | - | Не интегрирован | Нужно добавить WebSocket |
| ReviewForm.tsx | - | Не интегрирован | Нужно добавить API |
| UserProfile.tsx | - | Не интегрирован | Нужно добавить API |
| Onboarding*.tsx | `/auth/complete-onboarding` | Не интегрирован | Нужно добавить API |

---

## Приоритетные задачи

### 1. Исправить TaskDetail.tsx
**Проблема:** Использует неправильный endpoint `/api/tasks/${taskId}`  
**Решение:** Изменить на `/api/v1/tasks/${taskId}` или использовать `useAuthFetchWithBase`  
**Приоритет:** Высокий

### 2. Интегрировать EditProfile.tsx
**Требуется:**
- `PUT /users/profile` - обновление профиля
- `POST /storage/upload-url` - получение URL для загрузки аватара
- `PUT /users/avatar` - сохранение URL аватара
**Приоритет:** Высокий

### 3. Интегрировать MessagesPanel.tsx с чатом
**Требуется:**
- `GET /chat/conversations` - список диалогов
- `GET /chat/conversations/:id/messages` - сообщения диалога
- WebSocket для real-time сообщений
- `POST /chat/tasks/:taskId/conversations` - создание диалога
**Приоритет:** Высокий

### 4. Интегрировать ReviewForm.tsx
**Требуется:**
- `POST /reviews` - создание отзыва
**Приоритет:** Средний

### 5. Интегрировать UserProfile.tsx
**Требуется:**
- `GET /users/:userId` - профиль пользователя
- `GET /reviews/user/:userId` - отзывы пользователя
**Приоритет:** Средний

### 6. Интегрировать Onboarding компоненты
**Требуется:**
- `POST /auth/complete-onboarding` - завершение онбординга с выбором роли
**Приоритет:** Высокий

### 7. Добавить функционал уведомлений
**Требуется:**
- `GET /notifications` - список уведомлений
- `PATCH /notifications/:id/read` - отметить прочитанным
- `PATCH /notifications/read-all` - отметить все прочитанными
**Приоритет:** Средний

### 8. Исправить MyProfile.tsx
**Проблема:** Неправильный endpoint для отзывов (`/reviews/my-reviews` не существует)  
**Решение:** Использовать `GET /reviews/user/:userId` после получения userId из `/auth/me`  
**Приоритет:** Высокий

---

## Дополнительные задачи

### 9. Добавить обработку ошибок авторизации
- Автоматический refresh токена при 401 ошибке
- Перенаправление на /login при истёкшей сессии

### 10. Добавить загрузку аватаров
- Компонент для загрузки изображений
- Интеграция с Object Storage (presigned URLs)

### 11. Добавить поддержку откликов на задачи
- `POST /tasks/:taskId/offers` - создание отклика
- `POST /offers/:id/accept` - принятие отклика
- `POST /offers/:id/reject` - отклонение отклика

### 12. Настроить WebSocket для real-time функций
- Чат сообщения
- Уведомления
- Обновление статуса заданий

---

## API Endpoints по компонентам

### Аутентификация
- `POST /auth/register` - регистрация
- `POST /auth/login` - вход
- `POST /auth/refresh` - обновление токена
- `POST /auth/logout` - выход
- `GET /auth/me` - текущий пользователь
- `POST /auth/complete-onboarding` - завершение онбординга

### Пользователи
- `GET /users/:userId` - профиль пользователя
- `PUT /users/profile` - обновление профиля
- `PUT /users/avatar` - обновление аватара

### Задачи
- `GET /tasks` - список задач
- `GET /tasks/:id` - детали задачи
- `POST /tasks` - создание задачи
- `PUT /tasks/:id` - обновление задачи
- `DELETE /tasks/:id` - удаление задачи
- `GET /tasks/my-tasks` - мои задачи
- `POST /tasks/:id/complete` - завершить задачу
- `POST /tasks/:id/cancel` - отменить задачу

### Отклики
- `GET /offers/my` - мои отклики
- `GET /offers/for-my-tasks` - отклики на мои задачи
- `POST /tasks/:taskId/offers` - создать отклик
- `POST /offers/:id/accept` - принять отклик
- `POST /offers/:id/reject` - отклонить отклик

### Отзывы
- `POST /reviews` - создать отзыв
- `GET /reviews/user/:userId` - отзывы пользователя

### Чат
- `GET /chat/conversations` - список диалогов
- `GET /chat/conversations/:id` - детали диалога
- `GET /chat/conversations/:id/messages` - сообщения
- `POST /chat/conversations/:id/read` - отметить прочитанным
- `POST /chat/tasks/:taskId/conversations` - создать диалог
- `GET /chat/conversations/unread` - количество непрочитанных

### Уведомления
- `GET /notifications` - список уведомлений
- `PATCH /notifications/:id/read` - отметить прочитанным
- `PATCH /notifications/read-all` - отметить все прочитанными

### Категории
- `GET /categories` - список категорий

### Хранилище
- `POST /storage/upload-url` - получить URL для загрузки

---

## Заметки

1. **Токены хранятся в cookies**: `access` и `refresh`
2. **BASE_URL**: `/api/v1` (через Next.js rewrites на localhost:8000)
3. **Авторизация**: Bearer token в заголовке Authorization
4. **Формат ответов**: `{ success: boolean, data: {...}, message?: string }`
