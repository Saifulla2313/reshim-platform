# Database Schema - Платформа "Решим"

## 📊 Обзор базы данных

Рекомендуемая СУБД: **PostgreSQL 14+**

Альтернатива: **MySQL 8.0+** или **MongoDB** (с соответствующей адаптацией схемы)

---

## 📐 Диаграмма связей (ER Diagram)

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   Users     │◄───────►│   Tasks     │◄───────►│   Offers    │
│             │  author  │             │  task   │             │
└─────────────┘         └─────────────┘         └─────────────┘
       │                       │                       │
       │                       │                       │
       │                       ▼                       │
       │                ┌─────────────┐               │
       └───────────────►│   Reviews   │◄──────────────┘
         reviewer/      │             │    reviewee
         reviewee       └─────────────┘
                               │
                               │ task
                               ▼
                        ┌─────────────┐
                        │   Tasks     │
                        └─────────────┘

┌─────────────┐         ┌─────────────┐
│ Categories  │◄───────►│   Tasks     │
│             │ category │             │
└─────────────┘         └─────────────┘

┌─────────────┐         ┌─────────────┐
│   Users     │◄───────►│Notifications│
│             │   user   │             │
└─────────────┘         └─────────────┘
```

---

## 📋 Таблицы

### 1. Users (Пользователи)

Хранит информацию о всех пользователях платформы.

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(20) CHECK (role IN ('poster', 'tasker', 'both')),
    avatar_url TEXT,
    bio TEXT,
    location VARCHAR(255),
    rating DECIMAL(2,1) DEFAULT 0.0,
    reviews_count INTEGER DEFAULT 0,
    completed_tasks INTEGER DEFAULT 0,
    email_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Индексы
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_location ON users(location);
CREATE INDEX idx_users_rating ON users(rating DESC);
CREATE INDEX idx_users_created_at ON users(created_at DESC);
```

**Описание полей:**
- `id` - Уникальный идентификатор пользователя (UUID)
- `name` - Имя пользователя
- `email` - Email (уникальный, используется для входа)
- `password_hash` - Хеш пароля (bcrypt)
- `phone` - Номер телефона (опционально)
- `role` - Роль: poster, tasker, both
- `avatar_url` - URL аватара
- `bio` - Описание профиля
- `location` - Город/локация
- `rating` - Средний рейтинг (0.0 - 5.0)
- `reviews_count` - Количество отзывов
- `completed_tasks` - Количество выполненных задач
- `email_verified` - Email подтвержден
- `is_active` - Аккаунт активен
- `last_login_at` - Последний вход
- `created_at` - Дата регистрации
- `updated_at` - Дата последнего обновления

---

### 2. Categories (Категории)

Справочник категорий задач.

```sql
CREATE TABLE categories (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(50),
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Начальные данные
INSERT INTO categories (id, name, icon, sort_order) VALUES
('repair', 'Ремонт и строительство', 'wrench', 1),
('delivery', 'Доставка', 'package', 2),
('courier', 'Курьерские поручения', 'bike', 3),
('cleaning', 'Уборка', 'sparkles', 4),
('education', 'Репетиторы и обучение', 'graduation-cap', 5),
('it', 'IT и цифровые услуги', 'laptop', 6),
('beauty', 'Красота и здоровье', 'heart', 7),
('media', 'Фото / Видео / Дизайн', 'camera', 8),
('auto', 'Автоуслуги', 'car', 9),
('legal', 'Юридические и финансовые', 'scale', 10),
('other', 'Прочее', 'more-horizontal', 11);
```

**Описание полей:**
- `id` - Уникальный идентификатор категории (строка)
- `name` - Название категории
- `icon` - Название иконки (для фронтенда)
- `description` - Описание категории
- `is_active` - Категория активна
- `sort_order` - Порядок сортировки
- `created_at` - Дата создания

---

### 3. Tasks (Задачи)

Хранит все задачи, созданные заказчиками.

```sql
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id VARCHAR(50) NOT NULL REFERENCES categories(id),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10,2),
    price_type VARCHAR(20) NOT NULL CHECK (price_type IN ('fixed', 'hourly', 'range', 'negotiable')),
    price_max DECIMAL(10,2),
    location VARCHAR(255) NOT NULL,
    location_lat DECIMAL(10,8),
    location_lng DECIMAL(11,8),
    deadline TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'completed', 'cancelled')),
    assigned_tasker_id UUID REFERENCES users(id) ON DELETE SET NULL,
    views_count INTEGER DEFAULT 0,
    offers_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    completed_at TIMESTAMP WITH TIME ZONE,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Индексы
CREATE INDEX idx_tasks_author ON tasks(author_id);
CREATE INDEX idx_tasks_category ON tasks(category_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_location ON tasks(location);
CREATE INDEX idx_tasks_deadline ON tasks(deadline);
CREATE INDEX idx_tasks_created_at ON tasks(created_at DESC);
CREATE INDEX idx_tasks_price ON tasks(price);
CREATE INDEX idx_tasks_location_coords ON tasks(location_lat, location_lng);
CREATE INDEX idx_tasks_assigned_tasker ON tasks(assigned_tasker_id);

-- Full-text search index
CREATE INDEX idx_tasks_search ON tasks USING gin(to_tsvector('russian', title || ' ' || description));
```

