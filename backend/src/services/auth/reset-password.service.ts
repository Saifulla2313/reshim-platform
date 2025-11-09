/**
 * Сервис сброса пароля
 */

import { UserRepository } from '../../repositories/user.repository';
import { PasswordResetRepository } from '../../repositories/password-reset.repository';
import { hashPassword } from '../../utils/password';

export class ResetPasswordService {
  /**
   * Сбросить пароль
   */
  static async resetPassword(token: string, newPassword: string): Promise<void> {
    const resetToken = await PasswordResetRepository.findByToken(token);

    if (!resetToken) {
      throw new Error('Недействительный или истекший токен сброса пароля');
    }

    const passwordHash = await hashPassword(newPassword);

    await UserRepository.updatePassword(resetToken.user_id, passwordHash);

    await PasswordResetRepository.deleteAllByUserId(resetToken.user_id);
  }
}
