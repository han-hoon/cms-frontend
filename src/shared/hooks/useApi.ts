"use client";

import { useState, useCallback } from "react";
import type { AxiosError } from "axios";
import type { ApiResponse } from "@/shared/types";

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T>() {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const execute = useCallback(
    async (apiCall: () => Promise<{ data: ApiResponse<T> }>) => {
      setState({ data: null, loading: true, error: null });
      try {
        const response = await apiCall();
        setState({
          data: response.data.data ?? null,
          loading: false,
          error: null,
        });
        return response.data;
      } catch (err) {
        const axiosError = err as AxiosError<ApiResponse<never>>;
        const message =
          axiosError.response?.data?.message ||
          "요청 처리 중 오류가 발생했습니다.";
        setState({ data: null, loading: false, error: message });
        throw err;
      }
    },
    []
  );

  return { ...state, execute };
}
