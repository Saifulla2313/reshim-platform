import { Response, NextFunction } from 'express';
import { chatService } from '../../services/chat/chat.service';
import { sendSuccess } from '../../utils/response';
import { AuthenticatedRequest } from '../../types/auth/auth.request.dto';
import { ConversationWithDetails } from '../../types/chat/chat.types';

function transformConversation(conv: ConversationWithDetails, userId: string) {
  const isPoster = conv.poster_id === userId;
  return {
    id: conv.id,
    task_id: conv.task_id,
    task_title: conv.task_title,
    other_user_id: isPoster ? conv.tasker_id : conv.poster_id,
    other_user_name: isPoster ? conv.tasker_name : conv.poster_name,
    other_user_avatar: isPoster ? conv.tasker_avatar : conv.poster_avatar,
    last_message: conv.last_message?.content,
    last_message_at: conv.last_message_at,
    unread_count: conv.unread_count,
    status: conv.status,
    created_at: conv.created_at,
  };
}

export class ChatController {
  async startConversation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { taskId } = req.params;
      const { taskerId } = req.body;
      const userId = req.user!.id;

      const conversation = await chatService.startConversation(taskId, taskerId, userId);
      
      sendSuccess(res, transformConversation(conversation, userId), 'Разговор создан', 201);
    } catch (error) {
      next(error);
    }
  }

  async getConversation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { conversationId } = req.params;
      const userId = req.user!.id;

      const conversation = await chatService.getConversation(conversationId, userId);
      
      sendSuccess(res, transformConversation(conversation, userId));
    } catch (error) {
      next(error);
    }
  }

  async getUserConversations(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const result = await chatService.getUserConversations(userId, page, limit);
      
      const transformedConversations = result.conversations.map(conv => 
        transformConversation(conv, userId)
      );
      
      sendSuccess(res, transformedConversations);
    } catch (error) {
      next(error);
    }
  }

  async sendMessage(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { conversationId } = req.params;
      const { content } = req.body;
      const userId = req.user!.id;

      const message = await chatService.sendMessage(conversationId, userId, content);
      
      sendSuccess(res, message, 'Сообщение отправлено', 201);
    } catch (error) {
      next(error);
    }
  }

  async getMessages(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { conversationId } = req.params;
      const userId = req.user!.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;

      const messages = await chatService.getMessages(conversationId, userId, page, limit);
      
      sendSuccess(res, messages);
    } catch (error) {
      next(error);
    }
  }

  async markAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { conversationId } = req.params;
      const userId = req.user!.id;

      await chatService.markAsRead(conversationId, userId);
      
      sendSuccess(res, null, 'Сообщения отмечены как прочитанные');
    } catch (error) {
      next(error);
    }
  }

  async getUnreadCount(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;

      const count = await chatService.getUnreadCount(userId);
      
      sendSuccess(res, { unreadCount: count });
    } catch (error) {
      next(error);
    }
  }
}

export const chatController = new ChatController();
