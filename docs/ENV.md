# Переменные окружения (Environment Variables)

## Backend (.env в папке backend/)

### Основные настройки сервера
| Переменная | Описание | По умолчанию | Обязательная |
|-----------|----------|--------------|--------------|
| `PORT` | Порт сервера | `8000` | Нет |
| `NODE_ENV` | Окружение (development/production) | `development` | Нет |
| `API_VERSION` | Версия API | `v1` | Нет |
| `CORS_ORIGIN` | Разрешённые домены для CORS | `*` | Нет |

### База данных PostgreSQL
| Переменная | Описание | По умолчанию | Обязательная |
|-----------|----------|--------------|--------------|
| `DATABASE_URL` | Полная строка подключения к БД | - | Да (или отдельные PG*) |
| `PGHOST` | Хост базы данных | `localhost` | Да |
| `PGPORT` | Порт базы данных | `5432` | Нет |
| `PGDATABASE` | Имя базы данных | `reshim_db` | Да |
| `PGUSER` | Пользователь БД | `postgres` | Да |
| `PGPASSWORD` | Пароль БД | - | Да |
| `DB_SSL` | Использовать SSL | `false` | Нет |
| `DB_POOL_MIN` | Минимум соединений в пуле | `2` | Нет |
| `DB_POOL_MAX` | Максимум соединений в пуле | `10` | Нет |

### JWT и аутентификация
| Переменная | Описание | По умолчанию | Обязательная |
|-----------|----------|--------------|--------------|
| `JWT_SECRET` | Секретный ключ для JWT | - | **Да (в production)** |
| `JWT_ACCESS_TOKEN_EXPIRY` | Время жизни access токена | `15m` | Нет |
| `JWT_REFRESH_TOKEN_EXPIRY` | Время жизни refresh токена | `7d` | Нет |
| `JWT_PASSWORD_RESET_TOKEN_EXPIRY` | Время жизни токена сброса пароля | `1h` | Нет |

### Rate Limiting
| Переменная | Описание | По умолчанию | Обязательная |
|-----------|----------|--------------|--------------|
| `RATE_LIMIT_WINDOW_MS` | Окно ограничения (мс) | `900000` (15 мин) | Нет |
| `RATE_LIMIT_MAX_REQUESTS` | Максимум запросов за окно | `100` | Нет |

### Загрузка файлов
| Переменная | Описание | По умолчанию | Обязательная |
|-----------|----------|--------------|--------------|
| `MAX_FILE_SIZE` | Максимальный размер файла (байты) | `5242880` (5MB) | Нет |
| `UPLOAD_PATH` | Путь для загрузки файлов | `./uploads` | Нет |
| `PRIVATE_OBJECT_DIR` | Директория Object Storage | - | Да (для аватаров) |

### Логирование
| Переменная | Описание | По умолчанию | Обязательная |
|-----------|----------|--------------|--------------|
| `LOG_LEVEL` | Уровень логирования | `info` | Нет |
| `LOG_FILE_PATH` | Путь к лог-файлам | `./logs` | Нет |

### Email (SMTP) - для сброса пароля
| Переменная | Описание | По умолчанию | Обязательная |
|-----------|----------|--------------|--------------|
| `SMTP_HOST` | SMTP сервер | - | Нет (но нужен для email) |
| `SMTP_PORT` | Порт SMTP | `587` | Нет |
| `SMTP_USER` | Email пользователя | - | Нет |
| `SMTP_PASSWORD` | Пароль SMTP | - | Нет |
| `FRONTEND_URL` | URL фронтенда для ссылок в email | `http://localhost:3000` | Нет |

---

## Frontend (.env.local в корне проекта)

| Переменная | Описание | По умолчанию | Обязательная |
|-----------|----------|--------------|--------------|
| `NEXT_PUBLIC_API_BASE_URL` | Базовый URL API | `/api/v1` | Нет |
| `NEXT_PUBLIC_APP_NAME` | Название приложения | `Решим` | Нет |
| `NEXT_PUBLIC_APP_URL` | URL приложения | - | Нет |

---

## Пример .env файла для Backend

```env
# Сервер
PORT=8000
NODE_ENV=development
CORS_ORIGIN=*

# База данных (Replit автоматически устанавливает PG* переменные)
# PGHOST=localhost
# PGPORT=5432
# PGDATABASE=reshim_db
# PGUSER=postgres
# PGPASSWORD=your_password

# JWT (ОБЯЗАТЕЛЬНО измените в production!)
JWT_SECRET=your_super_secret_key_change_in_production
JWT_ACCESS_TOKEN_EXPIRY=15m
JWT_REFRESH_TOKEN_EXPIRY=7d

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Object Storage
PRIVATE_OBJECT_DIR=/reshim-storage

# Email (опционально, для сброса пароля)
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_USER=your-email@gmail.com
# SMTP_PASSWORD=your-app-password
# FRONTEND_URL=https://your-domain.com
```

## Пример .env.local для Frontend

```env
NEXT_PUBLIC_API_BASE_URL=/api/v1
NEXT_PUBLIC_APP_NAME=DELO
```

---

## Важные замечания

1. **В Replit** переменные `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` устанавливаются автоматически при создании PostgreSQL базы данных.

2. **JWT_SECRET** - обязательно замените на уникальный секретный ключ в production!

3. **SMTP** - пока не настроен. Для работы сброса пароля через email необходимо настроить SMTP сервер.

4. **PRIVATE_OBJECT_DIR** - необходим для работы загрузки аватаров через Object Storage.
