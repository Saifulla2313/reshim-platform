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

