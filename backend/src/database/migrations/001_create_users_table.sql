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

