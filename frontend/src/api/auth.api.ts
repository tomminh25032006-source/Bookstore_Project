import type { LoginResponse, User } from '@/types';
import { request } from './axiosClient';

export const authApi = {
  login: (tenDangNhap: string, matKhau: string) =>
    request<LoginResponse>({ method: 'POST', url: '/auth/login', data: { tenDangNhap, matKhau } }),

  register: (data: { tenDangNhap: string; matKhau: string; xacNhanMatKhau: string; hoTen?: string }) =>
    request<User>({ method: 'POST', url: '/auth/register', data }),

  me: () => request<User>({ url: '/auth/me' }),

  changePassword: (data: { matKhauCu: string; matKhauMoi: string }) =>
    request<void>({ method: 'PUT', url: '/auth/change-password', data }),
};
