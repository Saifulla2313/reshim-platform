# Миграция: Добавление типов бюджета

## Описание

Эта миграция добавляет поддержку трех типов бюджета для задач:
- **negotiable** (договорной) - бюджет обсуждается с исполнителем
- **fixed** (фиксированный) - задан диапазон бюджета (min-max)
- **hourly** (почасовой) - оплата по часовой ставке

## Изменения в базе данных

Миграция `010_add_budget_types.sql` добавляет:

1. **Новые столбцы:**
   - `budget_type` - тип бюджета (negotiable/fixed/hourly)
   - `hourly_rate` - почасовая ставка для hourly типа

2. **Изменения существующих столбцов:**
   - `budget_min` и `budget_max` теперь опциональные (nullable)

3. **Новые индексы:**
   - Индекс на `budget_type` для фильтрации
   - Индекс на `hourly_rate` для почасовых задач

## Применение миграции на Production сервере

### Шаг 1: Подготовка

```powershell
# Подключитесь к серверу
ssh user@185.244.22.130

# Перейдите в директорию проекта
cd C:\inetpub\reshim\backend

# Создайте резервную копию базы данных (ВАЖНО!)
pg_dump -U postgres -d reshim_db > backup_before_budget_types_$(date +%Y%m%d_%H%M%S).sql
```

### Шаг 2: Применение миграции

```powershell
# Выполните SQL миграцию
psql -U postgres -d reshim_db -f src\database\migrations\010_add_budget_types.sql
```

**Ожидаемый вывод:**
```
ALTER TABLE
ALTER TABLE
ALTER TABLE
ALTER TABLE
ALTER TABLE
CREATE INDEX
CREATE INDEX
COMMENT
COMMENT
COMMENT
COMMENT
```

### Шаг 3: Проверка

```powershell
# Проверьте структуру таблицы tasks
psql -U postgres -d reshim_db -c "\d tasks"
```

**Должны быть видны новые столбцы:**
- `budget_type` (character varying(20), default 'fixed')
- `hourly_rate` (numeric(10,2))

### Шаг 4: Обновление кода

```powershell
# Подтяните последние изменения из Git
git pull origin main

# Установите зависимости (если обновлялись)
npm install

# Скомпилируйте TypeScript
npm run build

# Перезапустите сервер
pm2 restart reshim-backend

# Проверьте логи
pm2 logs reshim-backend --lines 50
```

### Шаг 5: Тестирование

```powershell
# Проверьте health check
curl http://185.244.22.130:8000/health

# Получите список категорий
curl http://185.244.22.130:8000/api/v1/categories

# Создайте тестовую задачу с договорным бюджетом
curl -X POST http://185.244.22.130:8000/api/v1/auth/register `
  -H "Content-Type: application/json" `
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "Test123!",
    "confirmPassword": "Test123!"
  }'

# Сохраните accessToken из ответа и создайте задачу:
curl -X POST http://185.244.22.130:8000/api/v1/tasks `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" `
  -d '{
    "title": "Тестовая задача с договорным бюджетом",
    "description": "Это тестовая задача для проверки новой функциональности типов бюджета. Описание должно содержать минимум 50 символов.",
    "category_id": "ID_КАТЕГОРИИ_ИЗ_СПИСКА",
    "budget_type": "negotiable"
  }'
```

## Примеры использования API

### 1. Договорной бюджет (negotiable)

```json
{
  "title": "Разработать мобильное приложение",
  "description": "Нужно создать мобильное приложение для iOS и Android...",
  "category_id": "uuid-категории",
  "budget_type": "negotiable"
}
```

### 2. Фиксированный бюджет (fixed)

```json
{
  "title": "Создать лендинг для продукта",
  "description": "Одностраничный сайт с формой заявки...",
  "category_id": "uuid-категории",
  "budget_type": "fixed",
  "budget_min": 15000,
  "budget_max": 30000
}
```

### 3. Почасовая оплата (hourly)

```json
{
  "title": "Консультация по настройке сервера",
  "description": "Требуется помощь DevOps инженера...",
  "category_id": "uuid-категории",
  "budget_type": "hourly",
  "hourly_rate": 2500
}
```

## Откат миграции (если нужно)

**ВНИМАНИЕ:** Откат приведет к потере данных о типах бюджета!

```sql
-- Откат миграции
ALTER TABLE tasks DROP COLUMN IF EXISTS budget_type;
ALTER TABLE tasks DROP COLUMN IF EXISTS hourly_rate;
ALTER TABLE tasks ALTER COLUMN budget_min SET NOT NULL;
ALTER TABLE tasks ALTER COLUMN budget_max SET NOT NULL;
```

## Проверка работы

После применения миграции проверьте:

1. ✅ Создание задач с разными типами бюджета
2. ✅ Обновление существующих задач
3. ✅ Получение списка задач (фильтрация работает)
4. ✅ Swagger документация обновлена

## Поддержка

При возникновении проблем:
1. Проверьте логи: `pm2 logs reshim-backend`
2. Проверьте структуру БД: `psql -U postgres -d reshim_db -c "\d tasks"`
3. Восстановите из backup если нужно: `psql -U postgres -d reshim_db < backup_file.sql`
