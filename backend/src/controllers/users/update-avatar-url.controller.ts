import { Response } from 'express';
import { UploadAvatarService } from '../../services/users/upload-avatar.service';
import { sendSuccess, sendError } from '../../utils/response';
import logger from '../../utils/logger';
import { AuthenticatedRequest } from '../../types/auth/auth.request.dto';

export const updateAvatarUrlController = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return sendError(res, 'Не авторизован', 'Unauthorized', 401);
    }

    const { avatarUrl } = req.body;

    if (!avatarUrl) {
      return sendError(res, 'avatarUrl обязателен', 'Validation error', 400);
    }

    if (!avatarUrl.startsWith('/objects/')) {
      return sendError(res, 'Некорректный URL аватара', 'Validation error', 400);
    }

    const result = await UploadAvatarService.updateAvatarUrl(userId, avatarUrl);

    return sendSuccess(res, result, 'Аватар обновлен');
  } catch (error: any) {
    logger.error('Ошибка обновления аватара:', error);
    
    if (error.message === 'Пользователь не найден') {
      return sendError(res, error.message, 'Not found', 404);
    }
    
    return sendError(res, 'Ошибка сервера', 'Server error', 500);
  }
};
