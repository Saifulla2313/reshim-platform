import { Router } from 'express';
import { chatController } from '../../controllers/chat/chat.controller';
import { authenticate } from '../../middlewares/auth/authenticate.middleware';
import { validateUUID } from '../../middlewares/validation/validate-uuid.middleware';

const router = Router();

router.get('/conversations', authenticate, chatController.getUserConversations);

router.get('/conversations/unread', authenticate, chatController.getUnreadCount);

router.get('/conversations/:conversationId', authenticate, validateUUID('conversationId'), chatController.getConversation);

router.get('/conversations/:conversationId/messages', authenticate, validateUUID('conversationId'), chatController.getMessages);

router.post('/conversations/:conversationId/messages', authenticate, validateUUID('conversationId'), chatController.sendMessage);

router.post('/conversations/:conversationId/read', authenticate, validateUUID('conversationId'), chatController.markAsRead);

router.post('/tasks/:taskId/conversations', authenticate, validateUUID('taskId'), chatController.startConversation);

export default router;
