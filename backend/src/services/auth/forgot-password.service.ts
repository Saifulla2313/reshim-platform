/**
 * Сервис запроса сброса пароля
 */

import crypto from 'crypto';
import { UserRepository } from '../../repositories/user.repository';
import { PasswordResetRepository } from '../../repositories/password-reset.repository';
import { sendPasswordResetEmail } from '../../utils/email';

export class ForgotPasswordService {
  /**
   * Запросить сброс пароля
   */
  static async requestPasswordReset(email: string): Promise<void> {
    const user = await UserRepository.findByEmail(email);

    if (!user) {
      return;
    }

    await PasswordResetRepository.deleteAllByUserId(user.id);

    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await PasswordResetRepository.create({
      user_id: user.id,
      token: resetToken,
      expires_at: expiresAt,
    });

    await sendPasswordResetEmail(email, resetToken, user.name);
  }
}
