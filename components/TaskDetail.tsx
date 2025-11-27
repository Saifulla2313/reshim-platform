import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Separator } from "./ui/separator";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { tasksApi, offersApi } from "@/lib/api";
import * as chatApi from "@/lib/api/chat";
import * as usersApi from "@/lib/api/users";
import type { Task, Offer } from "@/lib/api/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  DollarSign,
  Star,
  MessageCircle,
  ExternalLink,
  Send,
  CheckCircle,
  Clock,
  User,
  Loader2
} from "lucide-react";

interface TaskOffer {
  id: string;
  tasker_id: string;
  tasker_name: string;
  tasker_avatar?: string;
  tasker_rating: number;
  tasker_reviews_count: number;
  tasker_completed_tasks: number;
  proposed_price: number;
  message: string;
  created_at: string;
  status: string;
}

interface TaskDetailData {
  id: string;
  title: string;
  description: string;
  budget_min: number;
  budget_max: number;
  budget_type: "fixed" | "range" | "negotiable";
  deadline?: string;
  location?: string;
  status: "open" | "in_progress" | "completed" | "cancelled";
  category_id: string;
  category_name: string;
  created_at: string;
  poster_id: string;
  poster_name: string;
  poster_avatar?: string;
  poster_rating: number;
  poster_reviews_count: number;
  offers: TaskOffer[];
}

interface TaskDetailProps {
  taskId: string;
  currentUserId: string;
  onBack: () => void;
}

