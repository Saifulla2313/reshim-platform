-- Migration: 010_add_budget_types
-- Description: Добавление поддержки трех типов бюджета (договорной, фиксированный, почасовой)
-- Created: 2025-11-21

-- ==================================================
-- ИЗМЕНЕНИЕ ТАБЛИЦЫ TASKS
-- ==================================================

-- Добавляем столбец для типа бюджета
ALTER TABLE tasks 
ADD COLUMN budget_type VARCHAR(20) NOT NULL DEFAULT 'fixed' 
CHECK (budget_type IN ('negotiable', 'fixed', 'hourly'));

-- Добавляем столбец для почасовой ставки
ALTER TABLE tasks 
ADD COLUMN hourly_rate DECIMAL(10, 2) CHECK (hourly_rate >= 0);

-- Делаем budget_min и budget_max опциональными (nullable)
ALTER TABLE tasks 
ALTER COLUMN budget_min DROP NOT NULL,
ALTER COLUMN budget_max DROP NOT NULL;

-- Удаляем старое ограничение проверки budget_max >= budget_min
ALTER TABLE tasks 
DROP CONSTRAINT IF EXISTS tasks_budget_max_check;

-- Добавляем новое условное ограничение
ALTER TABLE tasks 
ADD CONSTRAINT tasks_budget_validation 
CHECK (
    (budget_type = 'negotiable') OR
    (budget_type = 'fixed' AND budget_min IS NOT NULL AND budget_max IS NOT NULL AND budget_max >= budget_min) OR
    (budget_type = 'hourly' AND hourly_rate IS NOT NULL)
);

-- ==================================================
-- ИНДЕКСЫ
-- ==================================================

-- Индекс для фильтрации по типу бюджета
CREATE INDEX IF NOT EXISTS idx_tasks_budget_type ON tasks(budget_type);

-- Индекс для фильтрации по почасовой ставке
CREATE INDEX IF NOT EXISTS idx_tasks_hourly_rate ON tasks(hourly_rate) WHERE hourly_rate IS NOT NULL;

-- ==================================================
-- КОММЕНТАРИИ
-- ==================================================

COMMENT ON COLUMN tasks.budget_type IS 'Тип бюджета: negotiable (договорной), fixed (фиксированный), hourly (почасовой)';
COMMENT ON COLUMN tasks.hourly_rate IS 'Почасовая ставка для задач с почасовой оплатой';
COMMENT ON COLUMN tasks.budget_min IS 'Минимальный бюджет (для fixed) или минимальное количество часов (опционально для hourly)';
COMMENT ON COLUMN tasks.budget_max IS 'Максимальный бюджет (для fixed) или максимальное количество часов (опционально для hourly)';
