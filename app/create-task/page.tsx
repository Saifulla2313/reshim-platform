"use client";
import { useRouter } from "next/navigation";
import { CreateTask } from "@/components/CreateTask";
import { tasksApi } from "@/lib/api";
import { useState } from "react";

export default function CreateTaskPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitTask = async (taskData: any) => {
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);

      const budgetType = taskData.budgetType || 'negotiable';
      const budgetValue = taskData.budgetAmount;
      const budget = (budgetValue && !isNaN(budgetValue)) ? budgetValue : null;
      
      const requestData: any = {
        category_id: taskData.category,
        title: taskData.title,
        description: taskData.description,
        budget_type: budgetType,
        location: taskData.location || undefined,
        deadline: taskData.deadline ? taskData.deadline.toISOString() : undefined,
      };

      if (budgetType === 'fixed' && budget !== null) {
        requestData.budget_min = budget;
        requestData.budget_max = budget;
      } else if (budgetType === 'hourly' && budget !== null) {
        requestData.hourly_rate = budget;
      }
      
      console.log("Отправляю данные:", requestData);

      const response = await tasksApi.createTask(requestData);

      if (response.success) {
        alert("Задача успешно создана!");
        router.push(`/task-detail/${response.data.id}`);
      }
    } catch (error: any) {
      console.error("Ошибка создания задачи:", error);
      const errorMessage = error.error || "Ошибка при создании задачи";
      alert(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <CreateTask
      onBack={() => router.push("/home")}
      onSubmit={handleSubmitTask}
    />
  );
}
