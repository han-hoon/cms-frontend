"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/shared/api";
import {
  getToken,
  setToken,
  getStoredUser,
  setStoredUser,
  clearAuth,
  type StoredUser,
} from "@/shared/api";
import type { LoginRequest } from "@/entities/user";
import type { ApiResponse } from "@/shared/types";

interface LoginResponseData {
  token: string;
  username: string;
  name: string;
  role: string;
}

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<StoredUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    const storedUser = getStoredUser();
    if (token && storedUser) {
      setUser(storedUser);
    }
    setLoading(false);
  }, []);

  const login = useCallback(
    async (request: LoginRequest) => {
      const { data } = await api.post<ApiResponse<LoginResponseData>>(
        "/auth/login",
        request
      );
      const result = data.data!;
      setToken(result.token);
      const storedUser: StoredUser = {
        username: result.username,
        name: result.name,
        role: result.role,
      };
      setStoredUser(storedUser);
      setUser(storedUser);
      router.push("/dashboard");
    },
    [router]
  );

  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
    router.push("/login");
  }, [router]);

  return { user, loading, login, logout, isAuthenticated: !!user };
}
