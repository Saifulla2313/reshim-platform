/**
 * Контроллер для сброса пароля
 */

import { Request, Response } from 'express';
import { ResetPasswordService } from '../../services/auth/reset-password.service';

export class ResetPasswordController {
  /**
   * Сбросить пароль
   */
  static async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const { token, newPassword } = req.body;

      await ResetPasswordService.resetPassword(token, newPassword);

      res.status(200).json({
        success: true,
        message: 'Пароль успешно изменен',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Ошибка при сбросе пароля',
        error: error.message,
      });
    }
  }
}
