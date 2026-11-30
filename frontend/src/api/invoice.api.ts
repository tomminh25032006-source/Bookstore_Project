import type { Invoice, InvoiceDetail, InvoiceFilter, InvoicePreview, Page } from '@/types';
import { cleanParams } from '@/utils/format';
import { request } from './axiosClient';

export const invoiceApi = {
  preview: (maDon: string) => request<InvoicePreview>({ url: '/staff/invoices/preview', params: { maDon } }),

  /** tienKhachDua bỏ trống với đơn chuyển khoản */
  create: (maDon: string, tienKhachDua?: number) =>
    request<InvoiceDetail>({ method: 'POST', url: '/staff/invoices', data: { maDon, tienKhachDua } }),

  search: (filter: InvoiceFilter) =>
    request<Page<Invoice>>({ url: '/staff/invoices', params: cleanParams(filter) }),

  get: (maHoaDon: string) => request<InvoiceDetail>({ url: `/staff/invoices/${maHoaDon}` }),
};
