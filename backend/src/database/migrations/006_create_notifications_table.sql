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

