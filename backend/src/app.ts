/**
 * Настройка Express приложения
 */

import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import path from 'path';
import { appConfig } from './config/app';
import { swaggerSpec } from './config/swagger';
import logger from './utils/logger';
import { sendError } from './utils/response';

// Создание Express приложения
const app: Application = express();

// ============================================
// MIDDLEWARE
// ============================================

// Trust proxy (для Replit и других прокси серверов)
app.set('trust proxy', 1);

// Безопасность HTTP заголовков
app.use(helmet());

// CORS
app.use(
  cors({
    origin: appConfig.corsOrigin,
    credentials: true,
  })
);

// Парсинг JSON
app.use(express.json({ limit: '10mb' }));

// Парсинг URL-encoded данных
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Сжатие ответов
app.use(compression());

// HTTP логирование (только в development)
if (appConfig.isDevelopment) {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message: string) => logger.info(message.trim()),
    },
  }));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: appConfig.rateLimitWindowMs,
  max: appConfig.rateLimitMaxRequests,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(`/api/${appConfig.apiVersion}`, limiter);

// ============================================
// HEALTH CHECK
// ============================================

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: appConfig.env,
  });
});

// ============================================
// STATIC FILES
// ============================================

// Раздача загруженных файлов (аватары)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// ============================================
// API ROUTES
// ============================================

// Swagger API Documentation
// @ts-ignore - TypeScript types for swagger-ui-express are not fully compatible
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Reshim API Documentation',
}));

// Swagger JSON endpoint
app.get('/api/docs.json', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// Базовый маршрут
app.get(`/api/${appConfig.apiVersion}`, (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Reshim API',
    version: appConfig.apiVersion,
    documentation: '/api/docs',
  });
});

// Подключение маршрутов
import authRoutes from './routes/auth/auth.routes';
import taskRoutes from './routes/tasks/task.routes';
import offerRoutes from './routes/offers/offer.routes';
import categoryRoutes from './routes/categories.routes';
import userRoutes from './routes/users/user.routes';
import reviewRoutes from './routes/reviews/review.routes';
import notificationRoutes from './routes/notifications/notification.routes';
import chatRoutes from './routes/chat/chat.routes';
import storageRoutes from './routes/storage/storage.routes';
import objectsRoutes from './routes/storage/objects.routes';

app.use(`/api/${appConfig.apiVersion}/auth`, authRoutes);
app.use(`/api/${appConfig.apiVersion}/tasks`, taskRoutes);
app.use(`/api/${appConfig.apiVersion}`, offerRoutes);
app.use(`/api/${appConfig.apiVersion}/categories`, categoryRoutes);
app.use(`/api/${appConfig.apiVersion}/users`, userRoutes);
app.use(`/api/${appConfig.apiVersion}/reviews`, reviewRoutes);
app.use(`/api/${appConfig.apiVersion}/notifications`, notificationRoutes);
app.use(`/api/${appConfig.apiVersion}/chat`, chatRoutes);
app.use(`/api/${appConfig.apiVersion}/storage`, storageRoutes);
app.use('/objects', objectsRoutes);

// ============================================
// ERROR HANDLING
// ============================================

// 404 - Route not found
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl,
  });
});

// Global error handler
app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled error:', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Обработка кастомных операционных ошибок
  if (err.isOperational) {
    return sendError(
      res,
      err.message,
      'An error occurred',
      err.statusCode || 500
    );
  }

  // Обработка неожиданных ошибок
  return sendError(
    res,
    appConfig.isDevelopment ? err.message : 'Internal server error',
    'An error occurred',
    500
  );
});

export default app;

