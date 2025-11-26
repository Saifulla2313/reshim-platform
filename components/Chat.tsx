"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Send, ArrowLeft, MessageCircle } from "lucide-react";
import * as chatApi from "@/lib/api/chat";
import {
  connectSocket,
  disconnectSocket,
  joinConversation,
  leaveConversation,
  onNewMessage,
  offNewMessage,
  onUserTyping,
  offUserTyping,
  onUserStopTyping,
  offUserStopTyping,
  emitTyping,
  emitStopTyping,
} from "@/lib/socket";

interface ChatProps {
  conversationId?: string;
  currentUserId: string;
  accessToken: string;
  onBack?: () => void;
}

export function Chat({ conversationId, currentUserId, accessToken, onBack }: ChatProps) {
  const [conversations, setConversations] = useState<chatApi.Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<chatApi.Conversation | null>(null);
  const [messages, setMessages] = useState<chatApi.Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const socket = connectSocket(accessToken);
    
    return () => {
      disconnectSocket();
    };
  }, [accessToken]);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (conversationId) {
      loadConversation(conversationId);
    }
  }, [conversationId]);

  useEffect(() => {
    if (selectedConversation) {
      joinConversation(selectedConversation.id);
      loadMessages(selectedConversation.id);
      chatApi.markAsRead(selectedConversation.id);

      const handleNewMessage = (message: chatApi.Message) => {
        if (message.conversation_id === selectedConversation.id) {
          setMessages((prev) => [...prev, message]);
          chatApi.markAsRead(selectedConversation.id);
        }
      };

      const handleTyping = (data: { conversationId: string; userId: string }) => {
        if (data.conversationId === selectedConversation.id && data.userId !== currentUserId) {
          setTypingUser(data.userId);
        }
      };

      const handleStopTyping = (data: { conversationId: string; userId: string }) => {
        if (data.conversationId === selectedConversation.id && data.userId !== currentUserId) {
          setTypingUser(null);
        }
      };

      onNewMessage(handleNewMessage);
      onUserTyping(handleTyping);
      onUserStopTyping(handleStopTyping);

      return () => {
        leaveConversation(selectedConversation.id);
        offNewMessage(handleNewMessage);
        offUserTyping(handleTyping);
        offUserStopTyping(handleStopTyping);
      };
    }
  }, [selectedConversation, currentUserId]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const data = await chatApi.getConversations();
      setConversations(data.conversations);
    } catch (error) {
      console.error("Failed to load conversations:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadConversation = async (id: string) => {
    try {
      const conversation = await chatApi.getConversation(id);
      setSelectedConversation(conversation);
    } catch (error) {
      console.error("Failed to load conversation:", error);
    }
  };

  const loadMessages = async (convId: string) => {
    try {
      const msgs = await chatApi.getMessages(convId);
      setMessages(msgs);
    } catch (error) {
      console.error("Failed to load messages:", error);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation || sending) return;

    setSending(true);
    try {
      const message = await chatApi.sendMessage(selectedConversation.id, newMessage.trim());
      setMessages((prev) => [...prev, message]);
      setNewMessage("");
      emitStopTyping(selectedConversation.id);
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setSending(false);
    }
  };

  const handleTyping = () => {
    if (!selectedConversation) return;

    if (!isTyping) {
      setIsTyping(true);
      emitTyping(selectedConversation.id);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      emitStopTyping(selectedConversation.id);
    }, 2000);
  };

  const getOtherUser = (conversation: chatApi.Conversation) => {
    if (conversation.poster_id === currentUserId) {
      return {
        name: conversation.tasker_name,
        avatar: conversation.tasker_avatar,
      };
    }
    return {
      name: conversation.poster_name,
      avatar: conversation.poster_avatar,
    };
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Сегодня";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Вчера";
    }
    return date.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
  };

  if (loading && !selectedConversation) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (selectedConversation) {
    const otherUser = getOtherUser(selectedConversation);

    return (
      <Card className="h-[600px] flex flex-col">
        <CardHeader className="border-b py-3">
          <div className="flex items-center gap-3">
            {onBack && (
              <Button variant="ghost" size="icon" onClick={onBack}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
            )}
            <Avatar className="h-10 w-10">
              <AvatarImage src={otherUser.avatar || undefined} />
              <AvatarFallback>{otherUser.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <CardTitle className="text-base">{otherUser.name}</CardTitle>
              <p className="text-sm text-muted-foreground">{selectedConversation.task_title}</p>
            </div>
          </div>
        </CardHeader>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((message, index) => {
              const isOwnMessage = message.sender_id === currentUserId;
              const showDate =
                index === 0 ||
                formatDate(message.created_at) !== formatDate(messages[index - 1].created_at);

              return (
                <div key={message.id}>
                  {showDate && (
                    <div className="flex justify-center my-4">
                      <Badge variant="secondary" className="text-xs">
                        {formatDate(message.created_at)}
                      </Badge>
                    </div>
                  )}
                  <div className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                        isOwnMessage
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                      <p
                        className={`text-xs mt-1 ${
                          isOwnMessage ? "text-primary-foreground/70" : "text-muted-foreground"
                        }`}
                      >
                        {formatTime(message.created_at)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
            {typingUser && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-2xl px-4 py-2">
                  <p className="text-sm text-muted-foreground">Печатает...</p>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        <CardContent className="border-t p-3">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                handleTyping();
              }}
              placeholder="Введите сообщение..."
              disabled={sending}
              className="flex-1"
            />
            <Button type="submit" disabled={!newMessage.trim() || sending} size="icon">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          Сообщения
        </CardTitle>
      </CardHeader>
      <CardContent>
        {conversations.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>У вас пока нет сообщений</p>
            <p className="text-sm mt-2">Откликнитесь на задачу, чтобы начать общение</p>
          </div>
        ) : (
          <div className="space-y-2">
            {conversations.map((conversation) => {
              const otherUser = getOtherUser(conversation);
              return (
                <div
                  key={conversation.id}
                  onClick={() => setSelectedConversation(conversation)}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted cursor-pointer transition-colors"
                >
                  <Avatar>
                    <AvatarImage src={otherUser.avatar || undefined} />
                    <AvatarFallback>{otherUser.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium truncate">{otherUser.name}</p>
                      {conversation.last_message_at && (
                        <span className="text-xs text-muted-foreground">
                          {formatTime(conversation.last_message_at)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {conversation.task_title}
                    </p>
                  </div>
                  {conversation.unread_count > 0 && (
                    <Badge className="ml-2">{conversation.unread_count}</Badge>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
