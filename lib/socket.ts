import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const getSocket = (): Socket | null => socket;

export const connectSocket = (token: string): Socket => {
  if (socket?.connected) {
    return socket;
  }

  const backendUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:8000';

  socket = io(backendUrl, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on('connect', () => {
    console.log('Socket connected');
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error.message);
  });

  return socket;
};

export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinConversation = (conversationId: string): void => {
  socket?.emit('join_conversation', conversationId);
};

export const leaveConversation = (conversationId: string): void => {
  socket?.emit('leave_conversation', conversationId);
};

export const emitTyping = (conversationId: string): void => {
  socket?.emit('typing', conversationId);
};

export const emitStopTyping = (conversationId: string): void => {
  socket?.emit('stop_typing', conversationId);
};

export const onNewMessage = (callback: (message: any) => void): void => {
  socket?.on('new_message', callback);
};

export const offNewMessage = (callback: (message: any) => void): void => {
  socket?.off('new_message', callback);
};

export const onUserTyping = (callback: (data: { conversationId: string; userId: string }) => void): void => {
  socket?.on('user_typing', callback);
};

export const offUserTyping = (callback: (data: { conversationId: string; userId: string }) => void): void => {
  socket?.off('user_typing', callback);
};

export const onUserStopTyping = (callback: (data: { conversationId: string; userId: string }) => void): void => {
  socket?.on('user_stop_typing', callback);
};

export const offUserStopTyping = (callback: (data: { conversationId: string; userId: string }) => void): void => {
  socket?.off('user_stop_typing', callback);
};

export const onMessagesRead = (callback: (data: { conversationId: string; readBy: string }) => void): void => {
  socket?.on('messages_read', callback);
};

export const offMessagesRead = (callback: (data: { conversationId: string; readBy: string }) => void): void => {
  socket?.off('messages_read', callback);
};

export const onNewMessageNotification = (callback: (data: { conversationId: string; message: any }) => void): void => {
  socket?.on('new_message_notification', callback);
};

export const offNewMessageNotification = (callback: (data: { conversationId: string; message: any }) => void): void => {
  socket?.off('new_message_notification', callback);
};
