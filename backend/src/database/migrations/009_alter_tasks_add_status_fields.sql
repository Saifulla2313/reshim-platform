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
