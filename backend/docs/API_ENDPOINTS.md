# DELO API Documentation

**Платформа маркетплейса задач и услуг**

**Base URL:** `http://localhost:8000/api/v1`  
**Swagger UI:** `http://localhost:8000/api/docs`

---

## Authentication

All protected endpoints require JWT Bearer token in Authorization header:
```
Authorization: Bearer <access_token>
```

### Token System
- **Access Token**: 15 minutes lifetime
- **Refresh Token**: 7 days lifetime, stored hashed in database
- **Token Rotation**: Old refresh token is invalidated when new pair is generated

---

## Endpoints

### 1. Authentication (8 endpoints)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | No | Register new user |
| POST | `/auth/login` | No | Login (rate limited: 5/15min) |
| POST | `/auth/refresh` | No | Refresh token pair |
| POST | `/auth/forgot-password` | No | Request password reset |
| POST | `/auth/reset-password` | No | Reset password with token |
| GET | `/auth/me` | Yes | Get current user profile |
| POST | `/auth/logout` | Yes | Logout (device or global) |
| POST | `/auth/complete-onboarding` | Yes | Complete user onboarding |

#### POST /auth/register
```json
{
  "name": "Иван Иванов",
  "email": "user@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

#### POST /auth/login
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "success": true,
  "data": {
    "user": { "id": "uuid", "name": "...", "email": "...", "role": "both" },
    "accessToken": "jwt...",
    "refreshToken": "jwt...",
    "expiresIn": 900
  }
}
```

#### POST /auth/complete-onboarding
```json
{
  "role": "poster" | "tasker" | "both"
}
```

---

### 2. Users (4 endpoints)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/users/:userId` | No | Get user profile by ID |
| PUT | `/users/profile` | Yes | Update own profile |
| POST | `/users/avatar` | Yes | Upload avatar image (legacy, local storage) |
| PUT | `/users/avatar` | Yes | Update avatar URL (after Object Storage upload) |

#### PUT /users/profile
```json
{
  "name": "Новое Имя",
  "bio": "О себе",
  "location": "Москва",
  "phone": "+7 999 123-45-67"
}
```

#### POST /users/avatar (Legacy)
Form-data with file field `avatar`. Supported formats: JPEG, PNG, GIF, WEBP. Max size: 5MB.

#### PUT /users/avatar (Object Storage)
```json
{
  "avatarUrl": "/objects/avatars/user-id-timestamp.jpg"
}
```

Response:
```json
{
  "success": true,
  "message": "Аватар обновлен",
  "data": {
    "avatarUrl": "/objects/avatars/user-id-timestamp.jpg"
  }
}
```

---

### 3. Tasks (7 endpoints)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/tasks` | No | List tasks with filters |
| GET | `/tasks/:id` | No | Get task by ID |
| POST | `/tasks` | Yes | Create new task |
| PUT | `/tasks/:id` | Yes | Update task |
| DELETE | `/tasks/:id` | Yes | Delete task |
| PUT | `/tasks/:id/complete` | Yes | Mark task as completed |
| PUT | `/tasks/:id/cancel` | Yes | Cancel task |

#### GET /tasks - Query Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| page | integer | Page number (default: 1) |
| limit | integer | Items per page (default: 10) |
| category_id | uuid | Filter by category |
| status | string | open, in_progress, completed, cancelled |
| search | string | Search in title and description |
| location | string | Filter by location |
| min_budget | number | Minimum budget filter |
| max_budget | number | Maximum budget filter |
| sort_by | string | date, price, offers |
| sort_order | string | asc, desc |

#### POST /tasks
```json
{
  "title": "Разработать веб-сайт",
  "description": "Нужен сайт-визитка для строительной компании...",
  "category_id": "uuid",
  "budget_type": "fixed",
  "budget_min": 10000,
  "budget_max": 50000,
  "deadline": "2025-12-31",
  "location": "Москва"
}
```

Budget types:
- `negotiable` - no budget specified
- `fixed` - requires budget_min and budget_max
- `hourly` - requires hourly_rate

---

### 4. Offers (6 endpoints)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/tasks/:taskId/offers` | Yes | Create offer on task |
| GET | `/tasks/:taskId/offers` | Yes | Get offers for task (poster only) |
| GET | `/offers/my` | Yes | Get my offers (tasker) |
| GET | `/offers/for-my-tasks` | Yes | Get offers on my tasks (poster) |
| POST | `/offers/:offerId/accept` | Yes | Accept offer (poster) |
| POST | `/offers/:offerId/reject` | Yes | Reject offer (poster) |

