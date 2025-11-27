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
  User
} from "lucide-react";

interface TaskOffer {
  id: string;
  taskerId: string;
  taskerName: string;
  taskerAvatar?: string;
  taskerRating: number;
  taskerReviewsCount: number;
  taskerCompletedTasks: number;
  price: number;
  description: string;
  estimatedTime: string;
  createdAt: string;
}

interface TaskDetailData {
  id: string;
  title: string;
  description: string;
  price: number;
  priceType: "fixed" | "hourly" | "range";
  priceMax?: number;
  deadline: string;
  location: string;
  locationCoords?: { lat: number; lng: number };
  status: "open" | "in_progress" | "completed";
  category: string;
  categoryName: string;
  postedDate: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  authorRating: number;
  authorReviewsCount: number;
  offers: TaskOffer[];
}

// Моковые данные
const mockTaskDetail: TaskDetailData = {
  id: "1",
  title: "Сборка мебели IKEA",
  description: "Нужно собрать шкаф-купе (3 метра) и две тумбочки. Все инструменты есть, но если у вас есть свои - будет быстрее. Мебель находится на 3 этаже без лифта. Желательно выполнить работу в выходные. Инструкции от IKEA прилагаются.",
  price: 3000,
  priceType: "range",
  priceMax: 5000,
  deadline: "2025-10-25",
  location: "Москва, Чертаново, ул. Чертановская 14",
  locationCoords: { lat: 55.6333, lng: 37.6000 },
  status: "open",
  category: "repair",
  categoryName: "Ремонт и строительство",
  postedDate: "2025-10-19",
  authorId: "user1",
  authorName: "Анна Смирнова",
  authorRating: 4.8,
  authorReviewsCount: 15,
  offers: [
    {
      id: "offer1",
      taskerId: "tasker1",
      taskerName: "Дмитрий Иванов",
      taskerRating: 4.9,
      taskerReviewsCount: 47,
      taskerCompletedTasks: 52,
      price: 3500,
      description: "Здравствуйте! Соберу вашу мебель качественно и аккуратно. Есть опыт сборки мебели IKEA более 3 лет. Свои инструменты.",
      estimatedTime: "3-4 часа",
      createdAt: "2025-10-19T10:30:00"
    },
    {
      id: "offer2",
      taskerId: "tasker2",
      taskerName: "Сергей Петров",
      taskerRating: 4.7,
      taskerReviewsCount: 23,
      taskerCompletedTasks: 28,
      price: 4000,
      description: "Добрый день! Могу приехать в субботу утром. Имею большой опыт сборки мебели.",
      estimatedTime: "4 часа",
      createdAt: "2025-10-19T14:20:00"
    }
  ]
};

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
  const [offerTime, setOfferTime] = useState("");
  const [startingChat, setStartingChat] = useState<string | null>(null);

  useEffect(() => {
    const loadTaskData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const taskResponse = await tasksApi.getTaskById(taskId);
        
        const apiTask = taskResponse.data;
        const taskData: TaskDetailData = {
          id: apiTask.id,
          title: apiTask.title,
          description: apiTask.description,
          price: apiTask.budgetMin || 0,
          priceType: (apiTask.budgetMin === apiTask.budgetMax) ? "fixed" : "range",
          priceMax: apiTask.budgetMax,
          deadline: apiTask.createdAt,
          location: apiTask.location || "",
          status: apiTask.status as any,
          category: apiTask.categoryId,
          categoryName: apiTask.categoryName || "",
          postedDate: apiTask.createdAt,
          authorId: apiTask.posterId,
          authorName: apiTask.posterName || "Пользователь",
          authorRating: apiTask.posterRating || 0,
          authorReviewsCount: 0,
          offers: [],
        };

        if (taskResponse.data.posterId === currentUserId) {
          try {
            const offersResponse = await offersApi.getTaskOffers(taskId);
            taskData.offers = offersResponse.data.map((offer) => ({
              id: offer.id,
              taskerId: offer.taskerId,
              taskerName: offer.taskerName || "Исполнитель",
              taskerRating: offer.taskerRating || 0,
              taskerReviewsCount: 0,
              taskerCompletedTasks: 0,
              price: offer.proposedPrice,
              description: offer.message,
              estimatedTime: "",
              createdAt: offer.createdAt,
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
        <p className="text-gray-600">Загрузка...</p>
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

  const isAuthor = task.authorId === currentUserId;

  const getStatusBadge = (status: TaskDetailData["status"]) => {
    switch (status) {
      case "open":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Открыта</Badge>;
      case "in_progress":
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">В работе</Badge>;
      case "completed":
        return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">Выполнена</Badge>;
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

  const handleSubmitOffer = () => {
    console.log("Submitting offer:", { price: offerPrice, description: offerDescription, time: offerTime });
    setIsOfferDialogOpen(false);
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

  const openMapLink = () => {
    if (task.locationCoords) {
      window.open(
        `https://www.google.com/maps?q=${task.locationCoords.lat},${task.locationCoords.lng}`,
        "_blank"
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="h-5 w-5 mr-2" />
            Назад
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Task Header */}
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h1 className="text-3xl mb-3">{task.title}</h1>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className="text-blue-600 border-blue-600">
                    {task.categoryName}
                  </Badge>
                  {getStatusBadge(task.status)}
                </div>
              </div>
            </div>

            <Separator />

            {/* Price and Deadline */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Бюджет</p>
                  <p className="text-xl text-blue-600">
                    {task.priceType === "range"
                      ? `₽${task.price.toLocaleString()} - ₽${task.priceMax?.toLocaleString()}`
                      : `₽${task.price.toLocaleString()}`}
                  </p>
                  <p className="text-xs text-gray-500">
                    {task.priceType === "fixed" && "фиксированная цена"}
                    {task.priceType === "hourly" && "за час работы"}
                    {task.priceType === "range" && "диапазон"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Срок выполнения</p>
                  <p className="text-lg">{formatDate(task.deadline)}</p>
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="flex items-start gap-3">
              <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                <MapPin className="h-6 w-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-600 mb-1">Локация</p>
                <div className="flex items-center gap-2">
                  <p className="text-lg">{task.location}</p>
                  {task.locationCoords && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={openMapLink}
                      className="h-8"
                    >
                      <ExternalLink className="h-4 w-4 mr-1" />
                      Карта
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Description */}
        <Card className="p-6">
          <h2 className="text-xl mb-3">Описание задачи</h2>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">{task.description}</p>
          <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
            <Clock className="h-4 w-4" />
            <span>Опубликовано {formatDate(task.postedDate)}</span>
          </div>
        </Card>

        {/* Author Info */}
        <Card className="p-6">
          <h2 className="text-xl mb-4">Заказчик</h2>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={task.authorAvatar} />
              <AvatarFallback className="bg-blue-100 text-blue-600">
                <User className="h-8 w-8" />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="text-lg mb-1">{task.authorName}</h3>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span>{task.authorRating}</span>
                </div>
                <span>•</span>
                <span>{task.authorReviewsCount} отзывов</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Offers Section */}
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
                          <AvatarImage src={offer.taskerAvatar} />
                          <AvatarFallback className="bg-blue-100 text-blue-600">
                            <User className="h-6 w-6" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h3 className="font-medium mb-1">{offer.taskerName}</h3>
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                              <span>{offer.taskerRating}</span>
                            </div>
                            <span>•</span>
                            <span>{offer.taskerReviewsCount} отзывов</span>
                            <span>•</span>
                            <span>{offer.taskerCompletedTasks} задач</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl text-blue-600">₽{offer.price.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">{offer.estimatedTime}</p>
                      </div>
                    </div>
                    <p className="text-gray-700 text-sm">{offer.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">{formatOfferDate(offer.createdAt)}</span>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleStartChat(offer.taskerId)}
                          disabled={startingChat === offer.taskerId}
                        >
                          <MessageCircle className="h-4 w-4 mr-1" />
                          {startingChat === offer.taskerId ? "..." : "Написать"}
                        </Button>
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Принять
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        )}

        {/* Action Button for non-authors */}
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
                    <label className="text-sm">Ваша цена (₽)</label>
                    <Input
                      type="number"
                      placeholder="3000"
                      value={offerPrice}
                      onChange={(e) => setOfferPrice(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm">Время выполнения</label>
                    <Input
                      type="text"
                      placeholder="например: 3-4 часа"
                      value={offerTime}
                      onChange={(e) => setOfferTime(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm">Комментарий</label>
                    <Textarea
                      placeholder="Расскажите о своём опыте и подходе к выполнению задачи..."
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
                  >
                    Отмена
                  </Button>
                  <Button
                    onClick={handleSubmitOffer}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                  >
                    Отправить отклик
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
