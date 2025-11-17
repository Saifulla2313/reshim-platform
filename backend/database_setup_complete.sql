-- Migration: 001_create_users_table
-- Description: Создание таблицы пользователей
-- Created: 2024

-- ==================================================
-- СОЗДАНИЕ ТАБЛИЦЫ USERS
-- ==================================================

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    bio TEXT,
    location VARCHAR(255),
    avatar_url TEXT,
    role VARCHAR(20) CHECK (role IN ('poster', 'tasker', 'both')),
    rating DECIMAL(3, 2) DEFAULT 0.00 CHECK (rating >= 0 AND rating <= 5),
    reviews_count INTEGER DEFAULT 0 CHECK (reviews_count >= 0),
    completed_tasks INTEGER DEFAULT 0 CHECK (completed_tasks >= 0),
    email_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==================================================
-- ИНДЕКСЫ
-- ==================================================

-- Индекс для быстрого поиска по email
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Индекс для фильтрации по роли
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Индекс для сортировки по рейтингу
CREATE INDEX IF NOT EXISTS idx_users_rating ON users(rating DESC);

-- Индекс для поиска по локации
CREATE INDEX IF NOT EXISTS idx_users_location ON users(location) WHERE location IS NOT NULL;

-- ==================================================
-- ТРИГГЕРЫ
-- ==================================================

-- Функция для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Триггер для обновления updated_at при изменении записи
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ==================================================
-- КОММЕНТАРИИ
-- ==================================================

COMMENT ON TABLE users IS 'Таблица пользователей платформы';
COMMENT ON COLUMN users.id IS 'Уникальный идентификатор пользователя';
COMMENT ON COLUMN users.name IS 'Полное имя пользователя';
COMMENT ON COLUMN users.email IS 'Email адрес (уникальный)';
COMMENT ON COLUMN users.password_hash IS 'Хеш пароля (bcrypt)';
COMMENT ON COLUMN users.phone IS 'Номер телефона';
COMMENT ON COLUMN users.bio IS 'Биография/описание пользователя';
COMMENT ON COLUMN users.location IS 'Местоположение пользователя';
COMMENT ON COLUMN users.avatar_url IS 'URL аватара пользователя';
COMMENT ON COLUMN users.role IS 'Роль пользователя: poster (заказчик), tasker (исполнитель), both (оба)';
COMMENT ON COLUMN users.rating IS 'Средний рейтинг пользователя (0-5)';
COMMENT ON COLUMN users.reviews_count IS 'Количество отзывов о пользователе';
COMMENT ON COLUMN users.completed_tasks IS 'Количество выполненных задач';
COMMENT ON COLUMN users.email_verified IS 'Email подтвержден';
COMMENT ON COLUMN users.is_active IS 'Активен ли аккаунт';
COMMENT ON COLUMN users.last_login_at IS 'Последний вход в систему';
COMMENT ON COLUMN users.created_at IS 'Дата и время создания записи';
COMMENT ON COLUMN users.updated_at IS 'Дата и время последнего обновления';

-- Migration: 002_create_categories_table
-- Description: Создание таблицы категорий задач
-- Created: 2024

-- ==================================================
-- СОЗДАНИЕ ТАБЛИЦЫ CATEGORIES
-- ==================================================

CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) UNIQUE NOT NULL,
    icon VARCHAR(255),
    tasks_count INTEGER DEFAULT 0 CHECK (tasks_count >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==================================================
-- ИНДЕКСЫ
-- ==================================================

-- Индекс для быстрого поиска по имени категории
CREATE INDEX IF NOT EXISTS idx_categories_name ON categories(name);

-- Индекс для сортировки по популярности (количество задач)
CREATE INDEX IF NOT EXISTS idx_categories_tasks_count ON categories(tasks_count DESC);

-- ==================================================
-- КОММЕНТАРИИ
-- ==================================================

COMMENT ON TABLE categories IS 'Таблица категорий задач';
COMMENT ON COLUMN categories.id IS 'Уникальный идентификатор категории';
COMMENT ON COLUMN categories.name IS 'Название категории (уникальное)';
COMMENT ON COLUMN categories.icon IS 'Иконка категории (название или URL)';
COMMENT ON COLUMN categories.tasks_count IS 'Количество задач в категории';
COMMENT ON COLUMN categories.created_at IS 'Дата и время создания категории';

-- Migration: 003_create_tasks_table
-- Description: Создание таблицы задач
-- Created: 2024

-- ==================================================
-- СОЗДАНИЕ ТАБЛИЦЫ TASKS
-- ==================================================

CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    poster_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    budget_min DECIMAL(10, 2) NOT NULL CHECK (budget_min >= 0),
    budget_max DECIMAL(10, 2) NOT NULL CHECK (budget_max >= budget_min),
    deadline TIMESTAMP WITH TIME ZONE,
    location VARCHAR(255),
    status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'completed', 'cancelled')),
    offers_count INTEGER DEFAULT 0 CHECK (offers_count >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==================================================
-- ИНДЕКСЫ
-- ==================================================

-- Индекс для фильтрации по категории
CREATE INDEX IF NOT EXISTS idx_tasks_category_id ON tasks(category_id);

-- Индекс для получения задач пользователя
CREATE INDEX IF NOT EXISTS idx_tasks_poster_id ON tasks(poster_id);

-- Индекс для фильтрации по статусу
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);

