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

