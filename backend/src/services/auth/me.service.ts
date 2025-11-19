/**
 * Сервис получения текущего пользователя
 */

import { UserRepository } from '../../repositories/user.repository';
import { UserResponseDto } from '../../types/auth/auth.response.dto';

export class MeService {
  /**
   * Получить данные текущего пользователя
   */
  static async getCurrentUser(userId: string): Promise<UserResponseDto> {
    const user = await UserRepository.findByIdWithoutPassword(userId);
    
    if (!user) {
      throw new Error('Пользователь не найден');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar_url,
      rating: parseFloat(user.rating as any) || 0,
      reviewsCount: user.reviews_count || 0,
      completedTasks: user.completed_tasks || 0,
      hasCompletedOnboarding: user.has_completed_onboarding || false,
      createdAt: user.created_at,
    };
  }
}
