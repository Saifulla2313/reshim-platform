import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { verifyToken } from '../utils/jwt';
import { conversationRepository } from '../repositories/conversation.repository';
import logger from '../utils/logger';

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

const userSockets = new Map<string, Set<string>>();

let io: Server;

export const initializeSocket = (httpServer: HttpServer): Server => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || '*',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return next(new Error('Токен не предоставлен'));
      }

      const payload = verifyToken(token);
      if (!payload) {
        return next(new Error('Недействительный токен'));
      }

      socket.userId = payload.userId;
      next();
    } catch (error) {
      next(new Error('Ошибка аутентификации'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    const userId = socket.userId!;
    
    logger.info(`Пользователь подключился: ${userId}`);

    if (!userSockets.has(userId)) {
      userSockets.set(userId, new Set());
    }
    userSockets.get(userId)!.add(socket.id);

    socket.join(`user:${userId}`);

    socket.on('join_conversation', async (conversationId: string) => {
      try {
        const isParticipant = await conversationRepository.isParticipant(conversationId, userId);
        if (isParticipant) {
          socket.join(`conversation:${conversationId}`);
          logger.debug(`Пользователь ${userId} присоединился к разговору ${conversationId}`);
        }
      } catch (error) {
        logger.error('Ошибка присоединения к разговору', { error, userId, conversationId });
      }
    });

    socket.on('leave_conversation', (conversationId: string) => {
      socket.leave(`conversation:${conversationId}`);
      logger.debug(`Пользователь ${userId} покинул разговор ${conversationId}`);
    });

    socket.on('typing', async (conversationId: string) => {
      try {
        const isParticipant = await conversationRepository.isParticipant(conversationId, userId);
        if (isParticipant) {
          socket.to(`conversation:${conversationId}`).emit('user_typing', {
            conversationId,
            userId,
          });
        }
      } catch (error) {
        logger.error('Ошибка отправки статуса печати', { error });
      }
    });

    socket.on('stop_typing', async (conversationId: string) => {
      try {
        const isParticipant = await conversationRepository.isParticipant(conversationId, userId);
        if (isParticipant) {
          socket.to(`conversation:${conversationId}`).emit('user_stop_typing', {
            conversationId,
            userId,
          });
        }
      } catch (error) {
        logger.error('Ошибка отправки статуса печати', { error });
      }
    });

    socket.on('disconnect', () => {
      logger.info(`Пользователь отключился: ${userId}`);
      
      const sockets = userSockets.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          userSockets.delete(userId);
          io.emit('user_offline', { userId });
        }
      }
    });

    socket.emit('connected', { userId });
    io.emit('user_online', { userId });
  });

  return io;
};

export const getIO = (): Server => {
  if (!io) {
    throw new Error('Socket.io не инициализирован');
  }
  return io;
};

export const emitNewMessage = (conversationId: string, message: any, recipientId: string) => {
  if (io) {
    io.to(`conversation:${conversationId}`).emit('new_message', message);
    io.to(`user:${recipientId}`).emit('new_message_notification', {
      conversationId,
      message,
    });
  }
};

export const emitMessageRead = (conversationId: string, userId: string) => {
  if (io) {
    io.to(`conversation:${conversationId}`).emit('messages_read', {
      conversationId,
      readBy: userId,
    });
  }
};

export const isUserOnline = (userId: string): boolean => {
  return userSockets.has(userId) && userSockets.get(userId)!.size > 0;
};

export const getOnlineUsers = (): string[] => {
  return Array.from(userSockets.keys());
};