**Описание полей:**
- `id` - Уникальный идентификатор задачи
- `author_id` - ID автора (заказчика)
- `category_id` - ID категории
- `title` - Название задачи
- `description` - Подробное описание
- `price` - Цена (или минимальная цена для range)
- `price_type` - Тип цены: fixed, hourly, range, negotiable
- `price_max` - Максимальная цена (для range)
- `location` - Адрес/локация (текст)
- `location_lat` - Широта (для карты)
- `location_lng` - Долгота (для карты)
- `deadline` - Срок выполнения
- `status` - Статус: open, in_progress, completed, cancelled
- `assigned_tasker_id` - ID назначенного исполнителя
- `views_count` - Количество просмотров
- `offers_count` - Количество откликов
- `is_active` - Задача активна
- `completed_at` - Дата завершения
- `cancelled_at` - Дата отмены
- `created_at` - Дата создания
- `updated_at` - Дата обновления

---

### 4. Offers (Отклики)

Хранит отклики исполнителей на задачи.

```sql
CREATE TABLE offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    tasker_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    price DECIMAL(10,2) NOT NULL,
    description TEXT NOT NULL,
    estimated_time VARCHAR(100),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'withdrawn')),
    rejection_reason TEXT,
    accepted_at TIMESTAMP WITH TIME ZONE,
    rejected_at TIMESTAMP WITH TIME ZONE,
    withdrawn_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(task_id, tasker_id)
);

-- Индексы
CREATE INDEX idx_offers_task ON offers(task_id);
CREATE INDEX idx_offers_tasker ON offers(tasker_id);
CREATE INDEX idx_offers_status ON offers(status);
CREATE INDEX idx_offers_created_at ON offers(created_at DESC);
```

**Описание полей:**
- `id` - Уникальный идентификатор отклика
- `task_id` - ID задачи
- `tasker_id` - ID исполнителя
- `price` - Предложенная цена
- `description` - Комментарий исполнителя
- `estimated_time` - Оценка времени выполнения
- `status` - Статус: pending, accepted, rejected, withdrawn
- `rejection_reason` - Причина отклонения (опционально)
- `accepted_at` - Дата принятия
- `rejected_at` - Дата отклонения
- `withdrawn_at` - Дата отзыва (исполнителем)
- `created_at` - Дата создания
- `updated_at` - Дата обновления

**Ограничения:**
- Один исполнитель может оставить только один отклик на задачу (UNIQUE constraint)

---

### 5. Reviews (Отзывы)

Хранит отзывы после выполнения задач.

```sql
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    reviewer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reviewee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    is_visible BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(task_id, reviewer_id, reviewee_id)
);

-- Индексы
CREATE INDEX idx_reviews_task ON reviews(task_id);
CREATE INDEX idx_reviews_reviewer ON reviews(reviewer_id);
CREATE INDEX idx_reviews_reviewee ON reviews(reviewee_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);
```

**Описание полей:**
- `id` - Уникальный идентификатор отзыва
- `task_id` - ID задачи
- `reviewer_id` - ID автора отзыва
- `reviewee_id` - ID получателя отзыва
- `rating` - Оценка (1-5)
- `comment` - Текст отзыва
- `is_visible` - Отзыв видимый (модерация)
- `created_at` - Дата создания
- `updated_at` - Дата обновления

**Ограничения:**
- Один пользователь может оставить только один отзыв другому пользователю в рамках одной задачи

---

### 6. Notifications (Уведомления)

Хранит уведомления для пользователей.

```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Индексы
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX idx_notifications_type ON notifications(type);
```

**Описание полей:**
- `id` - Уникальный идентификатор уведомления
- `user_id` - ID пользователя
- `type` - Тип уведомления (new_offer, offer_accepted, etc.)
- `title` - Заголовок
- `message` - Текст уведомления
- `data` - Дополнительные данные (JSON)
- `is_read` - Прочитано
- `read_at` - Дата прочтения
- `created_at` - Дата создания

