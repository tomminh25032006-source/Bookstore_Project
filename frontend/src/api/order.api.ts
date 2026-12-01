import type { CreateOrderRequest, OrderDetail, OrderFilter, OrderSummary, Page } from '@/types';
import { cleanParams } from '@/utils/format';
import { request } from './axiosClient';

export const orderApi = {
  // ----- Người mua hàng -----
  create: (data: CreateOrderRequest) => request<OrderDetail>({ method: 'POST', url: '/orders', data }),

  listMine: (filter: OrderFilter) =>
    request<Page<OrderSummary>>({ url: '/orders/my', params: cleanParams(filter) }),

  getMine: (maDon: string) => request<OrderDetail>({ url: `/orders/my/${maDon}` }),

  getMyInvoice: (maDon: string) => request<import('@/types').InvoiceDetail>({ url: `/orders/my/${maDon}/invoice` }),

  cancelMine: (maDon: string, lyDo: string) =>
    request<OrderDetail>({ method: 'PATCH', url: `/orders/my/${maDon}/cancel`, data: { lyDo } }),

  // ----- Nhân viên bán hàng -----
  search: (filter: OrderFilter) =>
    request<Page<OrderSummary>>({ url: '/staff/orders', params: cleanParams(filter) }),

  get: (maDon: string) => request<OrderDetail>({ url: `/staff/orders/${maDon}` }),

  approve: (maDon: string) => request<OrderDetail>({ method: 'PATCH', url: `/staff/orders/${maDon}/approve` }),

  cancel: (maDon: string, lyDo: string) =>
    request<OrderDetail>({ method: 'PATCH', url: `/staff/orders/${maDon}/cancel`, data: { lyDo } }),

  ship: (maDon: string) => request<OrderDetail>({ method: 'PATCH', url: `/staff/orders/${maDon}/ship` }),

  deliveryFailed: (maDon: string, lyDo: string) =>
    request<OrderDetail>({ method: 'PATCH', url: `/staff/orders/${maDon}/delivery-failed`, data: { lyDo } }),

  confirmPayment: (maDon: string) =>
    request<OrderDetail>({ method: 'PATCH', url: `/staff/orders/${maDon}/confirm-payment` }),

  confirmRefund: (maDon: string) =>
    request<OrderDetail>({ method: 'PATCH', url: `/staff/orders/${maDon}/confirm-refund` }),
};
