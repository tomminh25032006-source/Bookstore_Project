import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { reportApi } from '@/api/report.api';
import { LOW_STOCK_THRESHOLD } from '@/constants/labels';
import { queryKeys } from '@/constants/queryKeys';
import type { ReportGroupBy, ReportRange } from '@/types';

export function useReportSummary(range: ReportRange) {
  return useQuery({
    queryKey: queryKeys.reportSummary(range),
    queryFn: () => reportApi.summary(range),
    placeholderData: keepPreviousData,
  });
}

export function useRevenue(range: ReportRange, groupBy: ReportGroupBy) {
  return useQuery({
    queryKey: queryKeys.reportRevenue(range, groupBy),
    queryFn: () => reportApi.revenue(range, groupBy),
    placeholderData: keepPreviousData,
  });
}

export function useTopBooks(range: ReportRange) {
  return useQuery({
    queryKey: queryKeys.reportTopBooks(range),
    queryFn: () => reportApi.topBooks(range, 5),
    placeholderData: keepPreviousData,
  });
}

export function useLowStock() {
  return useQuery({ queryKey: queryKeys.reportLowStock(), queryFn: () => reportApi.lowStock(LOW_STOCK_THRESHOLD) });
}
