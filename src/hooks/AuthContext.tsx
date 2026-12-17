import React, { createContext, useContext, useState, useEffect } from "react";
import { DEMO_ADMIN_USER, DEMO_MODE } from "../mock/demoData";

interface AuthContextType {
  user: { username: string; [key: string]: any } | null;
  login: (user: { username: string; [key: string]: any }) => void;
  logoutContext: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<{ username: string; [key: string]: any } | null>(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      return JSON.parse(storedUser);
    }
    if (DEMO_MODE) {
      localStorage.setItem("user", JSON.stringify(DEMO_ADMIN_USER));
      return DEMO_ADMIN_USER;
    }
    return null;
  });

  // Load user from localStorage on initial load
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else if (DEMO_MODE) {
      localStorage.setItem("user", JSON.stringify(DEMO_ADMIN_USER));
      setUser(DEMO_ADMIN_USER);
    }
  }, []);

  const login = (userData: { username: string; [key: string]: any }) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData)); // Lưu vào localStorage
  };

  const logoutContext = () => {
    setUser(null);
    localStorage.removeItem("user"); // Xóa khỏi localStorage
  };

  return (
    <AuthContext.Provider value={{ user, login, logoutContext }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