-- Индекс для сортировки по дате создания
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at DESC);

-- Индекс для фильтрации по бюджету
CREATE INDEX IF NOT EXISTS idx_tasks_budget ON tasks(budget_min, budget_max);

-- Индекс для поиска по локации
CREATE INDEX IF NOT EXISTS idx_tasks_location ON tasks(location) WHERE location IS NOT NULL;

-- Составной индекс для популярных запросов (категория + статус)
CREATE INDEX IF NOT EXISTS idx_tasks_category_status ON tasks(category_id, status);

-- Индекс для полнотекстового поиска
CREATE INDEX IF NOT EXISTS idx_tasks_title_search ON tasks USING gin(to_tsvector('russian', title));
CREATE INDEX IF NOT EXISTS idx_tasks_description_search ON tasks USING gin(to_tsvector('russian', description));

-- ==================================================
-- ТРИГГЕРЫ
-- ==================================================

-- Триггер для обновления updated_at
CREATE TRIGGER update_tasks_updated_at
    BEFORE UPDATE ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Функция для обновления счетчика задач в категории
CREATE OR REPLACE FUNCTION update_category_tasks_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE categories SET tasks_count = tasks_count + 1 WHERE id = NEW.category_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE categories SET tasks_count = tasks_count - 1 WHERE id = OLD.category_id;
    ELSIF TG_OP = 'UPDATE' AND OLD.category_id != NEW.category_id THEN
        UPDATE categories SET tasks_count = tasks_count - 1 WHERE id = OLD.category_id;
        UPDATE categories SET tasks_count = tasks_count + 1 WHERE id = NEW.category_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Триггер для автоматического обновления счетчика задач в категории
CREATE TRIGGER update_category_tasks_count_trigger
    AFTER INSERT OR UPDATE OR DELETE ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_category_tasks_count();

-- Функция для валидации дедлайна (не может быть в прошлом)
CREATE OR REPLACE FUNCTION validate_task_deadline()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.deadline IS NOT NULL AND NEW.deadline < CURRENT_TIMESTAMP THEN
        RAISE EXCEPTION 'Deadline cannot be in the past';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Триггер для валидации дедлайна
CREATE TRIGGER validate_task_deadline_trigger
    BEFORE INSERT OR UPDATE ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION validate_task_deadline();

-- ==================================================
-- КОММЕНТАРИИ
-- ==================================================

COMMENT ON TABLE tasks IS 'Таблица задач';
COMMENT ON COLUMN tasks.id IS 'Уникальный идентификатор задачи';
COMMENT ON COLUMN tasks.title IS 'Заголовок задачи';
COMMENT ON COLUMN tasks.description IS 'Подробное описание задачи';
COMMENT ON COLUMN tasks.category_id IS 'ID категории задачи';
COMMENT ON COLUMN tasks.poster_id IS 'ID пользователя, создавшего задачу';
COMMENT ON COLUMN tasks.budget_min IS 'Минимальный бюджет';
COMMENT ON COLUMN tasks.budget_max IS 'Максимальный бюджет';
COMMENT ON COLUMN tasks.deadline IS 'Крайний срок выполнения';
COMMENT ON COLUMN tasks.location IS 'Местоположение выполнения задачи';
COMMENT ON COLUMN tasks.status IS 'Статус задачи: open, in_progress, completed, cancelled';
COMMENT ON COLUMN tasks.offers_count IS 'Количество откликов на задачу';
COMMENT ON COLUMN tasks.created_at IS 'Дата и время создания';
COMMENT ON COLUMN tasks.updated_at IS 'Дата и время последнего обновления';

