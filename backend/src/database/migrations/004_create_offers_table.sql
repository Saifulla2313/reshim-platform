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

