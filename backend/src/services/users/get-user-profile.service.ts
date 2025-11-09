/**
 * Сервис получения профиля пользователя
 */

import { UserRepository } from '../../repositories/user.repository';
import { UserProfileResponseDto } from '../../types/users/user.response.dto';
import { NotFoundError } from '../../utils/errors';

export class GetUserProfileService {
  /**
   * Получить профиль пользователя по ID
   */
  static async getUserProfile(userId: string): Promise<UserProfileResponseDto> {
    // Получить пользователя без пароля
    const user = await UserRepository.findByIdWithoutPassword(userId);
    
    if (!user) {
      throw new NotFoundError('Пользователь не найден');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role || undefined,
      avatarUrl: user.avatar_url,
      bio: user.bio,
      location: user.location,
      rating: parseFloat((user.rating || 0).toString()),
      completedTasks: user.completed_tasks_count || 0,
      isVerified: user.is_verified || false,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
    };
  }
}
