"use client";

import { useEffect, useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { ArrowLeft, MessageCircle, Clock } from "lucide-react";
import * as chatApi from "@/lib/api/chat";
import { useApp } from "@/context/AppContext";

interface Conversation {
  id: string;
  task_id: string;
  task_title: string;
  poster_id: string;
  poster_name: string;
  poster_avatar: string | null;
  tasker_id: string;
  tasker_name: string;
  tasker_avatar: string | null;
  unread_count: number;
  last_message_at: string | null;
  created_at: string;
}

interface ConversationListProps {
  onBack?: () => void;
  onConversationClick?: (conversationId: string) => void;
}

export function ConversationList({ onBack, onConversationClick }: ConversationListProps) {
  const { user } = useApp();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    loadConversations();
  }, [page]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await chatApi.getConversations(page, 20);
      setConversations(data.conversations);
      setTotal(data.total);
    } catch (err: any) {
      setError(err.response?.data?.message || "Ошибка загрузки переписок");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Нет сообщений";
    
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (hours < 1) return "Только что";
    if (hours < 24) return `${hours}ч назад`;
    if (days < 7) return `${days}д назад`;
    
    return date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "short",
    });
  };

  const getOtherUser = (conversation: Conversation) => {
    if (user?.id === conversation.poster_id) {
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Загрузка переписок...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card className="p-6 max-w-md">
          <p className="text-destructive">{error}</p>
          <Button onClick={loadConversations} className="mt-4">
            Попробовать снова
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Шапка */}
      <div className="border-b p-4 flex items-center gap-4 bg-card">
        {onBack && (
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Мои переписки</h1>
          <p className="text-sm text-muted-foreground">
            {total} {total === 1 ? "переписка" : total < 5 ? "переписки" : "переписок"}
          </p>
        </div>
      </div>

      {/* Список переписок */}
      <ScrollArea className="flex-1">
        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <MessageCircle className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Нет переписок</h2>
            <p className="text-muted-foreground max-w-md">
              Откликнитесь на задачу, чтобы начать общение с заказчиком или исполнителем
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {conversations.map((conversation) => {
              const otherUser = getOtherUser(conversation);
              
              return (
                <div
                  key={conversation.id}
                  onClick={() => onConversationClick?.(conversation.id)}
                  className="p-4 hover:bg-accent cursor-pointer transition-colors"
                >
                  <div className="flex items-start gap-4">
                    {/* Аватар */}
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        {otherUser.avatar ? (
                          <img
                            src={otherUser.avatar}
                            alt={otherUser.name}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <span className="text-lg font-semibold text-primary">
                            {otherUser.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      {conversation.unread_count > 0 && (
                        <div className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                          {conversation.unread_count > 9 ? "9+" : conversation.unread_count}
                        </div>
                      )}
                    </div>

                    {/* Информация */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold truncate">{otherUser.name}</h3>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {formatDate(conversation.last_message_at)}
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground truncate mb-1">
                        {conversation.task_title}
                      </p>
                      
                      {conversation.unread_count > 0 && (
                        <p className="text-xs font-medium text-primary">
                          {conversation.unread_count} новых сообщений
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>

      {/* Пагинация */}
      {total > 20 && (
        <div className="border-t p-4 flex items-center justify-between bg-card">
          <Button
            variant="outline"
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
          >
            Назад
          </Button>
          <span className="text-sm text-muted-foreground">
            Страница {page} из {Math.ceil(total / 20)}
          </span>
          <Button
            variant="outline"
            disabled={page >= Math.ceil(total / 20)}
            onClick={() => setPage(p => p + 1)}
          >
            Далее
          </Button>
        </div>
      )}
    </div>
  );
}
