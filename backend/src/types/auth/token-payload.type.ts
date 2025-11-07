/**
 * Типы для JWT токенов
 * Используем типы из types/index.ts для совместимости
 */

import { UserRole } from '../index';

export interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface RefreshTokenPayload {
  userId: string;
  tokenId: string;
  iat?: number;
  exp?: number;
}
