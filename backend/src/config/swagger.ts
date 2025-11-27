/**
 * Конфигурация Swagger API документации
 */

import swaggerJSDoc from 'swagger-jsdoc';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Reshim API',
    version: '1.0.0',
    description: 'API документация для платформы Reshim - маркетплейс услуг и задач',
    contact: {
      name: 'Reshim Support',
      email: 'support@reshim.ru',
    },
  },
  servers: [
    {
      url: 'http://localhost:8000/api/v1',
      description: 'Development сервер',
    },
    {
      url: 'https://api.reshim.ru/api/v1',
      description: 'Production сервер',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT access токен (15 минут)',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: false,
          },
          message: {
            type: 'string',
            example: 'Описание ошибки',
          },
          error: {
            type: 'string',
            example: 'Детали ошибки',
          },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
          },
          name: {
            type: 'string',
          },
          email: {
            type: 'string',
            format: 'email',
          },
          role: {
            type: 'string',
            enum: ['poster', 'tasker', 'both', null],
            nullable: true,
          },
          avatar: {
            type: 'string',
            nullable: true,
          },
          rating: {
            type: 'number',
          },
          reviewsCount: {
            type: 'integer',
          },
          completedTasks: {
            type: 'integer',
          },
          hasCompletedOnboarding: {
            type: 'boolean',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
          },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: true,
          },
          message: {
            type: 'string',
          },
          data: {
            type: 'object',
            properties: {
              user: {
                $ref: '#/components/schemas/User',
              },
              accessToken: {
                type: 'string',
                description: 'JWT токен (15 минут)',
              },
              refreshToken: {
                type: 'string',
                description: 'Refresh токен (7 дней)',
              },
              expiresIn: {
                type: 'integer',
                example: 900,
                description: 'Время жизни access токена в секундах',
              },
            },
          },
        },
      },
      TokenResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: true,
          },
          message: {
            type: 'string',
          },
          data: {
            type: 'object',
            properties: {
              accessToken: {
                type: 'string',
              },
              refreshToken: {
                type: 'string',
              },
              expiresIn: {
                type: 'integer',
                example: 900,
              },
            },
          },
        },
      },
    },
  },
  security: [
    {
      bearerAuth: [],
    },
  ],
  tags: [
    {
      name: 'Authentication',
      description: 'Аутентификация и авторизация пользователей',
    },
    {
      name: 'Tasks',
      description: 'Управление задачами',
    },
    {
      name: 'Categories',
      description: 'Категории задач',
    },
    {
      name: 'Offers',
      description: 'Предложения на выполнение задач',
    },
    {
      name: 'Reviews',
      description: 'Отзывы и рейтинги',
    },
    {
      name: 'Users',
      description: 'Управление пользователями',
    },
    {
      name: 'Notifications',
      description: 'Уведомления пользователя',
    },
    {
      name: 'Chat',
      description: 'Чат и переписки',
    },
  ],
};

const options = {
  swaggerDefinition,
  apis: [
    './src/routes/**/*.ts',
    './dist/routes/**/*.js',
  ],
};

export const swaggerSpec = swaggerJSDoc(options);
