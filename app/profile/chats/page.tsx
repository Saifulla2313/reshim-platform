"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ConversationList } from "@/components/ConversationList";
import { useApp } from "@/context/AppContext";

export default function ChatsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useApp();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Загрузка...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <ConversationList
      onBack={() => router.push("/my-profile")}
      onConversationClick={(id: string) => router.push(`/messages?conversationId=${id}`)}
    />
  );
}
