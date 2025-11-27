import { useState } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  ArrowLeft,
  Star,
  User,
  Edit,
  Briefcase,
  ClipboardList,
  MessageSquare,
  MapPin,
  Calendar,
  CheckCircle,
  Clock,
  XCircle,
  DollarSign,
  MessageCircle
} from "lucide-react";

interface Task {
  id: string;
  title: string;
  category: string;
  description: string;
  budget: number;
  location: string;
  deadline: string;
  status: "active" | "in_progress" | "completed" | "cancelled";
  offersCount: number;
  createdAt: string;
}

interface Offer {
  id: string;
  taskId: string;
  taskTitle: string;
  taskCategory: string;
  myPrice: number;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
}

interface Review {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  rating: number;
  comment: string;
  taskTitle: string;
  createdAt: string;
}

interface UserData {
  userId: string;
  name: string;
  avatar?: string;
  bio?: string;
  role: "poster" | "tasker" | "both";
  location: string;
  memberSince: string;
  rating: number;
  reviewsCount: number;
  completedTasks: number;
}

// Моковые данные
const mockUserData: UserData = {
  userId: "user1",
  name: "Дмитрий Иванов",
  avatar: undefined,
  bio: "Профессиональный мастер по сборке мебели. Работаю более 5 лет.",
  role: "both",
  location: "Москва",
  memberSince: "2023-03-15",
  rating: 4.8,
  reviewsCount: 47,
  completedTasks: 52
};

const mockMyTasks: Task[] = [
  {
    id: "1",
    title: "Сборка мебели IKEA",
    category: "Ремонт и строительство",
    description: "Необходимо собрать шкаф и комод из IKEA",
    budget: 3500,
    location: "Москва, Чертаново",
    deadline: "2025-10-25",
    status: "active",
    offersCount: 8,
    createdAt: "2025-10-19T10:00:00"
  },
  {
    id: "2",
    title: "Уборка квартиры",
    category: "Уборка",
    description: "Генеральная уборка двухкомнатной квартиры",
    budget: 2500,
    location: "Москва, Тверская",
    deadline: "2025-10-22",
    status: "in_progress",
    offersCount: 5,
    createdAt: "2025-10-17T14:00:00"
  },
  {
    id: "3",
    title: "Ремонт крана",
    category: "Ремонт и строительство",
    description: "Течет кран на кухне",
    budget: 1500,
    location: "Москва, Центр",
    deadline: "2025-10-15",
    status: "completed",
    offersCount: 12,
    createdAt: "2025-10-10T09:00:00"
  }
];

const mockMyOffers: Offer[] = [
  {
    id: "o1",
    taskId: "t1",
    taskTitle: "Доставка документов",
    taskCategory: "Доставка",
    myPrice: 500,
    status: "pending",
    createdAt: "2025-10-19T16:00:00"
  },
  {
    id: "o2",
    taskId: "t2",
    taskTitle: "Репетитор по математике",
    taskCategory: "Репетиторы и обучение",
    myPrice: 1500,
    status: "accepted",
    createdAt: "2025-10-18T14:20:00"
  }
];

const mockMyReviews: Review[] = [
  {
    id: "r1",
    authorId: "a1",
    authorName: "Анна Смирнова",
    rating: 5,
    comment: "Отличный мастер! Собрал шкаф быстро и аккуратно.",
    taskTitle: "Сборка мебели IKEA",
    createdAt: "2025-10-15T14:30:00"
  },
  {
    id: "r2",
    authorId: "a2",
    authorName: "Сергей Петров",
    rating: 5,
    comment: "Профессионал своего дела. Приехал вовремя.",
    taskTitle: "Установка полок",
    createdAt: "2025-10-10T16:20:00"
  }
];

interface MyProfileProps {
  onBack: () => void;
  onEditProfile: () => void;
  onTaskClick: (taskId: string) => void;
  onChatsClick?: () => void;
}

