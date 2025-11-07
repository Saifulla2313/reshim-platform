/**
 * Сервис входа в систему
 */

import { UserRepository } from '../../repositories/user.repository';
import { comparePassword } from '../../utils/password';
import { generateToken } from '../../utils/jwt';
import { LoginRequestDto } from '../../types/auth/auth.request.dto';
import { AuthResponseDto } from '../../types/auth/auth.response.dto';

export class LoginService {
  /**
   * Вход в систему
   */
  static async login(data: LoginRequestDto): Promise<AuthResponseDto> {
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
        reviewsCount: user.reviews_count,
        completedTasks: user.completed_tasks,
        createdAt: user.created_at,
      },
      token,
      expiresIn: 24 * 60 * 60, // 24 часа в секундах
    };
  }
}
