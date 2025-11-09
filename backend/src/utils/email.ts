/**
 * Email утилита (заглушка для SMTP интеграции)
 * 
 * В будущем здесь будет интеграция с nodemailer или другим SMTP сервисом
 */

import logger from './logger';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Отправить email (заглушка)
 * В production здесь будет реальная отправка через SMTP
 */
export async function sendEmail(options: EmailOptions): Promise<void> {
  logger.info('[EMAIL STUB] Email would be sent:', {
    to: options.to,
    subject: options.subject,
    preview: options.text?.substring(0, 100) || 'No text preview',
  });

  console.log('\n========== EMAIL NOTIFICATION ==========');
  console.log(`To: ${options.to}`);
  console.log(`Subject: ${options.subject}`);
  console.log('Content:');
  console.log(options.text || options.html);
  console.log('========================================\n');

  return Promise.resolve();
}

/**
 * Отправить email для сброса пароля
 */
export async function sendPasswordResetEmail(
  email: string,
  resetToken: string,
  userName: string
): Promise<void> {
  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth/reset-password?token=${resetToken}`;

  const htmlContent = `
    <html>
      <body>
        <h2>Сброс пароля на платформе "Решим"</h2>
        <p>Здравствуйте, ${userName}!</p>
        <p>Вы получили это письмо, потому что запросили сброс пароля для вашего аккаунта.</p>
        <p>Чтобы сбросить пароль, перейдите по ссылке ниже:</p>
        <p><a href="${resetUrl}">Сбросить пароль</a></p>
        <p>Или скопируйте эту ссылку в браузер: ${resetUrl}</p>
        <p>Ссылка действительна в течение 1 часа.</p>
        <p>Если вы не запрашивали сброс пароля, просто проигнорируйте это письмо.</p>
        <br>
        <p>С уважением,<br>Команда "Решим"</p>
      </body>
    </html>
  `;

  const textContent = `
Сброс пароля на платформе "Решим"

Здравствуйте, ${userName}!

Вы получили это письмо, потому что запросили сброс пароля для вашего аккаунта.

Чтобы сбросить пароль, перейдите по ссылке:
${resetUrl}

Ссылка действительна в течение 1 часа.

Если вы не запрашивали сброс пароля, просто проигнорируйте это письмо.

С уважением,
Команда "Решим"
  `;

  await sendEmail({
    to: email,
    subject: 'Сброс пароля на платформе "Решим"',
    html: htmlContent,
    text: textContent,
  });
}
