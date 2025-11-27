"use client";
import { createContext, useContext, useState, useEffect } from "react";

type UserRole = "poster" | "tasker" | null;
type Category = { id: string; name: string } | null;

interface User {
  id: string;
  name: string;
  email: string;
  avatar_url?: string | null;
  role?: string;
}

interface AppContextType {
  isAuthenticated: boolean;
  setIsAuthenticated: (v: boolean) => void;
  selectedRole: UserRole;
  setSelectedRole: (r: UserRole) => void;
  selectedCategory: Category;
  setSelectedCategory: (c: Category) => void;
  selectedTaskId: string | null;
  setSelectedTaskId: (id: string | null) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  currentUserId: string;
  user: User | null;
  setUser: (user: User | null) => void;
  accessToken: string | null;
  setAccessToken: (token: string | null) => void;
  isLoading: boolean;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("accessToken");
    const storedUser = localStorage.getItem("user");
    
    if (storedToken && storedUser) {
      try {
        setAccessToken(storedToken);
        setUser(JSON.parse(storedUser));
        setIsAuthenticated(true);
      } catch (e) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (accessToken && user) {
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("user", JSON.stringify(user));
    }
  }, [accessToken, user]);

  const currentUserId = user?.id || "";

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        setIsAuthenticated,
        selectedRole,
        setSelectedRole,
        selectedCategory,
        setSelectedCategory,
        selectedTaskId,
        setSelectedTaskId,
        searchQuery,
        setSearchQuery,
        currentUserId,
        user,
        setUser,
        accessToken,
        setAccessToken,
        isLoading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
};
