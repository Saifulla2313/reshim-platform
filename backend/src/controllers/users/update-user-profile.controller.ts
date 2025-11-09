/**
 * Controller для обновления профиля пользователя
 */

import { Request, Response, NextFunction } from 'express';
import { UpdateUserProfileService } from '../../services/users/update-user-profile.service';
import { successResponse } from '../../utils/response';

export const updateUserProfileController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.userId!;
    const updateData = req.body;

    const profile = await UpdateUserProfileService.updateUserProfile(userId, updateData);

    successResponse(res, 'Профиль успешно обновлен', profile);
  } catch (error) {
    next(error);
  }
};
