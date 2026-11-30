import type { Promotion, PromotionRequest } from '@/types';
import { request } from './axiosClient';

export const promotionApi = {
  validate: (maKM: string) => request<Promotion>({ method: 'POST', url: '/promotions/validate', data: { maKM } }),

  list: () => request<Promotion[]>({ url: '/staff/promotions' }),

  create: (data: PromotionRequest) => request<Promotion>({ method: 'POST', url: '/staff/promotions', data }),

  update: (maKM: string, data: PromotionRequest) =>
    request<Promotion>({ method: 'PUT', url: `/staff/promotions/${encodeURIComponent(maKM)}`, data }),

  remove: (maKM: string) =>
    request<void>({ method: 'DELETE', url: `/staff/promotions/${encodeURIComponent(maKM)}` }),
};