-- Migration: 004_create_offers_table
-- Description: Создание таблицы откликов на задачи
-- Created: 2024

-- ==================================================
-- СОЗДАНИЕ ТАБЛИЦЫ OFFERS
-- ==================================================

CREATE TABLE IF NOT EXISTS offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    tasker_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    message TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Ограничение: один пользователь может сделать только один отклик на задачу
    CONSTRAINT unique_tasker_per_task UNIQUE (task_id, tasker_id)
);

-- ==================================================
-- ИНДЕКСЫ
-- ==================================================

-- Индекс для получения откликов по задаче
CREATE INDEX IF NOT EXISTS idx_offers_task_id ON offers(task_id);

-- Индекс для получения откликов пользователя
CREATE INDEX IF NOT EXISTS idx_offers_tasker_id ON offers(tasker_id);

-- Индекс для фильтрации по статусу
CREATE INDEX IF NOT EXISTS idx_offers_status ON offers(status);

-- Индекс для сортировки по дате
CREATE INDEX IF NOT EXISTS idx_offers_created_at ON offers(created_at DESC);

-- Составной индекс для популярных запросов
CREATE INDEX IF NOT EXISTS idx_offers_task_status ON offers(task_id, status);
CREATE INDEX IF NOT EXISTS idx_offers_tasker_status ON offers(tasker_id, status);

-- ==================================================
-- ТРИГГЕРЫ
-- ==================================================

-- Триггер для обновления updated_at
CREATE TRIGGER update_offers_updated_at
    BEFORE UPDATE ON offers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Функция для обновления счетчика откликов в задаче
CREATE OR REPLACE FUNCTION update_task_offers_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE tasks SET offers_count = offers_count + 1 WHERE id = NEW.task_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE tasks SET offers_count = offers_count - 1 WHERE id = OLD.task_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Триггер для автоматического обновления счетчика откликов
CREATE TRIGGER update_task_offers_count_trigger
    AFTER INSERT OR DELETE ON offers
    FOR EACH ROW
    EXECUTE FUNCTION update_task_offers_count();

-- Функция для валидации отклика
CREATE OR REPLACE FUNCTION validate_offer()
RETURNS TRIGGER AS $$
DECLARE
    task_status VARCHAR(20);
    task_poster_id UUID;
BEGIN
    -- Получаем статус задачи и ID автора
    SELECT status, poster_id INTO task_status, task_poster_id
    FROM tasks WHERE id = NEW.task_id;
    
    -- Проверяем, что задача открыта
    IF task_status != 'open' THEN
        RAISE EXCEPTION 'Cannot create offer for task with status: %', task_status;
    END IF;
    
    -- Проверяем, что пользователь не откликается на свою задачу
    IF NEW.tasker_id = task_poster_id THEN
        RAISE EXCEPTION 'Cannot create offer on your own task';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Триггер для валидации отклика
CREATE TRIGGER validate_offer_trigger
    BEFORE INSERT ON offers
    FOR EACH ROW
    EXECUTE FUNCTION validate_offer();

-- Функция для обновления статуса задачи при принятии отклика
CREATE OR REPLACE FUNCTION handle_offer_acceptance()
RETURNS TRIGGER AS $$
BEGIN
    -- Если отклик принят, обновляем статус задачи
    IF NEW.status = 'accepted' AND OLD.status != 'accepted' THEN
        UPDATE tasks SET status = 'in_progress' WHERE id = NEW.task_id;
        
        -- Отклоняем все остальные отклики на эту задачу
        UPDATE offers 
        SET status = 'rejected' 
        WHERE task_id = NEW.task_id 
          AND id != NEW.id 
          AND status = 'pending';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Триггер для обработки принятия отклика
CREATE TRIGGER handle_offer_acceptance_trigger
    AFTER UPDATE ON offers
    FOR EACH ROW
    WHEN (NEW.status = 'accepted' AND OLD.status != 'accepted')
    EXECUTE FUNCTION handle_offer_acceptance();

