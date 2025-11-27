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
          avatar_url: {
            type: 'string',
            nullable: true,
          },
          bio: {
            type: 'string',
            nullable: true,
          },
          location: {
            type: 'string',
            nullable: true,
          },
          phone: {
            type: 'string',
            nullable: true,
          },
          rating: {
            type: 'number',
            example: 4.8,
          },
          reviews_count: {
            type: 'integer',
            example: 15,
          },
          completed_tasks: {
            type: 'integer',
            example: 23,
          },
          has_completed_onboarding: {
            type: 'boolean',
          },
          created_at: {
            type: 'string',
            format: 'date-time',
          },
        },
      },
      Task: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
          },
          title: {
            type: 'string',
            example: 'Разработать веб-сайт',
          },
          description: {
            type: 'string',
          },
          category_id: {
            type: 'string',
            format: 'uuid',
          },
          category_name: {
            type: 'string',
            example: 'IT и разработка',
          },
          poster_id: {
            type: 'string',
            format: 'uuid',
          },
          poster_name: {
            type: 'string',
          },
          poster_avatar: {
            type: 'string',
            nullable: true,
          },
          poster_rating: {
            type: 'number',
          },
          assigned_tasker_id: {
            type: 'string',
            format: 'uuid',
            nullable: true,
          },
          budget_type: {
            type: 'string',
            enum: ['negotiable', 'fixed', 'hourly'],
            description: 'Тип бюджета: договорной, фиксированный или почасовой',
          },
          budget_min: {
            type: 'number',
            nullable: true,
            example: 10000,
          },
          budget_max: {
            type: 'number',
            nullable: true,
            example: 50000,
          },
          hourly_rate: {
            type: 'number',
            nullable: true,
            description: 'Почасовая ставка (для budget_type=hourly)',
          },
          deadline: {
            type: 'string',
            format: 'date',
            nullable: true,
          },
          location: {
            type: 'string',
            nullable: true,
            example: 'Москва',
          },
          status: {
            type: 'string',
            enum: ['open', 'in_progress', 'completed', 'cancelled'],
          },
          offers_count: {
            type: 'integer',
            example: 5,
          },
          created_at: {
            type: 'string',
            format: 'date-time',
          },
          updated_at: {
            type: 'string',
            format: 'date-time',
          },
        },
      },
      Offer: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
          },
          task_id: {
            type: 'string',
            format: 'uuid',
          },
          tasker_id: {
            type: 'string',
            format: 'uuid',
          },
          tasker_name: {
            type: 'string',
          },
          tasker_avatar: {
            type: 'string',
            nullable: true,
          },
          tasker_rating: {
            type: 'number',
            example: 4.8,
          },
          tasker_reviews_count: {
            type: 'integer',
          },
          tasker_completed_tasks: {
            type: 'integer',
          },
          price: {
            type: 'number',
            description: 'Предложенная цена',
            example: 15000,
          },
          description: {
            type: 'string',
            description: 'Сообщение от исполнителя',
          },
          estimated_time: {
            type: 'string',
            nullable: true,
            example: '3 дня',
          },
          status: {
            type: 'string',
            enum: ['pending', 'accepted', 'rejected'],
          },
          rejection_reason: {
            type: 'string',
            nullable: true,
          },
          created_at: {
            type: 'string',
            format: 'date-time',
          },
          accepted_at: {
            type: 'string',
            format: 'date-time',
            nullable: true,
          },
          rejected_at: {
            type: 'string',
            format: 'date-time',
            nullable: true,
          },
        },
      },
      Review: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
          },
          task_id: {
            type: 'string',
            format: 'uuid',
          },
          reviewer_id: {
            type: 'string',
            format: 'uuid',
          },
          reviewer_name: {
            type: 'string',
          },
          reviewed_user_id: {
            type: 'string',
            format: 'uuid',
          },
          rating: {
            type: 'integer',
            minimum: 1,
            maximum: 5,
          },
          comment: {
            type: 'string',
          },
          created_at: {
            type: 'string',
            format: 'date-time',
          },
        },
      },
      Category: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
          },
          name: {
            type: 'string',
            example: 'IT и разработка',
          },
          description: {
            type: 'string',
          },
          icon: {
            type: 'string',
            nullable: true,
          },
        },
      },
      Notification: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
          },
          user_id: {
            type: 'string',
            format: 'uuid',
          },
          type: {
            type: 'string',
            enum: ['new_offer', 'offer_accepted', 'offer_rejected', 'new_message', 'task_completed', 'new_review'],
          },
          title: {
            type: 'string',
          },
          message: {
            type: 'string',
          },
          data: {
            type: 'object',
            description: 'Дополнительные данные (task_id, offer_id и т.д.)',
          },
          is_read: {
            type: 'boolean',
          },
          created_at: {
            type: 'string',
            format: 'date-time',
          },
        },
      },
      Pagination: {
        type: 'object',
        properties: {
          page: {
            type: 'integer',
            example: 1,
          },
          limit: {
            type: 'integer',
            example: 10,
          },
          total: {
            type: 'integer',
            example: 100,
          },
          totalPages: {
            type: 'integer',
            example: 10,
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
    {
      name: 'Storage',
      description: 'Загрузка файлов в Object Storage',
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
