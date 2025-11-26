import { get, post, ApiResponse } from './client';

export interface Conversation {
  id: string;
  task_id: string;
  offer_id: string | null;
  poster_id: string;
  tasker_id: string;
  status: 'open' | 'read_only' | 'blocked';
  last_message_at: string | null;
  created_at: string;
  updated_at: string;
  task_title: string;
  poster_name: string;
  tasker_name: string;
  poster_avatar: string | null;
  tasker_avatar: string | null;
  unread_count: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
  sender_name: string;
  sender_avatar: string | null;
}

export interface ConversationsResponse {
  conversations: Conversation[];
  total: number;
}

export const startConversation = async (taskId: string, taskerId: string): Promise<Conversation> => {
  const response = await post<ApiResponse<Conversation>>(`/tasks/${taskId}/conversations`, { taskerId });
  return response.data;
};

export const getConversations = async (page: number = 1, limit: number = 20): Promise<ConversationsResponse> => {
  const response = await get<ApiResponse<ConversationsResponse>>(`/conversations?page=${page}&limit=${limit}`);
  return response.data;
};

export const getConversation = async (conversationId: string): Promise<Conversation> => {
  const response = await get<ApiResponse<Conversation>>(`/conversations/${conversationId}`);
  return response.data;
};

export const getMessages = async (conversationId: string, page: number = 1, limit: number = 50): Promise<Message[]> => {
  const response = await get<ApiResponse<Message[]>>(`/conversations/${conversationId}/messages?page=${page}&limit=${limit}`);
  return response.data;
};

export const sendMessage = async (conversationId: string, content: string): Promise<Message> => {
  const response = await post<ApiResponse<Message>>(`/conversations/${conversationId}/messages`, { content });
  return response.data;
};

export const markAsRead = async (conversationId: string): Promise<void> => {
  await post<ApiResponse<void>>(`/conversations/${conversationId}/read`);
};

export const getUnreadCount = async (): Promise<number> => {
  const response = await get<ApiResponse<{ unreadCount: number }>>('/conversations/unread');
  return response.data.unreadCount;
};