-- ==================================================
-- КОММЕНТАРИИ
-- ==================================================

COMMENT ON TABLE offers IS 'Таблица откликов на задачи';
COMMENT ON COLUMN offers.id IS 'Уникальный идентификатор отклика';
COMMENT ON COLUMN offers.task_id IS 'ID задачи';
COMMENT ON COLUMN offers.tasker_id IS 'ID исполнителя';
COMMENT ON COLUMN offers.price IS 'Предложенная цена';
COMMENT ON COLUMN offers.message IS 'Сообщение от исполнителя';
COMMENT ON COLUMN offers.status IS 'Статус отклика: pending, accepted, rejected, cancelled';
COMMENT ON COLUMN offers.created_at IS 'Дата и время создания';
COMMENT ON COLUMN offers.updated_at IS 'Дата и время последнего обновления';

-- Migration: 005_create_reviews_table
-- Description: Создание таблицы отзывов
-- Created: 2024

-- ==================================================
-- СОЗДАНИЕ ТАБЛИЦЫ REVIEWS
-- ==================================================

CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    reviewer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reviewee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Ограничение: один пользователь может оставить только один отзыв на задачу
    CONSTRAINT unique_review_per_task UNIQUE (task_id, reviewer_id)
);

-- ==================================================
-- ИНДЕКСЫ
-- ==================================================

-- Индекс для получения отзывов по задаче
CREATE INDEX IF NOT EXISTS idx_reviews_task_id ON reviews(task_id);

-- Индекс для получения отзывов о пользователе
CREATE INDEX IF NOT EXISTS idx_reviews_reviewee_id ON reviews(reviewee_id);

-- Индекс для получения отзывов от пользователя
CREATE INDEX IF NOT EXISTS idx_reviews_reviewer_id ON reviews(reviewer_id);

-- Индекс для сортировки по дате
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at DESC);

-- Индекс для фильтрации по рейтингу
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);

-- ==================================================
-- ТРИГГЕРЫ
-- ==================================================

-- Функция для обновления рейтинга пользователя
CREATE OR REPLACE FUNCTION update_user_rating()
RETURNS TRIGGER AS $$
DECLARE
    avg_rating DECIMAL(3, 2);
BEGIN
    -- Вычисляем средний рейтинг для пользователя
    SELECT COALESCE(AVG(rating), 0)::DECIMAL(3, 2) 
    INTO avg_rating
    FROM reviews 
    WHERE reviewee_id = COALESCE(NEW.reviewee_id, OLD.reviewee_id);
    
    -- Обновляем рейтинг пользователя
    UPDATE users 
    SET rating = avg_rating 
    WHERE id = COALESCE(NEW.reviewee_id, OLD.reviewee_id);
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Триггер для автоматического обновления рейтинга при добавлении отзыва
CREATE TRIGGER update_user_rating_on_insert
    AFTER INSERT ON reviews
    FOR EACH ROW
    EXECUTE FUNCTION update_user_rating();

-- Триггер для автоматического обновления рейтинга при изменении отзыва
CREATE TRIGGER update_user_rating_on_update
    AFTER UPDATE ON reviews
    FOR EACH ROW
    WHEN (OLD.rating IS DISTINCT FROM NEW.rating)
    EXECUTE FUNCTION update_user_rating();

-- Триггер для автоматического обновления рейтинга при удалении отзыва
CREATE TRIGGER update_user_rating_on_delete
    AFTER DELETE ON reviews
    FOR EACH ROW
    EXECUTE FUNCTION update_user_rating();

-- Функция для валидации отзыва
CREATE OR REPLACE FUNCTION validate_review()
RETURNS TRIGGER AS $$
DECLARE
    task_status VARCHAR(20);
    task_poster_id UUID;
    accepted_tasker_id UUID;
