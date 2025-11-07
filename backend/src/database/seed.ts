/**
 * Система заполнения базы данных тестовыми данными
 */

import { pool } from '../config/database';
import fs from 'fs';
import path from 'path';
import logger from '../utils/logger';

// Путь к папке с seeds
const SEEDS_DIR = path.join(__dirname, 'seeds');

/**
 * Получение списка файлов seeds
 */
function getSeedFiles(): string[] {
  if (!fs.existsSync(SEEDS_DIR)) {
    logger.warn(`Seeds directory not found: ${SEEDS_DIR}`);
    return [];
  }
  
  const files = fs.readdirSync(SEEDS_DIR)
    .filter(file => file.endsWith('.sql'))
    .sort();
  
  return files;
}

/**
 * Выполнение одного seed файла
 */
async function executeSeed(filename: string): Promise<void> {
  const filePath = path.join(SEEDS_DIR, filename);
  const sql = fs.readFileSync(filePath, 'utf-8');
  
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('COMMIT');
    
    logger.info(`✅ Seed executed: ${filename}`);
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error(`❌ Seed failed: ${filename}`, error);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Запуск всех seeds
 */
async function runSeeds(): Promise<void> {
  try {
    logger.info('🌱 Starting database seeding...');
    
    const seedFiles = getSeedFiles();
    
    if (seedFiles.length === 0) {
      logger.info('No seed files found');
      return;
    }
    
    logger.info(`📋 Found ${seedFiles.length} seed file(s)`);
    
    // Выполняем каждый seed
    for (const seed of seedFiles) {
      await executeSeed(seed);
    }
    
    logger.info('🎉 All seeds completed successfully!');
  } catch (error) {
    logger.error('💥 Seeding process failed:', error);
    throw error;
  }
}

// Запуск из командной строки
if (require.main === module) {
  (async () => {
    try {
      await runSeeds();
      await pool.end();
      process.exit(0);
    } catch (error) {
      logger.error('Seed command failed:', error);
      await pool.end();
      process.exit(1);
    }
  })();
}

export { runSeeds };