**Типы уведомлений:**
- `new_offer` - Новый отклик на задачу
- `offer_accepted` - Отклик принят
- `offer_rejected` - Отклик отклонен
- `task_completed` - Задача завершена
- `new_review` - Новый отзыв
- `task_deadline_soon` - Приближается дедлайн

---

### 7. Password_Reset_Tokens (Токены сброса пароля)

Хранит токены для восстановления пароля.

```sql
CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    used_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Индексы
CREATE INDEX idx_password_reset_user ON password_reset_tokens(user_id);
CREATE INDEX idx_password_reset_token ON password_reset_tokens(token);
CREATE INDEX idx_password_reset_expires ON password_reset_tokens(expires_at);
```

**Описание полей:**
- `id` - Уникальный идентификатор
- `user_id` - ID пользователя
- `token` - Токен (хешированный)
- `expires_at` - Дата истечения (обычно +1 час)
- `used_at` - Дата использования
- `created_at` - Дата создания

---

### 8. User_Sessions (Сессии пользователей) - Опционально

Для управления активными сессиями (если не используете Redis).

```sql
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) UNIQUE NOT NULL,
    ip_address INET,
    user_agent TEXT,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Индексы
CREATE INDEX idx_sessions_user ON user_sessions(user_id);
CREATE INDEX idx_sessions_token ON user_sessions(token_hash);
CREATE INDEX idx_sessions_expires ON user_sessions(expires_at);
```

---

## 🔄 Триггеры и функции

### 1. Автоматическое обновление updated_at

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Применить к таблицам
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_offers_updated_at BEFORE UPDATE ON offers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

---

### 2. Автоматический подсчет рейтинга пользователя

```sql
CREATE OR REPLACE FUNCTION update_user_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE users
    SET 
        rating = (
            SELECT COALESCE(AVG(rating), 0)
            FROM reviews
            WHERE reviewee_id = NEW.reviewee_id AND is_visible = TRUE
        ),
        reviews_count = (
            SELECT COUNT(*)
            FROM reviews
            WHERE reviewee_id = NEW.reviewee_id AND is_visible = TRUE
        )
    WHERE id = NEW.reviewee_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_rating_after_review AFTER INSERT OR UPDATE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_user_rating();
```

---

### 3. Автоматическое обновление счетчика откликов

```sql
CREATE OR REPLACE FUNCTION update_offers_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE tasks
        SET offers_count = offers_count + 1
        WHERE id = NEW.task_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE tasks
        SET offers_count = offers_count - 1
        WHERE id = OLD.task_id;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_task_offers_count AFTER INSERT OR DELETE ON offers
    FOR EACH ROW EXECUTE FUNCTION update_offers_count();
```

---

### 4. Автоматическое отклонение других откликов при принятии

```sql
CREATE OR REPLACE FUNCTION reject_other_offers()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'accepted' AND OLD.status != 'accepted' THEN
        -- Отклонить все остальные отклики на эту задачу
        UPDATE offers
        SET 
            status = 'rejected',
            rejected_at = CURRENT_TIMESTAMP,
            rejection_reason = 'Выбран другой исполнитель'
        WHERE task_id = NEW.task_id 
            AND id != NEW.id 
            AND status = 'pending';
        
        -- Обновить статус задачи
        UPDATE tasks
        SET 
            status = 'in_progress',
            assigned_tasker_id = NEW.tasker_id
        WHERE id = NEW.task_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER auto_reject_offers AFTER UPDATE ON offers
    FOR EACH ROW EXECUTE FUNCTION reject_other_offers();
```

---

## 📈 Представления (Views)

### 1. Популярные задачи

```sql
CREATE VIEW popular_tasks AS
SELECT 
    t.*,
    u.name as author_name,
    u.avatar_url as author_avatar,
    u.rating as author_rating,
    c.name as category_name
FROM tasks t
JOIN users u ON t.author_id = u.id
JOIN categories c ON t.category_id = c.id
WHERE t.status = 'open' AND t.is_active = TRUE
ORDER BY t.offers_count DESC, t.created_at DESC;
```

---

### 2. Статистика пользователя

```sql
CREATE VIEW user_statistics AS
SELECT 
    u.id,
    u.name,
    u.rating,
    u.reviews_count,
    u.completed_tasks,
    COUNT(DISTINCT CASE WHEN t.status = 'open' THEN t.id END) as active_tasks_as_poster,
    COUNT(DISTINCT CASE WHEN o.status = 'accepted' THEN o.id END) as active_tasks_as_tasker,
    COALESCE(SUM(CASE WHEN t.status = 'completed' THEN t.price END), 0) as total_spent,
    COALESCE(SUM(CASE WHEN o.status = 'accepted' THEN o.price END), 0) as total_earned
FROM users u
LEFT JOIN tasks t ON u.id = t.author_id
LEFT JOIN offers o ON u.id = o.tasker_id
GROUP BY u.id;
```

