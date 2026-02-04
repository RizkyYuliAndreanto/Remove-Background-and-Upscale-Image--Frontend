/**
 * Auth Context
 * Global authentication state management with role-based access
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

// User roles enum
export type UserRole = "user" | "admin" | "premium";

interface User {
  id: string;
  email: string;
  role: UserRole;
  is_premium: boolean;
  is_admin: boolean;
  is_active_status: boolean;
  api_key?: string;
  monthly_quota?: number;
  usage_count?: number;
  last_login?: string;
  created_at?: string;
}

interface AuthContextType {
  user: User | null;
  apiKey: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isPremium: boolean;
  loading: boolean;
  login: (userData: User, apiKey: string) => void;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initAuth = () => {
      try {
        const storedUser = localStorage.getItem("user");
        const storedApiKey = localStorage.getItem("api_key");

        if (storedUser && storedUser !== "undefined" && storedUser !== "null") {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
        }

        if (
          storedApiKey &&
          storedApiKey !== "undefined" &&
          storedApiKey !== "null"
        ) {
          setApiKey(storedApiKey);
        }
      } catch (error) {
        console.error("Error initializing auth:", error);
        localStorage.removeItem("user");
        localStorage.removeItem("api_key");
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = useCallback((userData: User, userApiKey: string) => {
    setUser(userData);
    setApiKey(userApiKey);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("api_key", userApiKey);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setApiKey(null);
    localStorage.removeItem("user");
    localStorage.removeItem("api_key");
    localStorage.removeItem("token");
  }, []);

  const updateUser = useCallback((userData: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...userData };
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const value: AuthContextType = {
    user,
    apiKey,
    isAuthenticated: !!user && !!apiKey,
    isAdmin: user?.role === "admin",
    isPremium: user?.role === "premium" || user?.role === "admin",
    loading,
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
