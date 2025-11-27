import { Request, Response } from 'express';
import { ObjectStorageService } from '../../services/storage/objectStorage.service';
import logger from '../../utils/logger';

interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}

export const getUploadUrlController = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Не авторизован',
      });
    }

    const { contentType } = req.body;
    
    if (!contentType) {
      return res.status(400).json({
        success: false,
        message: 'contentType обязателен',
      });
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(contentType)) {
      return res.status(400).json({
        success: false,
        message: 'Неподдерживаемый тип файла. Разрешены: JPEG, PNG, GIF, WEBP',
      });
    }

    const objectStorageService = new ObjectStorageService();
    const { uploadUrl, objectPath } = await objectStorageService.getAvatarUploadURL(userId, contentType);

    return res.status(200).json({
      success: true,
      message: 'URL для загрузки получен',
      data: {
        uploadUrl,
        objectPath,
      },
    });
  } catch (error) {
    logger.error('Ошибка получения URL для загрузки:', error);
    return res.status(500).json({
      success: false,
      message: 'Ошибка сервера',
    });
  }
};
