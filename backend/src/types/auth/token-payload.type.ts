/**
 * Типы для JWT токенов
 */

export interface TokenPayload {
  userId: string;
  email: string;
  role: 'poster' | 'tasker' | 'both' | null;
  iat?: number;
  exp?: number;
}

export interface RefreshTokenPayload {
  userId: string;
  tokenId: string;
  iat?: number;
  exp?: number;
}
