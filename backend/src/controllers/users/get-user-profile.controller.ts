/**
 * Controller для получения профиля пользователя
 */

import { Request, Response, NextFunction } from 'express';
import { GetUserProfileService } from '../../services/users/get-user-profile.service';
import { successResponse } from '../../utils/response';

export const getUserProfileController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId } = req.params;

    const profile = await GetUserProfileService.getUserProfile(userId);

    successResponse(res, 'Профиль успешно получен', profile);
  } catch (error) {
    next(error);
  }
};
