/**
 * Система управления миграциями базы данных
 */

import { pool } from '../config/database';
import fs from 'fs';
import path from 'path';
import logger from '../utils/logger';

// Путь к папке с миграциями
const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

// Интерфейс для миграции
interface Migration {
  id: number;
  filename: string;
  executed_at?: Date;
}

/**
 * Создание таблицы для отслеживания миграций
 */
async function createMigrationsTable(): Promise<void> {
  const query = `
    CREATE TABLE IF NOT EXISTS migrations (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255) UNIQUE NOT NULL,
      executed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;
  
  await pool.query(query);
  logger.info('Migrations table created or already exists');
}

/**
 * Получение списка выполненных миграций
 */
async function getExecutedMigrations(): Promise<string[]> {
  const result = await pool.query<Migration>(
    'SELECT filename FROM migrations ORDER BY id ASC'
  );
  
  return result.rows.map(row => row.filename);
}

/**
 * Получение списка файлов миграций
 */
function getMigrationFiles(): string[] {
  if (!fs.existsSync(MIGRATIONS_DIR)) {
    logger.warn(`Migrations directory not found: ${MIGRATIONS_DIR}`);
    return [];
  }
  
  const files = fs.readdirSync(MIGRATIONS_DIR)
    .filter(file => file.endsWith('.sql'))
    .sort();
  
  return files;
}

/**
 * Выполнение одной миграции
 */
async function executeMigration(filename: string): Promise<void> {
  const filePath = path.join(MIGRATIONS_DIR, filename);
  const sql = fs.readFileSync(filePath, 'utf-8');
  
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    // Выполняем SQL из файла миграции
    await client.query(sql);
    
    // Записываем информацию о выполненной миграции
    await client.query(
      'INSERT INTO migrations (filename) VALUES ($1)',
      [filename]
    );
    
    await client.query('COMMIT');
    
    logger.info(`✅ Migration executed: ${filename}`);
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error(`❌ Migration failed: ${filename}`, error);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Запуск всех pending миграций
 */
async function runMigrations(): Promise<void> {
  try {
    logger.info('🚀 Starting database migrations...');
    
    // Создаем таблицу миграций если её нет
    await createMigrationsTable();
    
    // Получаем списки миграций
    const executedMigrations = await getExecutedMigrations();
    const allMigrations = getMigrationFiles();
    
    // Находим невыполненные миграции
    const pendingMigrations = allMigrations.filter(
      file => !executedMigrations.includes(file)
    );
    
    if (pendingMigrations.length === 0) {
      logger.info('✅ No pending migrations');
      return;
    }
    
    logger.info(`📋 Found ${pendingMigrations.length} pending migration(s)`);
    
    // Выполняем каждую миграцию
    for (const migration of pendingMigrations) {
      await executeMigration(migration);
    }
    
    logger.info('🎉 All migrations completed successfully!');
  } catch (error) {
    logger.error('💥 Migration process failed:', error);
    throw error;
  }
}

/**
 * Откат последней миграции
 */
async function rollbackLastMigration(): Promise<void> {
  try {
    logger.info('🔄 Rolling back last migration...');
    
    const result = await pool.query<Migration>(
      'SELECT filename FROM migrations ORDER BY id DESC LIMIT 1'
    );
    
    if (result.rows.length === 0) {
      logger.info('No migrations to rollback');
      return;
    }
    
    const lastMigration = result.rows[0].filename;
    
    // Удаляем запись о миграции
    await pool.query('DELETE FROM migrations WHERE filename = $1', [lastMigration]);
    
    logger.warn(`⚠️  Migration rolled back: ${lastMigration}`);
    logger.warn('Note: You need to manually revert database changes!');
  } catch (error) {
    logger.error('Rollback failed:', error);
    throw error;
  }
}

/**
 * Показать статус миграций
 */
async function showMigrationStatus(): Promise<void> {
  try {
    await createMigrationsTable();
    
    const executedMigrations = await getExecutedMigrations();
    const allMigrations = getMigrationFiles();
    
    console.log('\n📊 Migration Status:\n');
    console.log('Executed migrations:');
    executedMigrations.forEach(migration => {
      console.log(`  ✅ ${migration}`);
    });
    
    const pendingMigrations = allMigrations.filter(
      file => !executedMigrations.includes(file)
    );
    
    if (pendingMigrations.length > 0) {
      console.log('\nPending migrations:');
      pendingMigrations.forEach(migration => {
        console.log(`  ⏳ ${migration}`);
      });
    }
    
    console.log(`\nTotal: ${executedMigrations.length} executed, ${pendingMigrations.length} pending\n`);
  } catch (error) {
    logger.error('Failed to show migration status:', error);
    throw error;
  }
}

// Запуск из командной строки
if (require.main === module) {
  const command = process.argv[2] || 'up';
  
  (async () => {
    try {
      switch (command) {
        case 'up':
          await runMigrations();
          break;
        case 'down':
          await rollbackLastMigration();
          break;
        case 'status':
          await showMigrationStatus();
          break;
        default:
          console.log('Usage: npm run migrate [up|down|status]');
          console.log('  up     - Run pending migrations (default)');
          console.log('  down   - Rollback last migration');
          console.log('  status - Show migration status');
      }
      
      await pool.end();
      process.exit(0);
    } catch (error) {
      logger.error('Migration command failed:', error);
      await pool.end();
      process.exit(1);
    }
  })();
}

export { runMigrations, rollbackLastMigration, showMigrationStatus };

