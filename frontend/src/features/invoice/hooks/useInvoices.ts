import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { invoiceApi } from '@/api/invoice.api';
import { queryKeys } from '@/constants/queryKeys';
import type { InvoiceFilter } from '@/types';

export function useInvoices(filter: InvoiceFilter) {
  return useQuery({
    queryKey: queryKeys.invoices(filter),
    queryFn: () => invoiceApi.search(filter),
    placeholderData: keepPreviousData,
  });
}

export function useInvoice(maHoaDon: string) {
  return useQuery({
    queryKey: queryKeys.invoice(maHoaDon),
    queryFn: () => invoiceApi.get(maHoaDon),
    enabled: !!maHoaDon,
  });
}

export function useInvoicePreview(maDon: string) {
  return useQuery({
    queryKey: queryKeys.invoicePreview(maDon),
    queryFn: () => invoiceApi.preview(maDon),
    enabled: !!maDon,
    retry: false,
  });
}

export function useCreateInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ maDon, tienKhachDua }: { maDon: string; tienKhachDua?: number }) =>
      invoiceApi.create(maDon, tienKhachDua),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['invoices'] });
      qc.invalidateQueries({ queryKey: ['orders'] });
      qc.invalidateQueries({ queryKey: ['reports'] });
    },
  });
}
