"use client";

import { useRouter } from "next/navigation";
import { ConversationList } from "@/components/ConversationList";

export default function ChatsPage() {
  const router = useRouter();

  return (
    <ConversationList
      onBack={() => router.push("/my-profile")}
      onConversationClick={(id: string) => router.push(`/messages?conversationId=${id}`)}
    />
  );
}
