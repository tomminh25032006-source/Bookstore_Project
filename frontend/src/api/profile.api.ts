import type { Address, AddressRequest, ProfileRequest, User } from '@/types';
import { request } from './axiosClient';

export const profileApi = {
  get: () => request<User>({ url: '/profile' }),

  update: (data: ProfileRequest) => request<User>({ method: 'PUT', url: '/profile', data }),

  changePassword: (data: { matKhauCu: string; matKhauMoi: string }) =>
    request<void>({ method: 'PUT', url: '/auth/change-password', data }),

  // ----- Sổ địa chỉ (người mua) -----
  addresses: () => request<Address[]>({ url: '/profile/addresses' }),

  createAddress: (data: AddressRequest) => request<Address>({ method: 'POST', url: '/profile/addresses', data }),

  updateAddress: (maDC: string, data: AddressRequest) =>
    request<Address>({ method: 'PUT', url: `/profile/addresses/${maDC}`, data }),

  setDefault: (maDC: string) => request<Address>({ method: 'PATCH', url: `/profile/addresses/${maDC}/default` }),

  removeAddress: (maDC: string) => request<void>({ method: 'DELETE', url: `/profile/addresses/${maDC}` }),
};
