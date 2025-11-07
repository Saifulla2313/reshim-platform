# Установка и настройка PostgreSQL

Это руководство поможет вам установить и настроить PostgreSQL для проекта Reshim Backend.

## 📦 Установка PostgreSQL

### macOS

#### Способ 1: Homebrew (рекомендуется)

```bash
# Установка PostgreSQL
brew install postgresql@16

# Запуск PostgreSQL как сервиса
brew services start postgresql@16

# Проверка статуса
brew services list
```

#### Способ 2: Postgres.app

1. Скачайте [Postgres.app](https://postgresapp.com/)
2. Перетащите в папку Applications
3. Запустите приложение
4. Нажмите "Initialize" для создания нового сервера

### Linux (Ubuntu/Debian)

```bash
# Обновление списка пакетов
sudo apt update

# Установка PostgreSQL
sudo apt install postgresql postgresql-contrib

# Запуск PostgreSQL
sudo systemctl start postgresql

# Автозапуск при старте системы
sudo systemctl enable postgresql

# Проверка статуса
sudo systemctl status postgresql
```

### Windows

1. Скачайте установщик с [официального сайта](https://www.postgresql.org/download/windows/)
2. Запустите установщик
3. Следуйте инструкциям мастера установки
4. Запомните пароль для пользователя `postgres`

## 🔐 Первоначальная настройка

### Подключение к PostgreSQL

```bash
# macOS/Linux
psql postgres

# Или с указанием пользователя
psql -U postgres

# Windows (через Command Prompt)
"C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres
```

### Создание пользователя для приложения

```sql
-- Создание нового пользователя
CREATE USER reshim_user WITH PASSWORD 'your_secure_password';

-- Предоставление прав на создание баз данных
ALTER USER reshim_user CREATEDB;
```

### Создание базы данных

```sql
-- Создание базы данных
CREATE DATABASE reshim_db OWNER reshim_user;

-- Предоставление всех прав пользователю
GRANT ALL PRIVILEGES ON DATABASE reshim_db TO reshim_user;

-- Подключение к базе данных
\c reshim_db

-- Предоставление прав на схему public
GRANT ALL ON SCHEMA public TO reshim_user;
```

### Проверка подключения

```bash
# Подключение к созданной базе данных
psql -U reshim_user -d reshim_db -h localhost

# Внутри psql выполните:
SELECT version();
```

## ⚙️ Настройка конфигурации

### Обновление .env файла

Откройте файл `/backend/.env` и обновите настройки подключения:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=reshim_db
DB_USER=reshim_user
DB_PASSWORD=your_secure_password
DB_SSL=false
DB_POOL_MIN=2
DB_POOL_MAX=10
```

### Настройка PostgreSQL для локальной разработки

Для локальной разработки может потребоваться изменить метод аутентификации:

```bash
# Найдите файл pg_hba.conf
# macOS (Homebrew): /opt/homebrew/var/postgresql@16/pg_hba.conf
# Linux: /etc/postgresql/16/main/pg_hba.conf
# Windows: C:\Program Files\PostgreSQL\16\data\pg_hba.conf

# Откройте файл и измените метод аутентификации на 'md5' или 'scram-sha-256'
```

Пример содержимого `pg_hba.conf`:

```
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             all                                     md5
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5
```

После изменений перезапустите PostgreSQL:

```bash
# macOS
brew services restart postgresql@16

# Linux
sudo systemctl restart postgresql

# Windows
# Перезапустите службу PostgreSQL через Services
```

## 🧪 Проверка установки

### Скрипт для проверки подключения

Создайте файл `test-db-connection.js`:

```javascript
const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'reshim_db',
  user: 'reshim_user',
  password: 'your_secure_password',
});

async function testConnection() {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    console.log('✅ Database connection successful!');
    console.log('Current time from DB:', result.rows[0].now);
    client.release();
    await pool.end();
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
  }
}

testConnection();
```

Запустите:

```bash
node test-db-connection.js
```

## 🐳 Docker вариант (опционально)

Если вы предпочитаете использовать Docker:

### docker-compose.yml

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: reshim_postgres
    environment:
      POSTGRES_USER: reshim_user
      POSTGRES_PASSWORD: your_secure_password
      POSTGRES_DB: reshim_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U reshim_user -d reshim_db"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

Запуск:

```bash
# Запуск контейнера
docker-compose up -d

# Проверка логов
docker-compose logs -f postgres

# Подключение к базе данных
docker exec -it reshim_postgres psql -U reshim_user -d reshim_db

# Остановка
docker-compose down

# Остановка с удалением данных
docker-compose down -v
```

## 📊 Полезные команды psql

```sql
-- Список всех баз данных
\l

-- Подключение к базе данных
\c database_name

-- Список всех таблиц
\dt

-- Описание таблицы
\d table_name

-- Список всех пользователей
\du

-- Выход из psql
\q

-- Помощь
\?
```

## 🔧 Устранение неполадок

### Ошибка: "FATAL: role does not exist"

```bash
# Создайте роль с вашим системным именем пользователя
createuser -s $(whoami)
```

### Ошибка: "could not connect to server"

```bash
# Проверьте, запущен ли PostgreSQL
# macOS
brew services list

# Linux
sudo systemctl status postgresql

# Если не запущен, запустите его
brew services start postgresql@16  # macOS
sudo systemctl start postgresql    # Linux
```

### Ошибка: "password authentication failed"

1. Проверьте правильность пароля в `.env` файле
2. Убедитесь, что метод аутентификации в `pg_hba.conf` правильный
3. Перезапустите PostgreSQL после изменений

### Порт 5432 уже занят

```bash
# Найдите процесс, использующий порт
lsof -i :5432  # macOS/Linux
netstat -ano | findstr :5432  # Windows

# Остановите процесс или измените порт в конфигурации
```

## 📚 Дополнительные ресурсы

- [Официальная документация PostgreSQL](https://www.postgresql.org/docs/)
- [node-postgres документация](https://node-postgres.com/)
- [PostgreSQL Tutorial](https://www.postgresqltutorial.com/)

## ✅ Следующие шаги

После успешной установки и настройки PostgreSQL:

1. Убедитесь, что база данных запущена
2. Обновите `.env` файл с правильными учетными данными
3. Перейдите к Задаче 0.3: Создание схемы базы данных
4. Запустите миграции: `npm run migrate`

