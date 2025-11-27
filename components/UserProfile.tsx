"use client";

import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Progress } from "./ui/progress";
import {
  ArrowLeft,
  Star,
  CheckCircle,
  Calendar,
  MapPin,
  User,
  Award,
  Briefcase,
  Loader2
} from "lucide-react";
import * as usersApi from "@/lib/api/users";
import * as reviewsApi from "@/lib/api/reviews";

interface Review {
  id: string;
  reviewer_id: string;
  reviewer_name?: string;
  reviewer_avatar?: string;
  rating: number;
  comment: string;
  task_title?: string;
  created_at: string;
}

interface UserProfileData {
  userId: string;
  name: string;
  avatar?: string;
  bio?: string;
  rating: number;
  reviewsCount: number;
  completedTasks: number;
  location?: string;
  memberSince: string;
  reviews: Review[];
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

interface UserProfileProps {
  userId: string;
  onBack: () => void;
}

export function UserProfile({ userId, onBack }: UserProfileProps) {
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [profileResponse, reviewsResponse] = await Promise.all([
        usersApi.getUserProfile(userId),
        reviewsApi.getUserReviews(userId),
      ]);

      if (profileResponse.success && profileResponse.data) {
        const user = profileResponse.data;
        
        let reviews: Review[] = [];
        let ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        let reviewsCount = 0;

        if (reviewsResponse.success && reviewsResponse.data) {
          reviews = reviewsResponse.data.reviews || [];
          reviewsCount = reviewsResponse.data.stats?.totalReviews || 0;
          ratingDistribution = reviewsResponse.data.stats?.ratingDistribution || ratingDistribution;
        }

        setProfile({
          userId: user.id,
          name: user.full_name,
          avatar: user.avatar_url,
          bio: user.bio,
          rating: user.rating || 0,
          reviewsCount,
          completedTasks: user.completed_tasks || 0,
          location: user.location,
          memberSince: user.created_at,
          reviews,
          ratingDistribution,
        });
      } else {
        setError("Пользователь не найден");
      }
    } catch (error: any) {
      console.error("Ошибка загрузки профиля:", error);
      setError(error.error || "Ошибка загрузки профиля");
    } finally {
      setIsLoading(false);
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
    if (!profile) return "";
    const memberDate = new Date(profile.memberSince);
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !profile) {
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
        <div className="flex items-center justify-center py-20">
          <p className="text-gray-500">{error || "Профиль не найден"}</p>
        </div>
      </div>
    );
  }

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
          <div className="flex items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={profile.avatar} />
              <AvatarFallback className="bg-blue-100 text-blue-600 text-3xl">
                <User className="h-12 w-12" />
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 space-y-3">
              <div>
                <h1 className="text-2xl mb-1">{profile.name}</h1>
                {profile.bio && (
                  <p className="text-gray-600">{profile.bio}</p>
                )}
              </div>

              <div className="flex items-center gap-6 flex-wrap">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <span className="text-xl">{profile.rating.toFixed(1)}</span>
                  <span className="text-gray-600">({profile.reviewsCount} отзывов)</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>{profile.completedTasks} выполненных задач</span>
                </div>
              </div>

              <div className="flex items-center gap-6 text-sm text-gray-600 flex-wrap">
                {profile.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{profile.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{getMemberDuration()}</span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center">
                <Award className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl">{profile.completedTasks}</p>
                <p className="text-sm text-gray-600">Выполнено задач</p>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center">
                <Briefcase className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl">{profile.reviewsCount}</p>
                <p className="text-sm text-gray-600">Отзывов</p>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center">
                <Star className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl">{profile.rating.toFixed(1)}</p>
                <p className="text-sm text-gray-600">Средний рейтинг</p>
              </div>
            </div>
          </Card>
        </div>

        <Card className="p-6">
          <Tabs defaultValue="reviews" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="reviews">
                Отзывы ({profile.reviewsCount})
              </TabsTrigger>
              <TabsTrigger value="rating">Рейтинг</TabsTrigger>
            </TabsList>

            <TabsContent value="reviews" className="space-y-4">
              {profile.reviews.map((review) => (
                <Card key={review.id} className="p-5 bg-gray-50">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={review.reviewer_avatar} />
                          <AvatarFallback className="bg-blue-100 text-blue-600">
                            <User className="h-5 w-5" />
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{review.reviewer_name || "Пользователь"}</p>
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
                        {formatDate(review.created_at)}
                      </span>
                    </div>

                    <p className="text-gray-700">{review.comment}</p>
                    
                    {review.task_title && (
                      <Badge variant="outline" className="text-xs">
                        {review.task_title}
                      </Badge>
                    )}
                  </div>
                </Card>
              ))}

              {profile.reviews.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  Пока нет отзывов
                </div>
              )}
            </TabsContent>

            <TabsContent value="rating" className="space-y-4">
              <div className="text-center mb-6">
                <div className="text-5xl mb-2">{profile.rating.toFixed(1)}</div>
                <div className="flex items-center justify-center gap-1 mb-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-6 w-6 ${
                        i < Math.round(profile.rating)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-gray-600">На основе {profile.reviewsCount} отзывов</p>
              </div>

              <div className="space-y-3">
                {[5, 4, 3, 2, 1].map((stars) => {
                  const count = profile.ratingDistribution[stars as keyof typeof profile.ratingDistribution];
                  const percentage = profile.reviewsCount > 0 
                    ? (count / profile.reviewsCount) * 100 
                    : 0;

                  return (
                    <div key={stars} className="flex items-center gap-3">
                      <div className="flex items-center gap-1 w-20">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm">{stars}</span>
                      </div>
                      <Progress value={percentage} className="flex-1 h-2" />
                      <span className="text-sm text-gray-600 w-12 text-right">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </main>
    </div>
  );
}
