/**
 * Настройка логирования с помощью Winston
 */

import winston from 'winston';
import { appConfig } from '../config/app';
import path from 'path';
import fs from 'fs';

// Создаем директорию для логов если её нет
if (!fs.existsSync(appConfig.logFilePath)) {
  fs.mkdirSync(appConfig.logFilePath, { recursive: true });
}

// Формат логов
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// Формат для консоли (более читаемый)
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta)}`;
    }
    return msg;
  })
);

// Создание логгера
const logger = winston.createLogger({
  level: appConfig.logLevel,
  format: logFormat,
  defaultMeta: { service: 'reshim-backend' },
  transports: [
    // Логи ошибок в отдельный файл
    new winston.transports.File({
      filename: path.join(appConfig.logFilePath, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    // Все логи в общий файл
    new winston.transports.File({
      filename: path.join(appConfig.logFilePath, 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
});

// В режиме разработки также выводим в консоль
if (appConfig.isDevelopment) {
  logger.add(
    new winston.transports.Console({
      format: consoleFormat,
    })
  );
}

export default logger;