export function TaskDetail({ taskId, currentUserId, onBack }: TaskDetailProps) {
  const router = useRouter();
  const [task, setTask] = useState<TaskDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOfferDialogOpen, setIsOfferDialogOpen] = useState(false);
  const [offerPrice, setOfferPrice] = useState("");
  const [offerDescription, setOfferDescription] = useState("");
  const [isSubmittingOffer, setIsSubmittingOffer] = useState(false);
  const [startingChat, setStartingChat] = useState<string | null>(null);
  const [acceptingOffer, setAcceptingOffer] = useState<string | null>(null);

  useEffect(() => {
    const loadTaskData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const taskResponse = await tasksApi.getTaskById(taskId);
        const apiTask = taskResponse.data as Task;
        
        let posterReviewsCount = 0;
        try {
          const userProfile = await usersApi.getUserProfile(apiTask.poster_id);
          if (userProfile.success && userProfile.data) {
            posterReviewsCount = (userProfile.data as any).reviews_count || 0;
          }
        } catch (e) {
          console.log("Could not load poster reviews count");
        }

        const taskData: TaskDetailData = {
          id: apiTask.id,
          title: apiTask.title,
          description: apiTask.description,
          budget_min: apiTask.budget_min || 0,
          budget_max: apiTask.budget_max || 0,
          budget_type: apiTask.budget_min === apiTask.budget_max ? "fixed" : "range",
          deadline: apiTask.deadline,
          location: apiTask.location || "",
          status: apiTask.status,
          category_id: apiTask.category_id,
          category_name: apiTask.category_name || "",
          created_at: apiTask.created_at,
          poster_id: apiTask.poster_id,
          poster_name: apiTask.poster_name || "Пользователь",
          poster_avatar: apiTask.poster_avatar,
          poster_rating: apiTask.poster_rating || 0,
          poster_reviews_count: posterReviewsCount,
          offers: [],
        };

        if (apiTask.poster_id === currentUserId) {
          try {
            const offersData = await offersApi.getTaskOffers(taskId);
            
            taskData.offers = offersData.map((offer: any) => ({
              id: offer.id,
              tasker_id: offer.tasker_id,
              tasker_name: offer.tasker_name || "Исполнитель",
              tasker_avatar: offer.tasker_avatar,
              tasker_rating: offer.tasker_rating || 0,
              tasker_reviews_count: offer.tasker_reviews_count || 0,
              tasker_completed_tasks: offer.tasker_completed_tasks || 0,
              proposed_price: offer.price || offer.proposed_price,
              message: offer.description || offer.message,
              created_at: offer.created_at,
              status: offer.status,
            }));
          } catch (err) {
            console.error("Ошибка загрузки откликов:", err);
          }
        }

        setTask(taskData);
      } catch (err: any) {
        console.error("Ошибка загрузки задачи:", err);
        setError(err.error || "Не удалось загрузить задачу");
      } finally {
        setIsLoading(false);
      }
    };

    loadTaskData();
  }, [taskId, currentUserId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <p className="text-gray-600">{error || "Задача не найдена"}</p>
        <Button onClick={onBack}>Назад</Button>
      </div>
    );
  }

  const isAuthor = task.poster_id === currentUserId;

  const getStatusBadge = (status: TaskDetailData["status"]) => {
    switch (status) {
      case "open":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Открыта</Badge>;
      case "in_progress":
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">В работе</Badge>;
      case "completed":
        return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">Выполнена</Badge>;
      case "cancelled":
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Отменена</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  const formatOfferDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffHours < 1) return "Только что";
    if (diffHours < 24) return `${diffHours} ч. назад`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} дн. назад`;
  };

  const formatPrice = () => {
    if (task.budget_type === "range" && task.budget_min !== task.budget_max) {
      return `₽${task.budget_min.toLocaleString()} - ₽${task.budget_max.toLocaleString()}`;
    }
    return `₽${(task.budget_min || task.budget_max).toLocaleString()}`;
  };

  const handleSubmitOffer = async () => {
    if (!offerPrice || !offerDescription) return;
    
    try {
      setIsSubmittingOffer(true);
      await offersApi.createOffer({
        task_id: taskId,
        proposed_price: parseInt(offerPrice),
        message: offerDescription,
      });
      setIsOfferDialogOpen(false);
      setOfferPrice("");
      setOfferDescription("");
      alert("Отклик отправлен!");
    } catch (error: any) {
      console.error("Ошибка отправки отклика:", error);
      if (error.status === 409) {
        alert("Вы уже откликнулись на эту задачу");
      } else {
        alert(error.error || "Ошибка отправки отклика");
      }
    } finally {
      setIsSubmittingOffer(false);
    }
  };

  const handleStartChat = async (taskerId: string) => {
    try {
      setStartingChat(taskerId);
      await chatApi.startConversation(taskId, taskerId);
      router.push("/messages");
    } catch (error) {
      console.error("Ошибка при начале чата:", error);
      alert("Не удалось начать чат");
    } finally {
      setStartingChat(null);
    }
  };

  const handleAcceptOffer = async (offerId: string) => {
    try {
      setAcceptingOffer(offerId);
      await offersApi.acceptOffer(offerId);
      setTask(prev => prev ? {
        ...prev,
        status: "in_progress",
        offers: prev.offers.map(o => ({
          ...o,
          status: o.id === offerId ? "accepted" : "rejected"
        }))
      } : null);
    } catch (error: any) {
      console.error("Ошибка принятия отклика:", error);
      alert(error.error || "Ошибка принятия отклика");
    } finally {
      setAcceptingOffer(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="h-5 w-5 mr-2" />
            Назад
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h1 className="text-3xl mb-3">{task.title}</h1>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className="text-blue-600 border-blue-600">
                    {task.category_name}
                  </Badge>
                  {getStatusBadge(task.status)}
                </div>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Бюджет</p>
                  <p className="text-xl text-blue-600">{formatPrice()}</p>
                </div>
              </div>

              {task.deadline && (
                <div className="flex items-center gap-3">
                  <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center">
                    <Calendar className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Срок выполнения</p>
                    <p className="text-lg">{formatDate(task.deadline)}</p>
                  </div>
                </div>
              )}
            </div>

            {task.location && (
              <div className="flex items-start gap-3">
                <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                  <MapPin className="h-6 w-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-1">Локация</p>
                  <p className="text-lg">{task.location}</p>
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl mb-3">Описание задачи</h2>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">{task.description}</p>
          <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
            <Clock className="h-4 w-4" />
            <span>Опубликовано {formatDate(task.created_at)}</span>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl mb-4">Заказчик</h2>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={task.poster_avatar} />
              <AvatarFallback className="bg-blue-100 text-blue-600">
                <User className="h-8 w-8" />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="text-lg mb-1">{task.poster_name}</h3>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span>{task.poster_rating.toFixed(1)}</span>
                </div>
                <span>•</span>
                <span>{task.poster_reviews_count} отзывов</span>
              </div>
            </div>
          </div>
        </Card>

        {isAuthor && task.offers.length > 0 && (
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl">Отклики ({task.offers.length})</h2>
            </div>
            <div className="space-y-4">
              {task.offers.map((offer) => (
                <Card key={offer.id} className="p-4 bg-gray-50">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3 flex-1">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={offer.tasker_avatar} />
                          <AvatarFallback className="bg-blue-100 text-blue-600">
                            <User className="h-6 w-6" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h3 className="font-medium mb-1">{offer.tasker_name}</h3>
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                              <span>{offer.tasker_rating.toFixed(1)}</span>
                            </div>
                            <span>•</span>
                            <span>{offer.tasker_reviews_count} отзывов</span>
                            <span>•</span>
                            <span>{offer.tasker_completed_tasks} задач</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl text-blue-600">₽{offer.proposed_price.toLocaleString()}</p>
                        {offer.status === "accepted" && (
                          <Badge className="bg-green-100 text-green-700">Принят</Badge>
                        )}
                        {offer.status === "rejected" && (
                          <Badge className="bg-gray-100 text-gray-700">Отклонён</Badge>
                        )}
                      </div>
                    </div>
                    <p className="text-gray-700 text-sm">{offer.message}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">{formatOfferDate(offer.created_at)}</span>
                      {offer.status === "pending" && (
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleStartChat(offer.tasker_id)}
                            disabled={startingChat === offer.tasker_id}
                          >
                            <MessageCircle className="h-4 w-4 mr-1" />
                            {startingChat === offer.tasker_id ? "..." : "Написать"}
                          </Button>
                          <Button 
                            size="sm" 
                            className="bg-blue-600 hover:bg-blue-700"
                            onClick={() => handleAcceptOffer(offer.id)}
                            disabled={acceptingOffer === offer.id}
                          >
                            {acceptingOffer === offer.id ? (
                              <Loader2 className="h-4 w-4 animate-spin mr-1" />
                            ) : (
                              <CheckCircle className="h-4 w-4 mr-1" />
                            )}
                            Принять
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        )}

        {!isAuthor && task.status === "open" && (
          <div className="sticky bottom-6 z-10">
            <Dialog open={isOfferDialogOpen} onOpenChange={setIsOfferDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  size="lg"
                  className="w-full h-14 bg-blue-600 hover:bg-blue-700 shadow-lg"
                >
                  <Send className="mr-2 h-5 w-5" />
                  Откликнуться на задачу
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Отклик на задачу</DialogTitle>
                  <DialogDescription>
                    Предложите свою цену и расскажите, как вы выполните эту задачу
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <label className="text-sm">Ваша цена (₽) *</label>
                    <Input
                      type="number"
                      placeholder="3000"
                      value={offerPrice}
                      onChange={(e) => setOfferPrice(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm">Сообщение заказчику *</label>
                    <Textarea
                      placeholder="Расскажите о своём опыте и подходе к выполнению задачи (минимум 20 символов)..."
                      value={offerDescription}
                      onChange={(e) => setOfferDescription(e.target.value)}
                      rows={5}
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setIsOfferDialogOpen(false)}
                    className="flex-1"
                    disabled={isSubmittingOffer}
                  >
                    Отмена
                  </Button>
                  <Button
                    onClick={handleSubmitOffer}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                    disabled={isSubmittingOffer || !offerPrice || offerDescription.length < 20}
                  >
                    {isSubmittingOffer ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    {isSubmittingOffer ? "Отправка..." : "Отправить отклик"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </main>
    </div>
  );
}
