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

