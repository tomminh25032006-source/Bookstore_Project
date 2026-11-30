import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/authStore';
import type { ApiResponse } from '@/types';

/** Lỗi đã chuẩn hóa từ ApiResponse của backend. */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

axiosClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse<unknown>>) => {
    const status = error.response?.status ?? 0;
    const body = error.response?.data;
    const isLoginCall = error.config?.url?.includes('/auth/login');

    // Token hết hạn / tài khoản bị khóa -> đăng xuất và về trang đăng nhập phù hợp
    if (status === 401 && !isLoginCall && useAuthStore.getState().token) {
      useAuthStore.getState().logout();
      const loginPath = window.location.pathname.startsWith('/admin') ? '/admin/login' : '/login';
      window.location.assign(`${loginPath}?expired=1`);
    }

    if (body && typeof body === 'object' && 'code' in body) {
      return Promise.reject(
        new ApiError(status, body.code ?? 'ERROR', body.message ?? 'Đã có lỗi xảy ra', body.details),
      );
    }
    const message =
      status === 0 ? 'Không kết nối được máy chủ. Hãy kiểm tra backend đã chạy chưa.' : 'Đã có lỗi xảy ra';
    return Promise.reject(new ApiError(status, 'NETWORK_ERROR', message));
  },
);

/** Gọi API và trả về trường data của ApiResponse. */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const res = await axiosClient.request<ApiResponse<T>>(config);
  return res.data.data;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Đã có lỗi xảy ra';
}