#### POST /tasks/:taskId/offers
```json
{
  "message": "Готов выполнить задачу качественно и в срок...",
  "proposed_price": 15000,
  "estimated_time": "3 дня"
}
```

#### GET /offers/for-my-tasks - Response
```json
{
  "success": true,
  "data": {
    "offers": [{
      "id": "uuid",
      "task_id": "uuid",
      "task_title": "...",
      "task_category": "...",
      "tasker_id": "uuid",
      "tasker_name": "...",
      "tasker_avatar": "url",
      "tasker_rating": 4.8,
      "tasker_reviews_count": 15,
      "tasker_completed_tasks": 23,
      "proposed_price": 15000,
      "message": "...",
      "status": "pending",
      "created_at": "2025-01-15T10:30:00Z"
    }],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 5,
      "totalPages": 1
    }
  }
}
```

---

### 5. Reviews (2 endpoints)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/reviews` | Yes | Create review |
| GET | `/reviews/user/:userId` | No | Get user reviews with stats |

#### POST /reviews
```json
{
  "task_id": "uuid",
  "reviewed_user_id": "uuid",
  "rating": 5,
  "comment": "Отличная работа!"
}
```

---

### 6. Notifications (3 endpoints)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/notifications` | Yes | Get user notifications |
| PATCH | `/notifications/:id/read` | Yes | Mark notification as read |
| PATCH | `/notifications/read-all` | Yes | Mark all as read |

---

### 7. Chat (6 endpoints)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/chat/conversations` | Yes | List conversations |
| GET | `/chat/conversations/unread` | Yes | Get unread count |
| GET | `/chat/conversations/:id` | Yes | Get conversation details |
| GET | `/chat/conversations/:id/messages` | Yes | Get messages |
| POST | `/chat/conversations/:id/read` | Yes | Mark messages as read |
| POST | `/chat/tasks/:taskId/conversations` | Yes | Start conversation for task |

#### WebSocket Events
Connect to: `ws://localhost:8000` with auth token

Events:
- `join_conversation` - Join conversation room
- `leave_conversation` - Leave conversation room  
- `send_message` - Send message
- `new_message` - Receive message
- `typing` - User typing indicator
- `message_read` - Message read confirmation

---

### 8. Categories (1 endpoint)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/categories` | No | List all categories |

Response:
```json
{
  "success": true,
  "data": {
    "categories": [
      { "id": "uuid", "name": "IT и разработка", "description": "..." },
      { "id": "uuid", "name": "Ремонт", "description": "..." }
    ]
  }
}
```

---

### 9. Storage (1 endpoint) - NEW

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/storage/upload-url` | Yes | Get presigned upload URL |

#### POST /storage/upload-url
Request:
```json
{
  "contentType": "image/jpeg"
}
```

Response:
```json
{
  "success": true,
  "message": "URL для загрузки получен",
  "data": {
    "uploadUrl": "https://storage.googleapis.com/...",
    "objectPath": "/objects/avatars/uuid-timestamp.jpg"
  }
}
```

#### Avatar Upload Flow
1. **Get presigned URL**: `POST /storage/upload-url` with contentType
2. **Upload file**: PUT request to `uploadUrl` with file binary and `Content-Type` header
3. **Update avatar**: `PUT /users/avatar` with `objectPath` from step 1
4. **Access avatar**: Files served via `/objects/avatars/*` routes

---

## Error Responses

All errors follow this format:
```json
{
  "success": false,
  "message": "Описание ошибки",
  "error": "Детали ошибки (опционально)"
}
```

### HTTP Status Codes
| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict (e.g., duplicate entry) |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

---

## Rate Limiting

- Login: 5 requests per 15 minutes
- General API: 100 requests per minute

---

## Pagination

Paginated responses include:
```json
{
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

---

### 10. My Tasks (1 endpoint)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/tasks/my-tasks` | Yes | Get current user's tasks |

Response:
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "uuid",
        "title": "...",
        "description": "...",
        "status": "active",
        "budget_type": "fixed",
        "budget_min": 10000,
        "budget_max": 50000,
        "deadline": "2025-12-31",
        "location": "Москва",
        "created_at": "...",
        "category_id": "uuid",
        "category_name": "IT и разработка",
        "offers_count": 5
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 5,
      "totalPages": 1
    }
  }
}
```

---

**Total Endpoints: 38**
