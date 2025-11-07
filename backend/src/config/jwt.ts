/**
 * Конфигурация JWT токенов
 */

import dotenv from 'dotenv';

dotenv.config();

export const jwtConfig = {
  secret: process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production',
  accessTokenExpiry: process.env.JWT_ACCESS_TOKEN_EXPIRY || '15m',
  refreshTokenExpiry: process.env.JWT_REFRESH_TOKEN_EXPIRY || '7d',
  passwordResetTokenExpiry: process.env.PASSWORD_RESET_TOKEN_EXPIRY || '1h',
};

// Проверка наличия секрета в production
if (process.env.NODE_ENV === 'production' && jwtConfig.secret === 'your_super_secret_jwt_key_change_this_in_production') {
  console.error('❌ CRITICAL: JWT_SECRET must be set in production environment!');
  process.exit(1);
}

export default jwtConfig;

