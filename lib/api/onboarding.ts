/**
 * API методы для онбординга
 */

import { apiRequest } from './client';

/**
 * Завершить онбординг
 */
export const completeOnboarding = async () => {
  return apiRequest('/auth/complete-onboarding', {
    method: 'POST',
  });
};
