import { redirect } from "next/navigation";

export default function Page() {
  redirect("/login");
}

// 'use client'
// import { useState } from "react";
// import { OnboardingWelcome } from "@/components/OnboardingWelcome";
// import { OnboardingFeatures } from "@/components/OnboardingFeatures";
// import { OnboardingRoleSelection } from "@/components/OnboardingRoleSelection";
// import { OnboardingComplete } from "@/components/OnboardingComplete";
// import { HomePage } from "@/components/HomePage";
// import { TaskList } from "@/components/TaskList";
// import { TaskDetail } from "@/components/TaskDetail";
// import { CreateTask } from "@/components/CreateTask";
// import { MyOffers } from "@/components/MyOffers";
// import { ReviewForm } from "@/components/ReviewForm";
// import { UserProfile } from "@/components/UserProfile";
// import { MyProfile } from "@/components/MyProfile";
// import { EditProfile } from "@/components/EditProfile";
// import { Login } from "@/components/Login";
// import { Register } from "@/components/Register";

// type OnboardingStep = "welcome" | "features" | "role" | "complete";
// type UserRole = "poster" | "tasker" | null;
// type AppScreen = "login" | "register" | "onboarding" | "home" | "task_list" | "task_detail" | "create_task" | "my_offers" | "review_form" | "user_profile" | "my_profile" | "edit_profile";

// export default function Home() {
//   const [currentScreen, setCurrentScreen] = useState<AppScreen>("login");
//   const [currentStep, setCurrentStep] = useState<OnboardingStep>("welcome");
//   const [selectedRole, setSelectedRole] = useState<UserRole>(null);
//   const [selectedCategory, setSelectedCategory] = useState<{ id: string; name: string } | null>(null);
//   const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
//   const [isAuthenticated, setIsAuthenticated] = useState(false);
  
//   // Моковый ID текущего пользователя
//   const currentUserId = "user1";

//   const handleLogin = (email: string, password: string) => {
//     console.log("Login attempt:", { email, password });
//     // Здесь будет логика аутентификации
//     setIsAuthenticated(true);
//     setCurrentScreen("onboarding");
//   };

//   const handleRegister = (name: string, email: string, password: string) => {
//     console.log("Register attempt:", { name, email, password });
//     // Здесь будет логика регистрации
//     setIsAuthenticated(true);
//     setCurrentScreen("onboarding");
//   };

//   const handleRoleSelection = (role: UserRole) => {
//     setSelectedRole(role);
//     setCurrentStep("complete");
//   };

//   const handleComplete = () => {
//     setCurrentScreen("home");
//   };

//   const handleCategoryClick = (categoryId: string) => {
//     const categoryNames: Record<string, string> = {
//       repair: "Ремонт и строительство",
//       delivery: "Доставка",
//       courier: "Курьерские поручения",
//       cleaning: "Уборка",
//       education: "Репетиторы и обучение",
//       it: "IT и цифровые услуги",
//       beauty: "Красота и здоровье",
//       media: "Фото / Видео / Дизайн",
//       auto: "Автоуслуги",
//       legal: "Юридические и финансовые",
//       other: "Прочее"
//     };
    
//     setSelectedCategory({ id: categoryId, name: categoryNames[categoryId] });
//     setCurrentScreen("task_list");
//   };

//   const handleCreateTask = () => {
//     setCurrentScreen("create_task");
//   };

//   const handleTaskClick = (taskId: string) => {
//     setSelectedTaskId(taskId);
//     setCurrentScreen("task_detail");
//   };

//   const handleSubmitTask = (taskData: any) => {
//     console.log("Task submitted:", taskData);
//     // Здесь будет логика отправки задачи на сервер
//     alert("Задача успешно опубликована!");
//     setCurrentScreen("home");
//   };

//   const handleViewOffers = () => {
//     setCurrentScreen("my_offers");
//   };

//   const handleViewProfile = (userId?: string) => {
//     if (userId && userId !== currentUserId) {
//       // Просмотр профиля другого пользовател��
//       setCurrentScreen("user_profile");
//     } else {
//       // Просмотр своего профиля
//       setCurrentScreen("my_profile");
//     }
//   };

