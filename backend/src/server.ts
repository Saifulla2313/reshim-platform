/**
 * Точка входа в приложение
 */

import app from './app';
import { appConfig } from './config/app';
import { testConnection, closePool } from './config/database';
import logger from './utils/logger';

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

    // Запуск сервера
    const server = app.listen(appConfig.port, () => {
      logger.info(`🚀 Server is running on port ${appConfig.port}`);
      logger.info(`📝 Environment: ${appConfig.env}`);
      logger.info(`🔗 API Base URL: http://localhost:${appConfig.port}/api/${appConfig.apiVersion}`);
      logger.info(`💚 Health Check: http://localhost:${appConfig.port}/health`);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string): Promise<void> => {
      logger.info(`${signal} received. Starting graceful shutdown...`);
      
      server.close(async () => {
        logger.info('HTTP server closed');
        
        try {
          await closePool();
          logger.info('Database connections closed');
          process.exit(0);
        } catch (error) {
          logger.error('Error during shutdown:', error);
          process.exit(1);
        }
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error: Error) => {
      logger.error('Uncaught Exception:', error);
      gracefulShutdown('uncaughtException');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason: any) => {
      logger.error('Unhandled Rejection:', reason);
      gracefulShutdown('unhandledRejection');
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Запуск сервера
startServer();

