import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { offersApi } from "@/lib/api";
import * as chatApi from "@/lib/api/chat";
import type { Offer } from "@/lib/api/types";
import type { PosterOffer } from "@/lib/api/offers";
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
  User,
  Loader2
} from "lucide-react";

interface TaskerOffer {
  id: string;
  task_id: string;
  task_title: string;
  task_category: string;
  task_location: string;
  task_deadline: string;
  poster_name: string;
  poster_avatar?: string;
  proposed_price: number;
  message: string;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
}

interface MyOffersProps {
  userRole: "poster" | "tasker";
  onBack: () => void;
  onTaskClick: (taskId: string) => void;
}

export function MyOffers({ userRole, onBack, onTaskClick }: MyOffersProps) {
  const router = useRouter();
  const [taskerOffers, setTaskerOffers] = useState<TaskerOffer[]>([]);
  const [posterOffers, setPosterOffers] = useState<PosterOffer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [acceptingOffer, setAcceptingOffer] = useState<string | null>(null);
  const [startingChat, setStartingChat] = useState<string | null>(null);

  useEffect(() => {
    const loadOffers = async () => {
      try {
        setIsLoading(true);
        
        if (userRole === "tasker") {
          const data = await offersApi.getMyOffers();
          const offers = data.offers || [];
          
          const mappedOffers: TaskerOffer[] = offers.map((offer: any) => ({
            id: offer.id,
            task_id: offer.task_id,
            task_title: offer.task_title || "Задача",
            task_category: offer.task_category || "",
            task_location: offer.task_location || "",
            task_deadline: offer.task_deadline || offer.created_at,
            poster_name: offer.task_author_name || "Заказчик",
            proposed_price: offer.proposed_price || offer.price,
            message: offer.message || offer.description,
            status: offer.status as any,
            created_at: offer.created_at,
          }));
          
          setTaskerOffers(mappedOffers);
        } else {
          const data = await offersApi.getOffersForMyTasks();
          setPosterOffers(data.offers || []);
        }
      } catch (error) {
        console.error("Ошибка загрузки откликов:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadOffers();
  }, [userRole]);

  const getOfferStatusBadge = (status: string) => {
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
      default:
        return null;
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

  const handleAcceptOffer = async (offerId: string) => {
    try {
      setAcceptingOffer(offerId);
      await offersApi.acceptOffer(offerId);
      setPosterOffers(prev => prev.map(o => ({
        ...o,
        status: o.id === offerId ? "accepted" : (o.status === "pending" ? "rejected" : o.status)
      })));
    } catch (error: any) {
      console.error("Ошибка принятия отклика:", error);
      alert(error.error || "Ошибка принятия отклика");
    } finally {
      setAcceptingOffer(null);
    }
  };

  const handleStartChat = async (taskId: string, taskerId: string) => {
    try {
      setStartingChat(taskerId);
      await chatApi.startConversation(taskId, taskerId);
      router.push("/messages");
    } catch (error) {
      console.error("Ошибка начала чата:", error);
      alert("Не удалось начать чат");
    } finally {
      setStartingChat(null);
    }
  };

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
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h3 
                        className="text-lg mb-1 cursor-pointer hover:text-blue-600"
                        onClick={() => onTaskClick(offer.task_id)}
                      >
                        {offer.task_title}
                      </h3>
                      {offer.task_category && (
                        <Badge variant="outline" className="text-xs">
                          {offer.task_category}
                        </Badge>
                      )}
                    </div>
                    {getOfferStatusBadge(offer.status)}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                    {offer.task_location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        <span>{offer.task_location}</span>
                      </div>
                    )}
                    {offer.task_deadline && (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>
                          {new Date(offer.task_deadline).toLocaleDateString("ru-RU", {
                            day: "numeric",
                            month: "short"
                          })}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      <span>{offer.poster_name}</span>
                    </div>
                  </div>

                  <div className="bg-blue-50 rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Ваше предложение:</span>
                      <span className="text-lg text-blue-600">₽{offer.proposed_price.toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-gray-700">{offer.message}</p>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">{formatDate(offer.created_at)}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onTaskClick(offer.task_id)}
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

  const PosterOffersView = () => {
    const offersByTask = posterOffers.reduce((acc, offer) => {
      const key = offer.task_title || offer.task_id;
      if (!acc[key]) {
        acc[key] = { taskId: offer.task_id, offers: [] };
      }
      acc[key].offers.push(offer);
      return acc;
    }, {} as Record<string, { taskId: string; offers: PosterOffer[] }>);

    return (
      <div className="space-y-6">
        {Object.entries(offersByTask).map(([taskTitle, { taskId, offers }]) => (
          <div key={taskId} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 
                className="text-lg cursor-pointer hover:text-blue-600"
                onClick={() => onTaskClick(taskId)}
              >
                {taskTitle}
              </h3>
              <Badge variant="outline">{offers.length} откликов</Badge>
            </div>

            <div className="space-y-3">
              {offers.map((offer) => (
                <Card key={offer.id} className="p-5">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3 flex-1">
                        <Avatar className="h-14 w-14">
                          <AvatarImage src={offer.tasker_avatar} />
                          <AvatarFallback className="bg-blue-100 text-blue-600">
                            <User className="h-7 w-7" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h4 className="font-medium mb-1">{offer.tasker_name}</h4>
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              <span>{(offer.tasker_rating || 0).toFixed(1)}</span>
                            </div>
                            <span>•</span>
                            <span>{offer.tasker_reviews_count || 0} отзывов</span>
                            <span>•</span>
                            <span>{offer.tasker_completed_tasks || 0} задач</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-blue-600">
                          <DollarSign className="h-4 w-4" />
                          <span className="text-xl">₽{offer.proposed_price.toLocaleString()}</span>
                        </div>
                        {offer.estimated_time && (
                          <span className="text-xs text-gray-500">{offer.estimated_time}</span>
                        )}
                        {offer.status === "accepted" && (
                          <Badge className="bg-green-100 text-green-700 mt-1">Принят</Badge>
                        )}
                        {offer.status === "rejected" && (
                          <Badge className="bg-gray-100 text-gray-700 mt-1">Отклонён</Badge>
                        )}
                      </div>
                    </div>

                    <p className="text-gray-700">{offer.message}</p>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">{formatDate(offer.created_at)}</span>
                      {offer.status === "pending" && (
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleStartChat(offer.task_id, offer.tasker_id)}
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
                            Назначить исполнителем
                          </Button>
                        </div>
                      )}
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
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

      <main className="max-w-4xl mx-auto px-4 py-6">
        {userRole === "tasker" ? <TaskerOffersView /> : <PosterOffersView />}
      </main>
    </div>
  );
}
