"use client";
import { useRouter } from "next/navigation";
import { TaskList } from "@/components/TaskList";
import { useApp } from "@/context/AppContext";

export default function TaskListPage() {
  const router = useRouter();
  const { selectedCategory, setSelectedTaskId, searchQuery, setSearchQuery } = useApp();

  const handleTaskClick = (taskId: string) => {
    setSelectedTaskId(taskId);
    router.push(`/task-detail/${taskId}`);
  };

  const handleBack = () => {
    setSearchQuery("");
    router.push("/home");
  };

  return (
    <TaskList
      categoryId={searchQuery ? undefined : selectedCategory?.id}
      categoryName={searchQuery ? `Поиск: ${searchQuery}` : selectedCategory?.name}
      onBack={handleBack}
      onTaskClick={handleTaskClick}
      initialSearch={searchQuery}
    />
  );
}
