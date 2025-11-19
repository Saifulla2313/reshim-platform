/**
 * Криптографические утилиты
 */

import crypto from 'crypto';

/**
 * Создать SHA-256 хеш строки
 */
export const createHash = (data: string): string => {
  return crypto.createHash('sha256').update(data).digest('hex');
};

/**
 * Создать хеш токена для безопасного хранения в БД
 */
export const hashToken = (token: string): string => {
  return createHash(token);
};

/**
 * Сравнить токен с хешем
 */
export const compareTokenHash = (token: string, hash: string): boolean => {
  return hashToken(token) === hash;
};
