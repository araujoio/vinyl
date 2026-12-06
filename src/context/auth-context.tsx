"use client";

import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from "react";
import type { AuthContextType, User } from "@/types/auth";

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({
  children,
  initialUser = null,
}: {
  children: ReactNode;
  initialUser?: User | null;
}) {
  const [user, setUser] = useState<User | null>(initialUser);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const isAuthenticated = Boolean(user);

  const login = useCallback(async (_email?: string, _password?: string) => {
    setIsLoading(true);
    try {
      // Future integration point with Spring Boot (/api/auth/login)
      // No backend logic implemented yet; do not create mock sessions
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      // Future integration point with Spring Boot (/api/auth/logout)
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      login,
      logout,
    }),
    [user, isAuthenticated, isLoading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
