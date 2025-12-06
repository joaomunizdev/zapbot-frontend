"use client";

import { useRouter } from "next/navigation";
import { createContext, startTransition, useCallback, useContext, useEffect, useState } from "react";
import { setUnauthorizedHandler } from "@/lib/api-client";

type AuthContextValue = {
  token: string | null;
  tokenType: string;
  isAuthenticated: boolean;
  isBootstrapped: boolean;
  login: (payload: { accessToken: string; tokenType?: string; remember?: boolean }) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
type LoginArgs = Parameters<AuthContextValue["login"]>[0];

const STORAGE_TOKEN = "zapbot.access_token";
const STORAGE_TOKEN_TYPE = "zapbot.token_type";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [tokenType, setTokenType] = useState("Bearer");
  const [bootstrapped, setBootstrapped] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedToken = window.localStorage.getItem(STORAGE_TOKEN);
    const storedTokenType = window.localStorage.getItem(STORAGE_TOKEN_TYPE);
    startTransition(() => {
      if (storedToken) {
        setToken(storedToken);
        setTokenType(storedTokenType ?? "Bearer");
      }
      setBootstrapped(true);
    });
  }, []);

  const login = useCallback(({ accessToken, tokenType: nextTokenType = "Bearer", remember = true }: LoginArgs) => {
    setToken(accessToken);
    setTokenType(nextTokenType);
    if (remember && typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_TOKEN, accessToken);
      window.localStorage.setItem(STORAGE_TOKEN_TYPE, nextTokenType);
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_TOKEN);
      window.localStorage.removeItem(STORAGE_TOKEN_TYPE);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
      router.replace("/");
    });
    return () => {
      setUnauthorizedHandler(null);
    };
  }, [logout, router]);

  return (
    <AuthContext.Provider
      value={{
        token,
        tokenType,
        isAuthenticated: Boolean(token),
        isBootstrapped: bootstrapped,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
