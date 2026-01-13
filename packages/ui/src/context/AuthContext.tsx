import { createContext, useContext, useState } from "react";
import { apiClient, clearAuthToken, getAuthToken, setAuthToken } from "../lib/apiClient";

type User = {
  id: string;
  role: "admin" | "advertiser" | "publisher";
};

type AuthContextValue = {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return getAuthToken() || null;
    } catch {
      return null;
    }
  });
  
  const [user, setUser] = useState<User | null>(() => {
    try {
      const storedUser = localStorage.getItem("kridaiAdsUser");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });

  const login = async (email: string, password: string) => {
    const response = await apiClient.post<{ token: string; user: User }>("/auth/login", { email, password }, { skipAuth: true });
    setAuthToken(response.token);
    setToken(response.token);
    setUser(response.user);
    localStorage.setItem("kridaiAdsUser", JSON.stringify(response.user));
    return response.user;
  };

  const logout = () => {
    clearAuthToken();
    setToken(null);
    setUser(null);
    localStorage.removeItem("kridaiAdsUser");
  };

  return <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
