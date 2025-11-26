import { Response, NextFunction } from 'express';
import { chatService } from '../../services/chat/chat.service';
import { sendSuccess } from '../../utils/response';
import { AuthenticatedRequest } from '../../types/auth/auth.request.dto';

export class ChatController {
  async startConversation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { taskId } = req.params;
      const { taskerId } = req.body;
      const userId = req.user!.id;

      const conversation = await chatService.startConversation(taskId, taskerId, userId);
      
      sendSuccess(res, conversation, 'Разговор создан', 201);
    } catch (error) {
      next(error);
    }
  }

  async getConversation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { conversationId } = req.params;
      const userId = req.user!.id;

      const conversation = await chatService.getConversation(conversationId, userId);
      
      sendSuccess(res, conversation);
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
      
      sendSuccess(res, result);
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
