import type { Page, Role, User, UserFilter } from '@/types';
import { cleanParams } from '@/utils/format';
import { request } from './axiosClient';

export const userApi = {
  search: (filter: UserFilter) => request<Page<User>>({ url: '/admin/users', params: cleanParams(filter) }),

  create: (data: { tenDangNhap: string; matKhau: string; vaiTro: Role }) =>
    request<User>({ method: 'POST', url: '/admin/users', data }),

  update: (maTK: string, data: { tenDangNhap: string; vaiTro: Role }) =>
    request<User>({ method: 'PUT', url: `/admin/users/${maTK}`, data }),

  resetPassword: (maTK: string, matKhauMoi: string) =>
    request<void>({ method: 'PATCH', url: `/admin/users/${maTK}/reset-password`, data: { matKhauMoi } }),

  lock: (maTK: string) => request<User>({ method: 'PATCH', url: `/admin/users/${maTK}/lock` }),

  unlock: (maTK: string) => request<User>({ method: 'PATCH', url: `/admin/users/${maTK}/unlock` }),
};
