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

