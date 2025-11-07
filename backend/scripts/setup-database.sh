#!/bin/bash

# Скрипт для автоматической настройки базы данных PostgreSQL
# Использование: ./scripts/setup-database.sh

set -e

echo "🚀 Начинаем настройку базы данных PostgreSQL..."

# Загрузка переменных окружения из .env файла
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
    echo "✅ Переменные окружения загружены из .env"
else
    echo "❌ Файл .env не найден!"
    echo "Скопируйте .env.example в .env и настройте параметры подключения"
    exit 1
fi

# Проверка наличия PostgreSQL
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL не установлен!"
    echo "Пожалуйста, установите PostgreSQL:"
    echo "  macOS: brew install postgresql@16"
    echo "  Linux: sudo apt install postgresql postgresql-contrib"
    exit 1
fi

echo "✅ PostgreSQL установлен"

# Проверка подключения к PostgreSQL
if ! psql -U postgres -c '\q' 2>/dev/null; then
    echo "⚠️  Не удалось подключиться к PostgreSQL с пользователем 'postgres'"
    echo "Попробуйте запустить PostgreSQL:"
    echo "  macOS: brew services start postgresql@16"
    echo "  Linux: sudo systemctl start postgresql"
    exit 1
fi

echo "✅ Подключение к PostgreSQL успешно"

# Проверка существования пользователя
USER_EXISTS=$(psql -U postgres -tAc "SELECT 1 FROM pg_roles WHERE rolname='$DB_USER'" 2>/dev/null || echo "0")

if [ "$USER_EXISTS" = "1" ]; then
    echo "✅ Пользователь $DB_USER уже существует"
else
    echo "📝 Создаем пользователя $DB_USER..."
    psql -U postgres -c "CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';"
    psql -U postgres -c "ALTER USER $DB_USER CREATEDB;"
    echo "✅ Пользователь $DB_USER создан"
fi

# Проверка существования базы данных
DB_EXISTS=$(psql -U postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$DB_NAME'" 2>/dev/null || echo "0")

if [ "$DB_EXISTS" = "1" ]; then
    echo "✅ База данных $DB_NAME уже существует"
else
    echo "📝 Создаем базу данных $DB_NAME..."
    psql -U postgres -c "CREATE DATABASE $DB_NAME OWNER $DB_USER;"
    echo "✅ База данных $DB_NAME создана"
fi

# Предоставление прав
echo "📝 Настраиваем права доступа..."
psql -U postgres -d $DB_NAME -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;"
psql -U postgres -d $DB_NAME -c "GRANT ALL ON SCHEMA public TO $DB_USER;"
psql -U postgres -d $DB_NAME -c "ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO $DB_USER;"
psql -U postgres -d $DB_NAME -c "ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO $DB_USER;"
echo "✅ Права доступа настроены"

# Проверка подключения с новым пользователем
echo "🧪 Проверяем подключение..."
if PGPASSWORD=$DB_PASSWORD psql -U $DB_USER -d $DB_NAME -h $DB_HOST -p $DB_PORT -c "SELECT version();" > /dev/null 2>&1; then
    echo "✅ Подключение к базе данных успешно!"
    echo ""
    echo "📊 Информация о базе данных:"
    PGPASSWORD=$DB_PASSWORD psql -U $DB_USER -d $DB_NAME -h $DB_HOST -p $DB_PORT -c "SELECT version();"
    echo ""
    echo "🎉 Настройка базы данных завершена успешно!"
    echo ""
    echo "📝 Следующие шаги:"
    echo "  1. Запустите миграции: npm run migrate"
    echo "  2. Заполните тестовыми данными: npm run seed"
    echo "  3. Запустите сервер: npm run dev"
else
    echo "❌ Не удалось подключиться к базе данных"
    echo "Проверьте настройки в файле .env"
    exit 1
fi

