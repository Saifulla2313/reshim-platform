/**
 * Сервис регистрации пользователей
 */

import { UserRepository } from '../../repositories/user.repository';
import { hashPassword } from '../../utils/password';
import { generateToken } from '../../utils/jwt';
import { RegisterRequestDto } from '../../types/auth/auth.request.dto';
import { AuthResponseDto } from '../../types/auth/auth.response.dto';

export class RegisterService {
  /**
   * Регистрация нового пользователя
   */
  static async register(data: RegisterRequestDto): Promise<AuthResponseDto> {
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

    // Генерация JWT токена
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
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
        completedTasks: user.completed_tasks_count || 0,
        hasCompletedOnboarding: user.has_completed_onboarding || false,
        createdAt: user.created_at,
      },
      token,
      expiresIn: 24 * 60 * 60, // 24 часа в секундах
    };
  }
}
