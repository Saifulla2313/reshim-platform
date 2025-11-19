/**
 * Сервис регистрации пользователей
 */

import { UserRepository } from '../../repositories/user.repository';
import { RefreshTokenRepository } from '../../repositories/refresh-token.repository';
import { hashPassword } from '../../utils/password';
import { generateTokenPair } from '../../utils/jwt';
import { hashToken } from '../../utils/crypto';
import { RegisterRequestDto } from '../../types/auth/auth.request.dto';
import { AuthResponseDto } from '../../types/auth/auth.response.dto';

export class RegisterService {
  /**
   * Регистрация нового пользователя
   */
  static async register(data: RegisterRequestDto, ipAddress?: string, userAgent?: string): Promise<AuthResponseDto> {
    const { name, email, password } = data;

    // Проверка существования email
    const emailExists = await UserRepository.emailExists(email);
    if (emailExists) {
      throw new Error('Email уже используется');
    }

    // Хеширование пароля
    const passwordHash = await hashPassword(password);

    // Создание пользователя
    const user = await UserRepository.create({
      name,
      email,
      password_hash: passwordHash,
    });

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