BEGIN
    -- Получаем информацию о задаче
    SELECT t.status, t.poster_id INTO task_status, task_poster_id
    FROM tasks t WHERE t.id = NEW.task_id;
    
    -- Проверяем, что задача завершена
    IF task_status != 'completed' THEN
        RAISE EXCEPTION 'Cannot create review for task with status: %', task_status;
    END IF;
    
    -- Получаем ID принятого исполнителя
    SELECT tasker_id INTO accepted_tasker_id
    FROM offers 
    WHERE task_id = NEW.task_id AND status = 'accepted'
    LIMIT 1;
    
    -- Проверяем, что рецензент является участником задачи
    IF NEW.reviewer_id != task_poster_id AND NEW.reviewer_id != accepted_tasker_id THEN
        RAISE EXCEPTION 'Only task participants can leave reviews';
    END IF;
    
    -- Проверяем, что рецензент не оставляет отзыв самому себе
    IF NEW.reviewer_id = NEW.reviewee_id THEN
        RAISE EXCEPTION 'Cannot leave review for yourself';
    END IF;
    
    -- Проверяем, что reviewee является участником задачи
    IF NEW.reviewee_id != task_poster_id AND NEW.reviewee_id != accepted_tasker_id THEN
        RAISE EXCEPTION 'Can only review task participants';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Триггер для валидации отзыва
CREATE TRIGGER validate_review_trigger
    BEFORE INSERT ON reviews
    FOR EACH ROW
    EXECUTE FUNCTION validate_review();

-- ==================================================
-- КОММЕНТАРИИ
-- ==================================================

COMMENT ON TABLE reviews IS 'Таблица отзывов';
COMMENT ON COLUMN reviews.id IS 'Уникальный идентификатор отзыва';
COMMENT ON COLUMN reviews.task_id IS 'ID задачи';
COMMENT ON COLUMN reviews.reviewer_id IS 'ID пользователя, оставившего отзыв';
COMMENT ON COLUMN reviews.reviewee_id IS 'ID пользователя, получившего отзыв';
COMMENT ON COLUMN reviews.rating IS 'Оценка (1-5)';
COMMENT ON COLUMN reviews.comment IS 'Текст отзыва';
COMMENT ON COLUMN reviews.created_at IS 'Дата и время создания';

-- Migration: 006_create_notifications_table
-- Description: Создание таблицы уведомлений
-- Created: 2024

-- ==================================================
-- СОЗДАНИЕ ТАБЛИЦЫ NOTIFICATIONS
-- ==================================================

CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL CHECK (type IN ('new_offer', 'offer_accepted', 'offer_rejected', 'task_completed', 'new_review', 'task_reminder')),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    related_id UUID,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==================================================
-- ИНДЕКСЫ
-- ==================================================

-- Индекс для получения уведомлений пользователя
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);

-- Индекс для фильтрации непрочитанных уведомлений
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(user_id, is_read) WHERE is_read = FALSE;

-- Индекс для сортировки по дате
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);

-- Индекс для фильтрации по типу
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);

-- ==================================================
-- КОММЕНТАРИИ
-- ==================================================

COMMENT ON TABLE notifications IS 'Таблица уведомлений пользователей';
COMMENT ON COLUMN notifications.id IS 'Уникальный идентификатор уведомления';
COMMENT ON COLUMN notifications.user_id IS 'ID пользователя-получателя';
COMMENT ON COLUMN notifications.type IS 'Тип уведомления';
COMMENT ON COLUMN notifications.title IS 'Заголовок уведомления';
COMMENT ON COLUMN notifications.message IS 'Текст уведомления';
COMMENT ON COLUMN notifications.related_id IS 'ID связанной сущности (задача, отклик и т.д.)';
COMMENT ON COLUMN notifications.is_read IS 'Статус прочтения';
COMMENT ON COLUMN notifications.created_at IS 'Дата и время создания';

-- Migration: 007_create_refresh_tokens_table
-- Description: Создание таблицы для хранения refresh токенов
-- Created: 2024

-- ==================================================
-- СОЗДАНИЕ ТАБЛИЦЫ REFRESH_TOKENS
-- ==================================================

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==================================================
-- ИНДЕКСЫ
-- ==================================================

-- Индекс для быстрого поиска по токену
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON refresh_tokens(token);

-- Индекс для получения токенов пользователя
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);

-- Индекс для удаления истекших токенов
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);

-- ==================================================
-- ФУНКЦИИ ДЛЯ ОЧИСТКИ
-- ==================================================

-- Функция для автоматического удаления истекших токенов
CREATE OR REPLACE FUNCTION delete_expired_refresh_tokens()
RETURNS void AS $$
BEGIN
    DELETE FROM refresh_tokens WHERE expires_at < CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;

-- ==================================================
-- КОММЕНТАРИИ
-- ==================================================

