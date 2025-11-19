-- Migration: 007_create_refresh_tokens_table
-- Description: Создание таблицы для хранения refresh токенов
-- Created: 2024

-- ==================================================
-- СОЗДАНИЕ ТАБЛИЦЫ REFRESH_TOKENS
-- ==================================================

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==================================================
-- ИНДЕКСЫ
-- ==================================================

-- Индекс для быстрого поиска по токену
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token_hash ON refresh_tokens(token_hash);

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
COMMENT ON COLUMN refresh_tokens.token_hash IS 'Хеш refresh токена (SHA-256)';
COMMENT ON COLUMN refresh_tokens.expires_at IS 'Дата и время истечения токена';
COMMENT ON COLUMN refresh_tokens.ip_address IS 'IP адрес при создании токена';
COMMENT ON COLUMN refresh_tokens.user_agent IS 'User-Agent браузера';
COMMENT ON COLUMN refresh_tokens.created_at IS 'Дата и время создания';

