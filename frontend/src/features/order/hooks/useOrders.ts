import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { orderApi } from '@/api/order.api';
import { queryKeys } from '@/constants/queryKeys';
import type { CreateOrderRequest, OrderFilter } from '@/types';

/** Sau khi duyệt / hủy, tồn kho thay đổi (trigger) nên làm mới cả sách, báo cáo. */
function useInvalidateOrderData() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ['orders'] });
    qc.invalidateQueries({ queryKey: ['books'] });
    qc.invalidateQueries({ queryKey: ['reports'] });
  };
}

// ----- Người mua hàng -----
export function useMyOrders(filter: OrderFilter) {
  return useQuery({
    queryKey: queryKeys.myOrders(filter),
    queryFn: () => orderApi.listMine(filter),
    placeholderData: keepPreviousData,
  });
}

export function useMyOrder(maDon: string) {
  return useQuery({ queryKey: queryKeys.myOrder(maDon), queryFn: () => orderApi.getMine(maDon), enabled: !!maDon });
}

export function useMyOrderInvoice(maDon: string) {
  return useQuery({
    queryKey: queryKeys.myOrderInvoice(maDon),
    queryFn: () => orderApi.getMyInvoice(maDon),
    enabled: !!maDon,
    retry: false,
  });
}

export function useCreateOrder() {
  const invalidate = useInvalidateOrderData();
  return useMutation({ mutationFn: (data: CreateOrderRequest) => orderApi.create(data), onSuccess: invalidate });
}

export function useCancelMyOrder() {
  const invalidate = useInvalidateOrderData();
  return useMutation({
    mutationFn: ({ maDon, lyDo }: { maDon: string; lyDo: string }) => orderApi.cancelMine(maDon, lyDo),
    onSuccess: invalidate,
  });
}

// ----- Nhân viên bán hàng -----
export function useStaffOrders(filter: OrderFilter, enabled = true) {
  return useQuery({
    queryKey: queryKeys.staffOrders(filter),
    queryFn: () => orderApi.search(filter),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useStaffOrder(maDon: string) {
  return useQuery({ queryKey: queryKeys.staffOrder(maDon), queryFn: () => orderApi.get(maDon), enabled: !!maDon });
}

export function useApproveOrder() {
  const invalidate = useInvalidateOrderData();
  return useMutation({ mutationFn: (maDon: string) => orderApi.approve(maDon), onSettled: invalidate });
}

export function useConfirmPayment() {
  const invalidate = useInvalidateOrderData();
  return useMutation({ mutationFn: (maDon: string) => orderApi.confirmPayment(maDon), onSettled: invalidate });
}

export function useConfirmRefund() {
  const invalidate = useInvalidateOrderData();
  return useMutation({ mutationFn: (maDon: string) => orderApi.confirmRefund(maDon), onSettled: invalidate });
}

export function useShipOrder() {
  const invalidate = useInvalidateOrderData();
  return useMutation({ mutationFn: (maDon: string) => orderApi.ship(maDon), onSettled: invalidate });
}

export function useDeliveryFailed() {
  const invalidate = useInvalidateOrderData();
  return useMutation({
    mutationFn: ({ maDon, lyDo }: { maDon: string; lyDo: string }) => orderApi.deliveryFailed(maDon, lyDo),
    onSettled: invalidate,
  });
}

export function useCancelOrder() {
  const invalidate = useInvalidateOrderData();
  return useMutation({
    mutationFn: ({ maDon, lyDo }: { maDon: string; lyDo: string }) => orderApi.cancel(maDon, lyDo),
    onSettled: invalidate,
  });
}
