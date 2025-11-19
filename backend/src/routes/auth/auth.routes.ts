/**
 * Маршруты для аутентификации
 */

import { Router } from 'express';
import { registerController } from '../../controllers/auth/register.controller';
import { loginController } from '../../controllers/auth/login.controller';
import { meController } from '../../controllers/auth/me.controller';
import { logoutController } from '../../controllers/auth/logout.controller';
import { refreshTokenController } from '../../controllers/auth/refresh-token.controller';
import { completeOnboardingController } from '../../controllers/auth/complete-onboarding.controller';
import { ForgotPasswordController } from '../../controllers/auth/forgot-password.controller';
import { ResetPasswordController } from '../../controllers/auth/reset-password.controller';
import { registerValidator } from '../../validators/auth/register.validator';
import { loginValidator } from '../../validators/auth/login.validator';
import { forgotPasswordValidator } from '../../validators/auth/forgot-password.validator';
import { resetPasswordValidator } from '../../validators/auth/reset-password.validator';
import { handleValidation } from '../../middlewares/validation/handle-validation.middleware';
import { authenticate } from '../../middlewares/auth/authenticate.middleware';
import rateLimit from 'express-rate-limit';

const router = Router();

// Rate limiter для login (защита от брутфорса)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 5, // 5 попыток
  message: 'Слишком много попыток входа. Попробуйте через 15 минут.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Публичные маршруты
router.post(
  '/register',
  registerValidator,
  handleValidation,
  registerController
);

router.post(
  '/login',
  loginLimiter,
  loginValidator,
  handleValidation,
  loginController
);

router.post('/refresh', refreshTokenController);

router.post(
  '/forgot-password',
  forgotPasswordValidator,
  handleValidation,
  ForgotPasswordController.forgotPassword
);

router.post(
  '/reset-password',
  resetPasswordValidator,
  handleValidation,
  ResetPasswordController.resetPassword
);

// Защищенные маршруты (требуют JWT токен)
router.get('/me', authenticate, meController);
router.post('/logout', authenticate, logoutController);
router.post('/complete-onboarding', authenticate, completeOnboardingController);

export default router;
