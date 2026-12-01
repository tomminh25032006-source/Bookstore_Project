import type { AuditLogFilter, BookFilter, InvoiceFilter, OrderFilter, ReportRange, UserFilter } from '@/types';

/** Query key thống nhất cho TanStack Query – invalidate theo tiền tố ('books', 'orders'...). */
export const queryKeys = {
  books: (f?: BookFilter) => ['books', 'list', f] as const,
  book: (id: string) => ['books', 'detail', id] as const,
  categories: () => ['books', 'categories'] as const,
  myOrders: (f?: OrderFilter) => ['orders', 'my', f] as const,
  myOrder: (id: string) => ['orders', 'my', 'detail', id] as const,
  myOrderInvoice: (id: string) => ['orders', 'my', 'invoice', id] as const,
  staffOrders: (f?: OrderFilter) => ['orders', 'staff', f] as const,
  staffOrder: (id: string) => ['orders', 'staff', 'detail', id] as const,
  invoices: (f?: InvoiceFilter) => ['invoices', 'list', f] as const,
  invoice: (id: string) => ['invoices', 'detail', id] as const,
  invoicePreview: (maDon: string) => ['invoices', 'preview', maDon] as const,
  promotions: () => ['promotions'] as const,
  reportSummary: (r: ReportRange) => ['reports', 'summary', r] as const,
  reportRevenue: (r: ReportRange, groupBy: string) => ['reports', 'revenue', r, groupBy] as const,
  reportTopBooks: (r: ReportRange) => ['reports', 'top-books', r] as const,
  reportLowStock: () => ['reports', 'low-stock'] as const,
  users: (f?: UserFilter) => ['users', f] as const,
  profile: () => ['profile'] as const,
  addresses: () => ['profile', 'addresses'] as const,
  auditLogs: (f?: AuditLogFilter) => ['audit', 'logs', f] as const,
  adminOverview: () => ['audit', 'overview'] as const,
};
