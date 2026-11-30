import type { Book, ReportGroupBy, ReportRange, ReportSummary, RevenuePoint, TopBook } from '@/types';
import { cleanParams } from '@/utils/format';
import { request } from './axiosClient';

export const reportApi = {
  summary: (range: ReportRange) =>
    request<ReportSummary>({ url: '/staff/reports/summary', params: cleanParams(range) }),

  revenue: (range: ReportRange, groupBy: ReportGroupBy) =>
    request<RevenuePoint[]>({ url: '/staff/reports/revenue', params: cleanParams({ ...range, groupBy }) }),

  topBooks: (range: ReportRange, limit = 5) =>
    request<TopBook[]>({ url: '/staff/reports/top-books', params: cleanParams({ ...range, limit }) }),

  lowStock: (threshold: number) => request<Book[]>({ url: '/staff/reports/low-stock', params: { threshold } }),
};
