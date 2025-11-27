"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ReviewForm } from "@/components/ReviewForm";

function ReviewFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const taskId = searchParams.get("taskId") || "";
  const offerId = searchParams.get("offerId") || "";
  const taskTitle = searchParams.get("taskTitle") || "Задача";
  const revieweeId = searchParams.get("revieweeId") || "";
  const revieweeName = searchParams.get("revieweeName") || "Пользователь";
  const revieweeRole = (searchParams.get("revieweeRole") as "tasker" | "poster") || "tasker";

  const handleSubmitReview = (rating: number, comment: string) => {
    console.log("Review submitted:", { rating, comment });
    alert("Отзыв успешно опубликован!");
    router.push("/home");
  };

  if (!taskId || !offerId || !revieweeId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Недостаточно данных для отзыва</p>
      </div>
    );
  }

  return (
    <ReviewForm
      taskId={taskId}
      offerId={offerId}
      taskTitle={taskTitle}
      revieweeId={revieweeId}
      revieweeName={revieweeName}
      revieweeRole={revieweeRole}
      onBack={() => router.push("/home")}
      onSubmit={handleSubmitReview}
    />
  );
}

export default function ReviewFormPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">Загрузка...</div>}>
      <ReviewFormContent />
    </Suspense>
  );
}
