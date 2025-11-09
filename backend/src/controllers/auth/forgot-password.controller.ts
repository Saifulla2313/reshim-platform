/**
 * Контроллер для запроса сброса пароля
 */

import { Request, Response } from 'express';
import { ForgotPasswordService } from '../../services/auth/forgot-password.service';

export class ForgotPasswordController {
  /**
   * Запросить сброс пароля
   */
  static async forgotPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;

      await ForgotPasswordService.requestPasswordReset(email);

      res.status(200).json({
        success: true,
        message: 'Если email существует в системе, на него будет отправлено письмо с инструкциями по сбросу пароля',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Ошибка при запросе сброса пароля',
        error: error.message,
      });
    }
  }
}
