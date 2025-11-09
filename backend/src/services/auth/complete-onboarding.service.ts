/**
 * Сервис завершения онбординга
 */

import { UserRepository } from '../../repositories/user.repository';

export class CompleteOnboardingService {
  /**
   * Отметить онбординг как завершенный
   */
  static async completeOnboarding(userId: string): Promise<void> {
    await UserRepository.update(userId, {
      has_completed_onboarding: true,
    });
  }
}
