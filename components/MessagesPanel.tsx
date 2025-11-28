'use client'
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp, ChevronDown, Plus, MessageCircle, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import Cookies from 'js-cookie';
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1";

interface Conversation {
  id: string;
  task_id: string;
  task_title: string;
  other_user_id: string;
  other_user_name: string;
  other_user_avatar?: string;
  last_message?: string;
  last_message_at?: string;
  unread_count: number;
}

export default function MessagesPanel() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);
  const [unreadTotal, setUnreadTotal] = useState(0);
  const router = useRouter();

  const fetchConversations = async () => {
    const token = Cookies.get('access');
    if (!token) return;

    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/chat/conversations`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setConversations(data.data || []);
        }
      }
    } catch (err) {
      console.error("Ошибка загрузки диалогов:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    const token = Cookies.get('access');
    if (!token) return;

    try {
      const response = await fetch(`${BASE_URL}/chat/conversations/unread`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUnreadTotal(data.data?.unread_count || 0);
        }
      }
    } catch (err) {
      console.error("Ошибка загрузки непрочитанных:", err);
    }
  };

  useEffect(() => {
    if (open) {
      fetchConversations();
    }
  }, [open]);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (dateString?: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return date.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
    } else if (days === 1) {
      return "Вчера";
    } else if (days < 7) {
      return date.toLocaleDateString("ru-RU", { weekday: "short" });
    } else {
      return date.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
    }
  };

  if (pathname === "/" || pathname === "/login" || pathname === "/register") return null;

  return (
    <div className="fixed flex flex-col items-end gap-6 bottom-0 right-4 z-50">
       {pathname !== "/create-task" && <div className="">
            <Button
            onClick={() => router.push("/create-task")}
            size="lg"
            className="h-14 px-6 bg-blue-600 hover:bg-blue-700 shadow-xl rounded-full flex items-center gap-2"
            >
            <Plus className="h-5 w-5" />
            Создать задачу
            </Button>
        </div>}
        <motion.div
            initial={false}
            animate={{ height: open ? "50vh" : "48px", width: open ? "320px" : "280px" }}
            className="bg-white border-blue-600 border border-b-0 shadow-xl rounded-tl-2xl rounded-tr-2xl overflow-hidden flex flex-col"
        >
            <div
                className="flex items-center justify-between px-4 h-12 bg-gray-100 cursor-pointer select-none"
                onClick={() => setOpen(!open)}
            >
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-700">Сообщения</span>
                    {unreadTotal > 0 && (
                        <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                            {unreadTotal}
                        </span>
                    )}
                </div>
                {open ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
            </div>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex-1 overflow-y-auto"
                    >
                        {loading ? (
                            <div className="flex items-center justify-center h-full">
                                <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                            </div>
                        ) : conversations.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-500 p-4">
                                <MessageCircle className="h-10 w-10 mb-2 text-gray-300" />
                                <p className="text-sm text-center">Нет активных диалогов</p>
                                <p className="text-xs text-center mt-1">
                                    Сообщения появятся, когда вы начнёте обсуждать задачи
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y">
                                {conversations.map((conv) => (
                                    <div
                                        key={conv.id}
                                        className="p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                                        onClick={() => router.push(`/messages/${conv.id}`)}
                                    >
                                        <div className="flex items-start gap-3">
                                            <Avatar className="h-10 w-10">
                                                <AvatarImage src={conv.other_user_avatar} />
                                                <AvatarFallback className="bg-blue-100 text-blue-600 text-sm">
                                                    {conv.other_user_name?.charAt(0).toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-medium text-sm truncate">
                                                        {conv.other_user_name}
                                                    </span>
                                                    <span className="text-xs text-gray-400 flex-shrink-0">
                                                        {formatTime(conv.last_message_at)}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-500 truncate mt-0.5">
                                                    {conv.task_title}
                                                </p>
                                                {conv.last_message && (
                                                    <p className={`text-sm truncate mt-1 ${conv.unread_count > 0 ? 'font-medium text-gray-900' : 'text-gray-600'}`}>
                                                        {conv.last_message}
                                                    </p>
                                                )}
                                            </div>
                                            {conv.unread_count > 0 && (
                                                <span className="bg-blue-600 text-white text-xs px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                                                    {conv.unread_count}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    </div>
  );
}
