/**
 * Сервис обновления токенов
 */

import { UserRepository } from '../../repositories/user.repository';
import { RefreshTokenRepository } from '../../repositories/refresh-token.repository';
import { verifyToken, generateTokenPair } from '../../utils/jwt';
import { hashToken } from '../../utils/crypto';
import { TokenResponseDto } from '../../types/auth/auth.response.dto';

export class RefreshTokenService {
  /**
   * Обновить токены используя refresh token
   */
  static async refreshTokens(
    refreshToken: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<TokenResponseDto> {
    // Верификация refresh token
    let payload;
    try {
      payload = verifyToken(refreshToken);
    } catch (error) {
      throw new Error('Недействительный или истекший refresh token');
    }

    // Проверка наличия токена в БД
    const tokenHash = hashToken(refreshToken);
    const storedToken = await RefreshTokenRepository.findByTokenHash(tokenHash);

    if (!storedToken) {
      throw new Error('Refresh token не найден или уже использован');
    }

    // Проверка что токен принадлежит пользователю
    if (storedToken.user_id !== payload.userId) {
      throw new Error('Токен не принадлежит пользователю');
    }

    // Получение данных пользователя
    const user = await UserRepository.findById(payload.userId);
    if (!user) {
      throw new Error('Пользователь не найден');
    }

    // Проверка активности аккаунта
    if (!(user as any).is_active) {
      throw new Error('Аккаунт деактивирован');
    }

    // Удаление старого refresh token (rotation - каждый токен используется только раз)
    await RefreshTokenRepository.deleteByTokenHash(tokenHash);

    // Генерация новой пары токенов
    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Сохранение нового refresh токена в БД
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 дней

    await RefreshTokenRepository.create({
      user_id: user.id,
      token_hash: hashToken(tokens.refreshToken),
      expires_at: expiresAt,
      ip_address: ipAddress,
      user_agent: userAgent,
    });

    // Возврат новой пары токенов
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresIn: 15 * 60, // 15 минут в секундах
    };
  }
}
