import { UserRepository } from '../../repositories/user.repository';
import { NotFoundError } from '../../utils/errors';
import path from 'path';
import fs from 'fs';

export class UploadAvatarService {
  static async uploadAvatar(userId: string, file: Express.Multer.File): Promise<{ avatarUrl: string }> {
    const user = await UserRepository.findById(userId);
    
    if (!user) {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      throw new NotFoundError('Пользователь не найден');
    }

    if (user.avatar_url && user.avatar_url.startsWith('/uploads/')) {
      const oldAvatarPath = path.join(process.cwd(), 'uploads', 'avatars', path.basename(user.avatar_url));
      if (fs.existsSync(oldAvatarPath)) {
        try {
          fs.unlinkSync(oldAvatarPath);
        } catch (err) {
          console.error('Failed to delete old avatar:', err);
        }
      }
    }

    const avatarUrl = `/uploads/avatars/${file.filename}`;
    
    await UserRepository.updateAvatarUrl(userId, avatarUrl);

    return { avatarUrl };
  }

  static async updateAvatarUrl(userId: string, avatarUrl: string): Promise<{ avatarUrl: string }> {
    const user = await UserRepository.findById(userId);
    
    if (!user) {
      throw new NotFoundError('Пользователь не найден');
    }

    if (!avatarUrl.startsWith('/objects/')) {
      throw new Error('Некорректный URL аватара');
    }

    await UserRepository.updateAvatarUrl(userId, avatarUrl);

    return { avatarUrl };
  }
}