---

## 🔍 Полезные запросы

### Поиск задач с фильтрами

```sql
SELECT t.*, u.name as author_name, c.name as category_name
FROM tasks t
JOIN users u ON t.author_id = u.id
JOIN categories c ON t.category_id = c.id
WHERE 
    t.status = 'open'
    AND t.is_active = TRUE
    AND ($1::VARCHAR IS NULL OR t.category_id = $1)
    AND ($2::VARCHAR IS NULL OR t.location ILIKE '%' || $2 || '%')
    AND ($3::DECIMAL IS NULL OR t.price >= $3)
    AND ($4::DECIMAL IS NULL OR t.price <= $4)
    AND (
        $5::TEXT IS NULL 
        OR to_tsvector('russian', t.title || ' ' || t.description) @@ plainto_tsquery('russian', $5)
    )
ORDER BY t.created_at DESC
LIMIT $6 OFFSET $7;
```

---

### Получить отклики с информацией об исполнителях

```sql
SELECT 
    o.*,
    u.name as tasker_name,
    u.avatar_url as tasker_avatar,
    u.rating as tasker_rating,
    u.reviews_count as tasker_reviews,
    u.completed_tasks as tasker_completed
FROM offers o
JOIN users u ON o.tasker_id = u.id
WHERE o.task_id = $1
ORDER BY o.created_at DESC;
```

---

### Получить отзывы пользователя с рейтингом

```sql
SELECT 
    r.*,
    reviewer.name as reviewer_name,
    reviewer.avatar_url as reviewer_avatar,
    t.title as task_title
FROM reviews r
JOIN users reviewer ON r.reviewer_id = reviewer.id
JOIN tasks t ON r.task_id = t.id
WHERE r.reviewee_id = $1 AND r.is_visible = TRUE
ORDER BY r.created_at DESC
LIMIT $2 OFFSET $3;
```

---

## 🔐 Безопасность

### Row Level Security (RLS) - Опционально

```sql
-- Включить RLS для таблицы tasks
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Политика: пользователи видят только свои задачи и открытые задачи других
CREATE POLICY tasks_select_policy ON tasks
    FOR SELECT
    USING (
        status = 'open' 
        OR author_id = current_setting('app.current_user_id')::UUID
    );

-- Политика: пользователи могут обновлять только свои задачи
CREATE POLICY tasks_update_policy ON tasks
    FOR UPDATE
    USING (author_id = current_setting('app.current_user_id')::UUID);
```

---

## 📊 Миграции

Рекомендуется использовать инструменты миграций:
- **Sequelize** (для Node.js)
- **Prisma** (для Node.js/TypeScript)
- **Alembic** (для Python)
- **TypeORM** (для TypeScript)

### Пример структуры миграций:

```
migrations/
├── 001_create_users_table.sql
├── 002_create_categories_table.sql
├── 003_create_tasks_table.sql
├── 004_create_offers_table.sql
├── 005_create_reviews_table.sql
├── 006_create_notifications_table.sql
├── 007_create_indexes.sql
├── 008_create_triggers.sql
└── 009_seed_categories.sql
```

---

## 🧪 Тестовые данные

### Создание тестовых пользователей

```sql
INSERT INTO users (name, email, password_hash, role, location, rating, reviews_count, completed_tasks) VALUES
('Дмитрий Иванов', 'dmitry@example.com', '$2b$10$...', 'both', 'Москва', 4.8, 47, 52),
('Анна Смирнова', 'anna@example.com', '$2b$10$...', 'poster', 'Москва', 4.5, 15, 8),
('Сергей Петров', 'sergey@example.com', '$2b$10$...', 'tasker', 'Санкт-Петербург', 4.9, 89, 95);
```

---

## 📝 Примечания

### Рекомендации по производительности:
1. Используйте connection pooling
2. Настройте индексы для часто используемых запросов
3. Используйте EXPLAIN ANALYZE для оптимизации запросов
4. Кешируйте статические данные (категории)
5. Используйте Redis для кеширования часто запрашиваемых данных

### Бэкапы:
- Ежедневные автоматические бэкапы
- Хранение бэкапов минимум 30 дней
- Тестирование восстановления из бэкапов

### Мониторинг:
- Отслеживание размера таблиц
- Мониторинг производительности запросов
- Логирование медленных запросов (> 1 секунды)

---

**Версия схемы:** 1.0  
**Дата создания:** 7 ноября 2025  
**Статус:** В разработке