COMMENT ON TABLE refresh_tokens IS 'Таблица refresh токенов для аутентификации';
COMMENT ON COLUMN refresh_tokens.id IS 'Уникальный идентификатор записи';
COMMENT ON COLUMN refresh_tokens.user_id IS 'ID пользователя';
COMMENT ON COLUMN refresh_tokens.token IS 'Refresh токен (уникальный)';
COMMENT ON COLUMN refresh_tokens.expires_at IS 'Дата и время истечения токена';
COMMENT ON COLUMN refresh_tokens.created_at IS 'Дата и время создания';

-- Migration: 008_create_password_reset_tokens_table
-- Description: Создание таблицы для токенов сброса пароля
-- Created: 2024

-- ==================================================
-- СОЗДАНИЕ ТАБЛИЦЫ PASSWORD_RESET_TOKENS
-- ==================================================

CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==================================================
-- ИНДЕКСЫ
-- ==================================================

-- Индекс для быстрого поиска по токену
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_token ON password_reset_tokens(token);

-- Индекс для получения токенов пользователя
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);

-- Индекс для удаления истекших токенов
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_expires_at ON password_reset_tokens(expires_at);

-- ==================================================
-- ФУНКЦИИ ДЛЯ ОЧИСТКИ
-- ==================================================

-- Функция для автоматического удаления истекших токенов
CREATE OR REPLACE FUNCTION delete_expired_password_reset_tokens()
RETURNS void AS $$
BEGIN
    DELETE FROM password_reset_tokens WHERE expires_at < CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;

-- ==================================================
-- КОММЕНТАРИИ
-- ==================================================

COMMENT ON TABLE password_reset_tokens IS 'Таблица токенов для сброса пароля';
COMMENT ON COLUMN password_reset_tokens.id IS 'Уникальный идентификатор записи';
COMMENT ON COLUMN password_reset_tokens.user_id IS 'ID пользователя';
COMMENT ON COLUMN password_reset_tokens.token IS 'Токен сброса пароля (уникальный)';
COMMENT ON COLUMN password_reset_tokens.expires_at IS 'Дата и время истечения токена';
COMMENT ON COLUMN password_reset_tokens.created_at IS 'Дата и время создания';

-- Migration: 009_alter_tasks_add_status_fields
-- Description: Добавление полей для отслеживания статусов задач
-- Created: 2025-11-09

-- Добавить поле для назначенного исполнителя
ALTER TABLE tasks 
ADD COLUMN IF NOT EXISTS assigned_tasker_id UUID REFERENCES users(id) ON DELETE SET NULL;

-- Добавить поле даты завершения
ALTER TABLE tasks 
ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

-- Добавить поле даты отмены
ALTER TABLE tasks 
ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ;

-- Создать индекс для быстрого поиска задач исполнителя
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_tasker_id 
ON tasks(assigned_tasker_id) 
WHERE assigned_tasker_id IS NOT NULL;

-- Комментарии
COMMENT ON COLUMN tasks.assigned_tasker_id IS 'ID назначенного исполнителя (null если задача еще не принята)';
COMMENT ON COLUMN tasks.completed_at IS 'Дата и время завершения задачи';
COMMENT ON COLUMN tasks.cancelled_at IS 'Дата и время отмены задачи';
-- Seed: 001_seed_categories
-- Description: Заполнение таблицы категорий начальными данными
-- Created: 2024

INSERT INTO categories (name, icon) VALUES
    ('Ремонт и строительство', 'hammer'),
    ('Уборка и клининг', 'broom'),
    ('Грузоперевозки', 'truck'),
    ('Компьютерная помощь', 'laptop'),
    ('Репетиторство', 'book'),
    ('Красота и здоровье', 'heart'),
    ('Фото и видео', 'camera'),
    ('Дизайн', 'palette'),
    ('Программирование', 'code'),
    ('Юридические услуги', 'scale'),
    ('Бухгалтерия', 'calculator'),
    ('Маркетинг', 'megaphone'),
    ('Переводы', 'language'),
    ('Кулинария', 'chef-hat'),
    ('Садоводство', 'plant'),
    ('Автомобильные услуги', 'car'),
    ('Няни и сиделки', 'baby'),
    ('Домашние животные', 'paw'),
    ('Мероприятия', 'calendar'),
    ('Прочее', 'more')
ON CONFLICT (name) DO NOTHING;

