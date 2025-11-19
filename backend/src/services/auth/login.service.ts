/**
 * Сервис входа в систему
 */

import { UserRepository } from '../../repositories/user.repository';
import { RefreshTokenRepository } from '../../repositories/refresh-token.repository';
import { comparePassword } from '../../utils/password';
import { generateTokenPair } from '../../utils/jwt';
import { hashToken } from '../../utils/crypto';
import { jwtConfig } from '../../config/jwt';
import { LoginRequestDto } from '../../types/auth/auth.request.dto';
import { AuthResponseDto } from '../../types/auth/auth.response.dto';

export class LoginService {
  /**
   * Вход в систему
   */
  static async login(data: LoginRequestDto, ipAddress?: string, userAgent?: string): Promise<AuthResponseDto> {
    const { email, password } = data;

    // Поиск пользователя по email
    const user = await UserRepository.findByEmail(email);
    if (!user) {
      throw new Error('Неверный email или пароль');
    }

    // Проверка активности аккаунта
    if (!user.is_active) {
      throw new Error('Аккаунт деактивирован');
    }

    // Проверка пароля
    const isPasswordValid = await comparePassword(password, user.password_hash);
    if (!isPasswordValid) {
      throw new Error('Неверный email или пароль');
    }

    // Обновление last_login_at
    await UserRepository.updateLastLogin(user.id);

    // Генерация пары токенов (access + refresh)
    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Сохранение refresh токена в БД
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 дней

    await RefreshTokenRepository.create({
      user_id: user.id,
      token_hash: hashToken(tokens.refreshToken),
      expires_at: expiresAt,
      ip_address: ipAddress,
      user_agent: userAgent,
    });

    // Формирование ответа
    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar_url,
        rating: parseFloat(user.rating as any) || 0,
        reviewsCount: 0,
        completedTasks: user.completed_tasks || 0,
        hasCompletedOnboarding: user.has_completed_onboarding || false,
        createdAt: user.created_at,
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresIn: 15 * 60, // 15 минут в секундах
    };
  }
}
