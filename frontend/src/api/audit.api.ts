import type { AdminOverview, AuditLog, AuditLogFilter, Page } from '@/types';
import { cleanParams } from '@/utils/format';
import { request } from './axiosClient';

export const auditApi = {
  overview: () => request<AdminOverview>({ url: '/admin/overview' }),

  logs: (filter: AuditLogFilter) => request<Page<AuditLog>>({ url: '/admin/logs', params: cleanParams(filter) }),
};
