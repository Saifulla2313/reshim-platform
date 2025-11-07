/**
 * Сервис выхода из системы
 */

import { RefreshTokenRepository } from '../../repositories/refresh-token.repository';

export class LogoutService {
  /**
   * Выход из системы (удаление refresh токенов)
   */
  static async logout(userId: string): Promise<void> {
    // Удаляем все refresh tokens пользователя
    await RefreshTokenRepository.deleteAllByUserId(userId);
  }

  /**
   * Выход из системы на конкретном устройстве
   */
  static async logoutDevice(tokenHash: string): Promise<void> {
    // Удаляем конкретный refresh token
    await RefreshTokenRepository.deleteByTokenHash(tokenHash);
  }
}
