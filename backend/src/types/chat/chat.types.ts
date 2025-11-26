export interface Conversation {
  id: string;
  task_id: string;
  offer_id: string | null;
  poster_id: string;
  tasker_id: string;
  status: 'open' | 'read_only' | 'blocked';
  last_message_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface ConversationWithDetails extends Conversation {
  task_title: string;
  poster_name: string;
  tasker_name: string;
  poster_avatar: string | null;
  tasker_avatar: string | null;
  unread_count: number;
  last_message?: Message;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: Date;
}

export interface MessageWithSender extends Message {
  sender_name: string;
  sender_avatar: string | null;
}

export interface ConversationReadStatus {
  conversation_id: string;
  user_id: string;
  last_read_message_id: string | null;
  last_read_at: Date;
}

export interface CreateConversationDto {
  task_id: string;
  tasker_id: string;
}

export interface SendMessageDto {
  conversation_id: string;
  content: string;
}

export interface SocketEvents {
  NEW_MESSAGE: 'new_message';
  MESSAGE_READ: 'message_read';
  TYPING: 'typing';
  STOP_TYPING: 'stop_typing';
  USER_ONLINE: 'user_online';
  USER_OFFLINE: 'user_offline';
  JOIN_CONVERSATION: 'join_conversation';
  LEAVE_CONVERSATION: 'leave_conversation';
}
