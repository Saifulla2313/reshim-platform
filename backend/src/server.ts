/**
 * Точка входа в приложение
 */

import { createServer } from 'http';
import app from './app';
import { appConfig } from './config/app';
import { testConnection, closePool } from './config/database';
import logger from './utils/logger';
import { initializeSocket } from './socket/socket';

/**
 * Запуск сервера
 */
const startServer = async (): Promise<void> => {
  try {
    // Проверка подключения к базе данных
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
      logger.error('Failed to connect to database. Exiting...');
      process.exit(1);
    }

    // Создаём HTTP сервер
    const httpServer = createServer(app);

    // Инициализируем Socket.io
    const io = initializeSocket(httpServer);
    logger.info('Socket.io initialized');

    // Запуск сервера
    const server = httpServer.listen(appConfig.port, () => {
      logger.info(`🚀 Server is running on port ${appConfig.port}`);
      logger.info(`📝 Environment: ${appConfig.env}`);
      logger.info(`🔗 API Base URL: http://localhost:${appConfig.port}/api/${appConfig.apiVersion}`);
      logger.info(`💚 Health Check: http://localhost:${appConfig.port}/health`);
      logger.info(`🔌 WebSocket: Enabled`);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string): Promise<void> => {
      logger.info(`${signal} received. Starting graceful shutdown...`);
      
      // Force shutdown after 3 seconds if not completed
      const forceShutdownTimer = setTimeout(() => {
        logger.warn('Forced shutdown after timeout');
        process.exit(0);
      }, 3000);

      try {
        // Закрываем HTTP сервер
        await new Promise<void>((resolve) => {
          server.close(() => {
            logger.info('HTTP server closed');
            resolve();
          });
        });

        // Закрываем пул базы данных
        await closePool();
        logger.info('Database connections closed');
        
        clearTimeout(forceShutdownTimer);
        process.exit(0);
      } catch (error) {
        logger.error('Error during shutdown:', error);
        clearTimeout(forceShutdownTimer);
        process.exit(1);
      }
    };

    // Handle uncaught exceptions (НЕ падаем, логируем и продолжаем)
    process.on('uncaughtException', (error: Error) => {
      logger.error('Uncaught Exception - Server continues running:', {
        service: 'reshim-backend',
        error: error.message,
        stack: error.stack,
      });
      // Сервер продолжает работать
    });

    // Handle unhandled promise rejections (НЕ падаем, логируем и продолжаем)
    process.on('unhandledRejection', (reason: any) => {
      logger.error('Unhandled Rejection - Server continues running:', {
        service: 'reshim-backend',
        reason: reason?.message || reason,
        stack: reason?.stack,
      });
      // Сервер продолжает работать
    });

    // Handle shutdown signals (ДОЛЖНЫ останавливать сервер)
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Запуск сервера
startServer();

