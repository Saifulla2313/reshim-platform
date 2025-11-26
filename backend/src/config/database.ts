/**
 * Конфигурация подключения к базе данных PostgreSQL
 */

import { Pool, PoolConfig } from 'pg';
import dotenv from 'dotenv';
import logger from '../utils/logger';

dotenv.config();

// Определяем нужен ли SSL (только для внешних хостов типа Neon)
const isExternalHost = process.env.PGHOST && 
  (process.env.PGHOST.includes('neon.tech') || 
   process.env.PGHOST.includes('supabase') ||
   process.env.DB_SSL === 'true');

// Конфигурация пула соединений
const poolConfig: PoolConfig = {
  host: process.env.PGHOST || process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.PGPORT || process.env.DB_PORT || '5432'),
  database: process.env.PGDATABASE || process.env.DB_NAME || 'reshim_db',
  user: process.env.PGUSER || process.env.DB_USER || 'postgres',
  password: process.env.PGPASSWORD || process.env.DB_PASSWORD || '',
  ssl: isExternalHost ? { rejectUnauthorized: false } : false,
  min: 1,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
};

// Создание пула соединений
export const pool = new Pool(poolConfig);

// Обработка ошибок пула
pool.on('error', (err: any) => {
  // Код 57P01 - это нормальное поведение Neon PostgreSQL
  // (автоматическое закрытие неактивных соединений через 5 минут)
  if (err.code === '57P01') {
    logger.debug('Neon PostgreSQL закрыл неактивное соединение (это нормально)', {
      code: err.code,
      message: err.message
    });
    return;
  }

  // Для остальных ошибок логируем как error
  logger.error('Неожиданная ошибка в пуле соединений', {
    code: err.code,
    message: err.message,
    stack: err.stack
  });
  // НЕ убиваем процесс - pool автоматически переподключится
});

// Функция для проверки подключения к БД
export const testConnection = async (): Promise<boolean> => {
  try {
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    client.release();
    console.log('✅ Database connection successful');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
};

// Функция для закрытия всех соединений
export const closePool = async (): Promise<void> => {
  await pool.end();
  console.log('Database pool closed');
};

// Экспорт для использования в других модулях
export default pool;

