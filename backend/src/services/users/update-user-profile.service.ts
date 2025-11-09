/**
 * Сервис обновления профиля пользователя
 */

import { UserRepository } from '../../repositories/user.repository';
import { UpdateProfileRequestDto } from '../../types/users/user.request.dto';
import { UserProfileResponseDto } from '../../types/users/user.response.dto';
import { NotFoundError } from '../../utils/errors';

export class UpdateUserProfileService {
  /**
   * Обновить профиль пользователя
   */
  static async updateUserProfile(
    userId: string,
    data: UpdateProfileRequestDto
  ): Promise<UserProfileResponseDto> {
    // Проверка существования пользователя
    const user = await UserRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('Пользователь не найден');
    }

    // Обновление профиля
    await UserRepository.update(userId, data);

    // Получение обновленного профиля без пароля
    const userProfile = await UserRepository.findByIdWithoutPassword(userId);
    
    if (!userProfile) {
      throw new Error('Профиль обновлен, но не найден');
    }

    return {
      id: userProfile.id,
      name: userProfile.name,
      email: userProfile.email,
      phone: userProfile.phone,
      role: userProfile.role || undefined,
      avatarUrl: userProfile.avatar_url,
      bio: userProfile.bio,
      location: userProfile.location,
      rating: parseFloat((userProfile.rating || 0).toString()),
      completedTasks: userProfile.completed_tasks_count || 0,
      isVerified: userProfile.is_verified || false,
      createdAt: userProfile.created_at,
      updatedAt: userProfile.updated_at,
    };
  }
}
