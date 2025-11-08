import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { offersApi } from "@/lib/api";
import {
  ArrowLeft,
  Star,
  MapPin,
  Calendar,
  DollarSign,
  MessageCircle,
  CheckCircle,
  Clock,
  XCircle,
  User
} from "lucide-react";

// Типы для откликов исполнителя
interface TaskerOffer {
  id: string;
  taskId: string;
  taskTitle: string;
  taskCategory: string;
  taskLocation: string;
  taskDeadline: string;
  authorName: string;
  authorAvatar?: string;
  myPrice: number;
  myComment: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
}

// Типы для откликов заказчика
interface PosterOffer {
  id: string;
  taskId: string;
  taskTitle: string;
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

// Моковые данные для исполнителя
const mockTaskerOffers: TaskerOffer[] = [
  {
    id: "to1",
    taskId: "1",
    taskTitle: "Сборка мебели IKEA",
    taskCategory: "Ремонт и строительство",
    taskLocation: "Москва, Чертаново",
    taskDeadline: "2025-10-25",
    authorName: "Анна Смирнова",
    myPrice: 3500,
    myComment: "Здравствуйте! Соберу вашу мебель качественно и аккуратно.",
    status: "pending",
    createdAt: "2025-10-19T10:30:00"
  },
  {
    id: "to2",
    taskId: "3",
    taskTitle: "Репетитор по математике",
    taskCategory: "Репетиторы и обучение",
    taskLocation: "Москва, Тверская",
    taskDeadline: "2025-11-01",
    authorName: "Игорь Петров",
    myPrice: 1500,
    myComment: "Готов помочь с подготовкой к ЕГЭ. Опыт 5 лет.",
    status: "accepted",
    createdAt: "2025-10-18T14:20:00"
  },
  {
    id: "to3",
    taskId: "7",
    taskTitle: "Доставка документов",
    taskCategory: "Доставка",
    taskLocation: "Москва, Центр",
    taskDeadline: "2025-10-20",
    authorName: "Мария Козлова",
    myPrice: 500,
    myComment: "Могу доставить сегодня вечером.",
    status: "rejected",
    createdAt: "2025-10-19T16:00:00"
  }
];

// Моковые данные для заказчика
const mockPosterOffers: PosterOffer[] = [
  {
    id: "po1",
    taskId: "1",
    taskTitle: "Сборка мебели IKEA",
    taskerId: "tasker1",
    taskerName: "Дмитрий Иванов",
    taskerRating: 4.9,
    taskerReviewsCount: 47,
    taskerCompletedTasks: 52,
    price: 3500,
    description: "Здравствуйте! Соберу вашу мебель качественно и аккуратно. Есть опыт сборки мебели IKEA более 3 лет.",
    estimatedTime: "3-4 часа",
    createdAt: "2025-10-19T10:30:00"
  },
  {
    id: "po2",
    taskId: "1",
    taskTitle: "Сборка мебели IKEA",
    taskerId: "tasker2",
    taskerName: "Сергей Петров",
    taskerRating: 4.7,
    taskerReviewsCount: 23,
    taskerCompletedTasks: 28,
    price: 4000,
    description: "Добрый день! Могу приехать в субботу утром. Имею большой опыт сборки мебели.",
    estimatedTime: "4 часа",
    createdAt: "2025-10-19T14:20:00"
  },
  {
    id: "po3",
    taskId: "4",
    taskTitle: "Уборка квартиры",
    taskerId: "tasker3",
    taskerName: "Елена Волкова",
    taskerRating: 5.0,
    taskerReviewsCount: 89,
    taskerCompletedTasks: 95,
    price: 2500,
    description: "Выполню генеральную уборку качественно. Все средства свои.",
    estimatedTime: "5 часов",
    createdAt: "2025-10-18T09:15:00"
  }
];

interface MyOffersProps {
  userRole: "poster" | "tasker";
  onBack: () => void;
  onTaskClick: (taskId: string) => void;
}

export function MyOffers({ userRole, onBack, onTaskClick }: MyOffersProps) {
  const [taskerOffers, setTaskerOffers] = useState<TaskerOffer[]>([]);
  const [posterOffers] = useState<PosterOffer[]>(mockPosterOffers);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadOffers = async () => {
      try {
        setIsLoading(true);
        const response = await offersApi.getMyOffers();
        
        const mappedOffers: TaskerOffer[] = response.data.map(offer => ({
          id: offer.id,
          taskId: offer.task_id,
          taskTitle: offer.task_title || "Задача",
          taskCategory: "",
          taskLocation: "",
          taskDeadline: offer.created_at,
          authorName: "Заказчик",
          myPrice: offer.proposed_price,
          myComment: offer.message,
          status: offer.status as any,
          createdAt: offer.created_at,
        }));
        
        setTaskerOffers(mappedOffers);
      } catch (error) {
        console.error("Ошибка загрузки откликов:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadOffers();
  }, []);

  const getOfferStatusBadge = (status: TaskerOffer["status"]) => {
    switch (status) {
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">
            <Clock className="h-3 w-3 mr-1" />
            Ожидает ответа
          </Badge>
        );
      case "accepted":
        return (
          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
            <CheckCircle className="h-3 w-3 mr-1" />
            Назначен
          </Badge>
        );
      case "rejected":
        return (
          <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">
            <XCircle className="h-3 w-3 mr-1" />
            Отклонен
          </Badge>
        );
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffHours < 1) return "Только что";
    if (diffHours < 24) return `${diffHours} ч. назад`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} дн. назад`;
  };

  const handleAcceptOffer = (offerId: string) => {
    console.log("Accepting offer:", offerId);
    // Здесь будет логика принятия отклика
  };

  // Интерфейс для исполнителя
  const TaskerOffersView = () => {
    const [filter, setFilter] = useState<"all" | "pending" | "accepted" | "rejected">("all");
    
    const filteredOffers = taskerOffers.filter(offer => 
      filter === "all" ? true : offer.status === filter
    );

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Tabs value={filter} onValueChange={(value: any) => setFilter(value)} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">Все ({taskerOffers.length})</TabsTrigger>
              <TabsTrigger value="pending">
                Ожидают ({taskerOffers.filter(o => o.status === "pending").length})
              </TabsTrigger>
              <TabsTrigger value="accepted">
                Принятые ({taskerOffers.filter(o => o.status === "accepted").length})
              </TabsTrigger>
              <TabsTrigger value="rejected">
                Отклонённые ({taskerOffers.filter(o => o.status === "rejected").length})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {filteredOffers.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-gray-500">Нет откликов</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredOffers.map((offer) => (
              <Card key={offer.id} className="p-5 hover:shadow-lg transition-shadow">
                <div className="space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h3 
                        className="text-lg mb-1 cursor-pointer hover:text-blue-600"
                        onClick={() => onTaskClick(offer.taskId)}
                      >
                        {offer.taskTitle}
                      </h3>
                      <Badge variant="outline" className="text-xs">
                        {offer.taskCategory}
                      </Badge>
                    </div>
                    {getOfferStatusBadge(offer.status)}
                  </div>

                  {/* Task Info */}
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      <span>{offer.taskLocation}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {new Date(offer.taskDeadline).toLocaleDateString("ru-RU", {
                          day: "numeric",
                          month: "short"
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      <span>{offer.authorName}</span>
                    </div>
                  </div>

                  {/* My Offer */}
                  <div className="bg-blue-50 rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Ваше предложение:</span>
                      <span className="text-lg text-blue-600">₽{offer.myPrice.toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-gray-700">{offer.myComment}</p>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">{formatDate(offer.createdAt)}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onTaskClick(offer.taskId)}
                    >
                      <MessageCircle className="h-4 w-4 mr-1" />
                      Открыть задачу
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Интерфейс для заказчика
  const PosterOffersView = () => {
    // Группируем отклики по задачам
    const offersByTask = posterOffers.reduce((acc, offer) => {
      if (!acc[offer.taskTitle]) {
        acc[offer.taskTitle] = [];
      }
      acc[offer.taskTitle].push(offer);
      return acc;
    }, {} as Record<string, PosterOffer[]>);

    return (
      <div className="space-y-6">
        {Object.entries(offersByTask).map(([taskTitle, offers]) => (
          <div key={taskTitle} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg">{taskTitle}</h3>
              <Badge variant="outline">{offers.length} откликов</Badge>
            </div>

            <div className="space-y-3">
              {offers.map((offer) => (
                <Card key={offer.id} className="p-5">
                  <div className="space-y-4">
                    {/* Tasker Info */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3 flex-1">
                        <Avatar className="h-14 w-14">
                          <AvatarImage src={offer.taskerAvatar} />
                          <AvatarFallback className="bg-blue-100 text-blue-600">
                            <User className="h-7 w-7" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h4 className="font-medium mb-1">{offer.taskerName}</h4>
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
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
                        <div className="flex items-center gap-1 text-blue-600">
                          <DollarSign className="h-4 w-4" />
                          <span className="text-xl">₽{offer.price.toLocaleString()}</span>
                        </div>
                        <span className="text-xs text-gray-500">{offer.estimatedTime}</span>
                      </div>
                    </div>

                    {/* Comment */}
                    <p className="text-gray-700">{offer.description}</p>

                    {/* Actions */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">{formatDate(offer.createdAt)}</span>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <MessageCircle className="h-4 w-4 mr-1" />
                          Написать
                        </Button>
                        <Button
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-700"
                          onClick={() => handleAcceptOffer(offer.id)}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Назначить исполнителем
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ))}

        {posterOffers.length === 0 && (
          <Card className="p-8 text-center">
            <p className="text-gray-500">Пока нет откликов на ваши задачи</p>
          </Card>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl">
                {userRole === "tasker" ? "Мои отклики" : "Отклики на мои задачи"}
              </h1>
              <p className="text-sm text-gray-600">
                {userRole === "tasker"
                  ? `${taskerOffers.length} откликов на задачи`
                  : `${posterOffers.length} откликов от исполнителей`}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {userRole === "tasker" ? <TaskerOffersView /> : <PosterOffersView />}
      </main>
    </div>
  );
}