export function MyProfile({ onBack, onEditProfile, onTaskClick, onChatsClick }: MyProfileProps) {
  const [userData] = useState<UserData>(mockUserData);
  const [myTasks] = useState<Task[]>(mockMyTasks);
  const [myOffers] = useState<Offer[]>(mockMyOffers);
  const [myReviews] = useState<Review[]>(mockMyReviews);

  const getStatusBadge = (status: Task["status"]) => {
    switch (status) {
      case "active":
        return (
          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
            <Clock className="h-3 w-3 mr-1" />
            Активна
          </Badge>
        );
      case "in_progress":
        return (
          <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">
            <Briefcase className="h-3 w-3 mr-1" />
            В работе
          </Badge>
        );
      case "completed":
        return (
          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
            <CheckCircle className="h-3 w-3 mr-1" />
            Завершена
          </Badge>
        );
      case "cancelled":
        return (
          <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">
            <XCircle className="h-3 w-3 mr-1" />
            Отменена
          </Badge>
        );
    }
  };

  const getOfferStatusBadge = (status: Offer["status"]) => {
    switch (status) {
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">
            <Clock className="h-3 w-3 mr-1" />
            Ожидает
          </Badge>
        );
      case "accepted":
        return (
          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
            <CheckCircle className="h-3 w-3 mr-1" />
            Принят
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

  const getRoleLabel = (role: UserData["role"]) => {
    switch (role) {
      case "poster":
        return "Заказчик";
      case "tasker":
        return "Исполнитель";
      case "both":
        return "Заказчик и Исполнитель";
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

  const getMemberDuration = () => {
    const memberDate = new Date(userData.memberSince);
    const now = new Date();
    const months = Math.floor(
      (now.getTime() - memberDate.getTime()) / (1000 * 60 * 60 * 24 * 30)
    );
    const years = Math.floor(months / 12);
    
    if (years > 0) {
      return `${years} ${years === 1 ? "год" : years < 5 ? "года" : "лет"} на платформе`;
    }
    return `${months} ${months === 1 ? "месяц" : months < 5 ? "месяца" : "месяцев"} на платформе`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="h-5 w-5 mr-2" />
              Назад
            </Button>
            <h1 className="text-xl">Мой профиль</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Profile Header */}
        <Card className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={userData.avatar} />
              <AvatarFallback className="bg-blue-100 text-blue-600 text-3xl">
                <User className="h-12 w-12" />
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 space-y-3">
              <div>
                <h1 className="text-2xl mb-1">{userData.name}</h1>
                <Badge variant="outline" className="mb-2">
                  {getRoleLabel(userData.role)}
                </Badge>
                {userData.bio && (
                  <p className="text-gray-600 mt-2">{userData.bio}</p>
                )}
              </div>

              <div className="flex items-center gap-6 flex-wrap">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <span className="text-xl">{userData.rating}</span>
                  <span className="text-gray-600">({userData.reviewsCount} отзывов)</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>{userData.completedTasks} выполненных задач</span>
                </div>
              </div>

              <div className="flex items-center gap-6 text-sm text-gray-600 flex-wrap">
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  <span>{userData.location}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{getMemberDuration()}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              {onChatsClick && (
                <Button onClick={onChatsClick} variant="outline">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Переписки
                </Button>
              )}
              <Button onClick={onEditProfile} className="bg-blue-600 hover:bg-blue-700">
                <Edit className="h-4 w-4 mr-2" />
                Редактировать
              </Button>
            </div>
          </div>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-5 cursor-pointer hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center">
                <ClipboardList className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl">{myTasks.length}</p>
                <p className="text-sm text-gray-600">Мои задачи</p>
              </div>
            </div>
          </Card>

          <Card className="p-5 cursor-pointer hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center">
                <Briefcase className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl">{myOffers.length}</p>
                <p className="text-sm text-gray-600">Мои отклики</p>
              </div>
            </div>
          </Card>

          <Card className="p-5 cursor-pointer hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center">
                <MessageSquare className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl">{myReviews.length}</p>
                <p className="text-sm text-gray-600">Отзывы обо мне</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <Card className="p-6">
          <Tabs defaultValue="tasks" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="tasks">
                Мои задачи ({myTasks.length})
              </TabsTrigger>
              <TabsTrigger value="offers">
                Мои отклики ({myOffers.length})
              </TabsTrigger>
              <TabsTrigger value="reviews">
                Отзывы ({myReviews.length})
              </TabsTrigger>
            </TabsList>

            {/* Tasks Tab */}
            <TabsContent value="tasks" className="space-y-3">
              {myTasks.map((task) => (
                <Card 
                  key={task.id} 
                  className="p-5 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => onTaskClick(task.id)}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h3 className="text-lg mb-1">{task.title}</h3>
                        <Badge variant="outline" className="text-xs">
                          {task.category}
                        </Badge>
                      </div>
                      {getStatusBadge(task.status)}
                    </div>

                    <p className="text-sm text-gray-600 line-clamp-2">
                      {task.description}
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          <span>₽{task.budget.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          <span>{task.location}</span>
                        </div>
                      </div>
                      <Badge variant="outline">
                        {task.offersCount} откликов
                      </Badge>
                    </div>
                  </div>
                </Card>
              ))}

              {myTasks.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  У вас пока нет задач
                </div>
              )}
            </TabsContent>

            {/* Offers Tab */}
            <TabsContent value="offers" className="space-y-3">
              {myOffers.map((offer) => (
                <Card key={offer.id} className="p-5">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h3 className="text-lg mb-1">{offer.taskTitle}</h3>
                        <Badge variant="outline" className="text-xs">
                          {offer.taskCategory}
                        </Badge>
                      </div>
                      {getOfferStatusBadge(offer.status)}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-blue-600">
                        <DollarSign className="h-4 w-4" />
                        <span className="text-lg">₽{offer.myPrice.toLocaleString()}</span>
                      </div>
                      <span className="text-sm text-gray-500">
                        {formatDate(offer.createdAt)}
                      </span>
                    </div>
                  </div>
                </Card>
              ))}

              {myOffers.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  У вас пока нет откликов
                </div>
              )}
            </TabsContent>

            {/* Reviews Tab */}
            <TabsContent value="reviews" className="space-y-3">
              {myReviews.map((review) => (
                <Card key={review.id} className="p-5 bg-gray-50">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={review.authorAvatar} />
                          <AvatarFallback className="bg-blue-100 text-blue-600">
                            <User className="h-5 w-5" />
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{review.authorName}</p>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < review.rating
                                    ? "fill-yellow-400 text-yellow-400"
                                    : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <span className="text-sm text-gray-500">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>

                    <p className="text-gray-700">{review.comment}</p>
                    
                    <Badge variant="outline" className="text-xs">
                      {review.taskTitle}
                    </Badge>
                  </div>
                </Card>
              ))}

              {myReviews.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  У вас пока нет отзывов
                </div>
              )}
            </TabsContent>
          </Tabs>
        </Card>
      </main>
    </div>
  );
}