//   const handleEditProfile = () => {
//     setCurrentScreen("edit_profile");
//   };

//   const handleSaveProfile = (data: any) => {
//     console.log("Profile updated:", data);
//     alert("Профиль успешно обновлен!");
//     setCurrentScreen("my_profile");
//   };

//   const handleReviewUser = () => {
//     setCurrentScreen("review_form");
//   };

//   const handleSubmitReview = (rating: number, comment: string) => {
//     console.log("Review submitted:", { rating, comment });
//     alert("Отзыв успешно опубликован!");
//     setCurrentScreen("home");
//   };

//   if (currentScreen === "home") {
//     return <HomePage onCategoryClick={handleCategoryClick} onCreateTask={handleCreateTask} onViewOffers={handleViewOffers} onViewProfile={handleViewProfile} />;
//   }

//   if (currentScreen === "task_list") {
//     return (
//       <TaskList
//         categoryId={selectedCategory?.id}
//         categoryName={selectedCategory?.name}
//         onBack={() => setCurrentScreen("home")}
//         onTaskClick={handleTaskClick}
//       />
//     );
//   }

//   if (currentScreen === "task_detail" && selectedTaskId) {
//     return (
//       <TaskDetail
//         taskId={selectedTaskId}
//         currentUserId={currentUserId}
//         onBack={() => setCurrentScreen("task_list")}
//       />
//     );
//   }

//   if (currentScreen === "create_task") {
//     return (
//       <CreateTask
//         onBack={() => setCurrentScreen("home")}
//         onSubmit={handleSubmitTask}
//       />
//     );
//   }

//   if (currentScreen === "my_offers" && selectedRole) {
//     return (
//       <MyOffers
//         userRole={selectedRole}
//         onBack={() => setCurrentScreen("home")}
//         onTaskClick={handleTaskClick}
//       />
//     );
//   }

//   if (currentScreen === "review_form") {
//     return (
//       <ReviewForm
//         taskTitle="Сборка мебели IKEA"
//         revieweeId="tasker1"
//         revieweeName="Дмитрий Иванов"
//         revieweeRole="tasker"
//         onBack={() => setCurrentScreen("home")}
//         onSubmit={handleSubmitReview}
//       />
//     );
//   }

//   if (currentScreen === "user_profile") {
//     return (
//       <UserProfile
//         userId="user1"
//         onBack={() => setCurrentScreen("home")}
//       />
//     );
//   }

//   if (currentScreen === "my_profile") {
//     return (
//       <MyProfile
//         onBack={() => setCurrentScreen("home")}
//         onEditProfile={handleEditProfile}
//         onTaskClick={handleTaskClick}
//       />
//     );
//   }

//   if (currentScreen === "edit_profile") {
//     return (
//       <EditProfile
//         onBack={() => setCurrentScreen("my_profile")}
//         onSave={handleSaveProfile}
//       />
//     );
//   }

//   if (currentScreen === "login") {
//     return (
//       <Login
//         onLogin={handleLogin}
//         onGoToRegister={() => setCurrentScreen("register")}
//       />
//     );
//   }

//   if (currentScreen === "register") {
//     return (
//       <Register
//         onRegister={handleRegister}
//         onGoToLogin={() => setCurrentScreen("login")}
//       />
//     );
//   }

//   return (
//     <div className="min-h-screen">
//       {currentStep === "welcome" && (
//         <OnboardingWelcome onNext={() => setCurrentStep("features")} />
//       )}
      
//       {currentStep === "features" && (
//         <OnboardingFeatures 
//           onNext={() => setCurrentStep("role")} 
//           onBack={() => setCurrentStep("welcome")}
//         />
//       )}
      
//       {currentStep === "role" && (
//         <OnboardingRoleSelection 
//           onSelectRole={handleRoleSelection}
//           onBack={() => setCurrentStep("features")}
//         />
//       )}
      
//       {currentStep === "complete" && selectedRole && (
//         <OnboardingComplete 
//           role={selectedRole}
//           onComplete={handleComplete}
//           onBack={() => setCurrentStep("role")}
//         />
//       )}
//     </div>
//   );
// }