import { Request, Response, NextFunction } from 'express';
import { UploadAvatarService } from '../../services/users/upload-avatar.service';
import { successResponse, errorResponse } from '../../utils/response';

export const uploadAvatarController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.userId!;
    const file = req.file;

    if (!file) {
      errorResponse(res, 'Файл не загружен', 400);
      return;
    }

    const result = await UploadAvatarService.uploadAvatar(userId, file);

    successResponse(res, 'Аватар успешно загружен', result);
  } catch (error) {
    next(error);
  }
};
