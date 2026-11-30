import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/api/axiosClient';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: true,
      // Không thử lại với lỗi nghiệp vụ (4xx) – chỉ thử lại khi mất kết nối / lỗi server
      retry: (count, error) => count < 2 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
    },
  },
});
