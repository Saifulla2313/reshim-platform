import { conversationRepository, messageRepository } from '../../repositories/conversation.repository';
import { TaskRepository } from '../../repositories/task.repository';
import { OfferRepository } from '../../repositories/offer.repository';
import { ConversationWithDetails, MessageWithSender } from '../../types/chat/chat.types';
import { AppError } from '../../utils/errors';
import { emitNewMessage, emitMessageRead } from '../../socket/socket';

export class ChatService {
  async startConversation(taskId: string, taskerId: string, userId: string): Promise<ConversationWithDetails> {
    const task = await TaskRepository.findById(taskId);
    if (!task) {
      throw new AppError('Задача не найдена', 404);
    }

    const isTaskOwner = task.poster_id === userId;
    const isTasker = taskerId === userId;

    if (!isTaskOwner && !isTasker) {
      throw new AppError('Вы не можете начать этот разговор', 403);
    }

    const offer = await OfferRepository.findByTaskAndTasker(taskId, taskerId);
    if (!offer) {
      throw new AppError('Сначала нужно откликнуться на задачу', 400);
    }

    let conversation = await conversationRepository.findByTaskAndTasker(taskId, taskerId);
    
    if (!conversation) {
      conversation = await conversationRepository.create(
        taskId,
        task.poster_id,
        taskerId,
        offer.id
      );
    }

    const details = await conversationRepository.getConversationWithDetails(conversation.id, userId);
    if (!details) {
      throw new AppError('Ошибка создания разговора', 500);
    }

    return details;
  }

  async getConversation(conversationId: string, userId: string): Promise<ConversationWithDetails> {
    const conversation = await conversationRepository.getConversationWithDetails(conversationId, userId);
    if (!conversation) {
      throw new AppError('Разговор не найден', 404);
    }
    return conversation;
  }

  async getUserConversations(userId: string, page: number = 1, limit: number = 20): Promise<{
    conversations: ConversationWithDetails[];
    total: number;
  }> {
    const offset = (page - 1) * limit;
    const conversations = await conversationRepository.findUserConversations(userId, limit, offset);
    const total = await conversationRepository.getTotalConversationsCount(userId);
    
    return { conversations, total };
  }

  async sendMessage(conversationId: string, senderId: string, content: string): Promise<MessageWithSender> {
    const isParticipant = await conversationRepository.isParticipant(conversationId, senderId);
    if (!isParticipant) {
      throw new AppError('Вы не участник этого разговора', 403);
    }

    const conversation = await conversationRepository.findById(conversationId);
    if (!conversation) {
      throw new AppError('Разговор не найден', 404);
    }

    if (conversation.status === 'blocked') {
      throw new AppError('Разговор заблокирован', 403);
    }

    if (conversation.status === 'read_only') {
      throw new AppError('Разговор доступен только для чтения', 403);
    }

    const trimmedContent = content.trim();
    if (!trimmedContent) {
      throw new AppError('Сообщение не может быть пустым', 400);
    }

    if (trimmedContent.length > 5000) {
      throw new AppError('Сообщение слишком длинное (максимум 5000 символов)', 400);
    }

    await messageRepository.create(conversationId, senderId, trimmedContent);
    
    const messages = await messageRepository.findByConversation(conversationId, 1, 0);
    const newMessage = messages[messages.length - 1];
    
    const recipientId = conversation.poster_id === senderId ? conversation.tasker_id : conversation.poster_id;
    emitNewMessage(conversationId, newMessage, recipientId);
    
    return newMessage;
  }

  async getMessages(conversationId: string, userId: string, page: number = 1, limit: number = 50): Promise<MessageWithSender[]> {
    const isParticipant = await conversationRepository.isParticipant(conversationId, userId);
    if (!isParticipant) {
      throw new AppError('Вы не участник этого разговора', 403);
    }

    const offset = (page - 1) * limit;
    return messageRepository.findByConversation(conversationId, limit, offset);
  }

  async markAsRead(conversationId: string, userId: string): Promise<void> {
    const isParticipant = await conversationRepository.isParticipant(conversationId, userId);
    if (!isParticipant) {
      throw new AppError('Вы не участник этого разговора', 403);
    }

    await messageRepository.markAsRead(conversationId, userId);
    emitMessageRead(conversationId, userId);
  }

  async getUnreadCount(userId: string): Promise<number> {
    return conversationRepository.getTotalUnreadCount(userId);
  }

  async getOtherParticipantId(conversationId: string, userId: string): Promise<string> {
    const conversation = await conversationRepository.findById(conversationId);
    if (!conversation) {
      throw new AppError('Разговор не найден', 404);
    }
    return conversation.poster_id === userId ? conversation.tasker_id : conversation.poster_id;
  }
}

export const chatService = new ChatService();
