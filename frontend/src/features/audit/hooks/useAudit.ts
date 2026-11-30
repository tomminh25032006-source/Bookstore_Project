import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { auditApi } from '@/api/audit.api';
import { queryKeys } from '@/constants/queryKeys';
import type { AuditLogFilter } from '@/types';

export function useAdminOverview() {
  return useQuery({ queryKey: queryKeys.adminOverview(), queryFn: auditApi.overview, refetchInterval: 30_000 });
}

export function useAuditLogs(filter: AuditLogFilter) {
  return useQuery({
    queryKey: queryKeys.auditLogs(filter),
    queryFn: () => auditApi.logs(filter),
    placeholderData: keepPreviousData,
  });
}
