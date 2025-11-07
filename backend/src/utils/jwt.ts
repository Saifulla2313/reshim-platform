/**
 * Утилиты для работы с JWT токенами
 */

import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/jwt';
import { TokenPayload, AuthTokens } from '../types';

/**
 * Генерация Access Token
 */
export const generateAccessToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, jwtConfig.secret, {
    expiresIn: jwtConfig.accessTokenExpiry,
  } as jwt.SignOptions);
};

/**
 * Генерация Refresh Token
 */
export const generateRefreshToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, jwtConfig.secret, {
    expiresIn: jwtConfig.refreshTokenExpiry,
  } as jwt.SignOptions);
};

/**
 * Генерация пары токенов (Access + Refresh)
 */
export const generateTokenPair = (payload: TokenPayload): AuthTokens => {
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
};

/**
 * Верификация токена
 */
export const verifyToken = (token: string): TokenPayload => {
  try {
    const decoded = jwt.verify(token, jwtConfig.secret) as TokenPayload;
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

/**
 * Генерация токена для сброса пароля
 */
export const generatePasswordResetToken = (userId: string): string => {
  return jwt.sign({ userId }, jwtConfig.secret, {
    expiresIn: jwtConfig.passwordResetTokenExpiry,
  } as jwt.SignOptions);
};

/**
 * Верификация токена сброса пароля
 */
export const verifyPasswordResetToken = (token: string): { userId: string } => {
  try {
    const decoded = jwt.verify(token, jwtConfig.secret) as { userId: string };
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired password reset token');
  }
};

/**
 * Декодирование токена без верификации (для отладки)
 */
export const decodeToken = (token: string): any => {
  return jwt.decode(token);
};

/**
 * Алиас для генерации токена (для совместимости)
 */
export const generateToken = generateAccessToken;

