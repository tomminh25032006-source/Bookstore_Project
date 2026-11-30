import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { promotionApi } from '@/api/promotion.api';
import { queryKeys } from '@/constants/queryKeys';
import type { PromotionRequest } from '@/types';

export function usePromotions() {
  return useQuery({ queryKey: queryKeys.promotions(), queryFn: promotionApi.list });
}

export function useValidatePromotion() {
  return useMutation({ mutationFn: (maKM: string) => promotionApi.validate(maKM) });
}

export function usePromotionMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: queryKeys.promotions() });
  return {
    create: useMutation({ mutationFn: (data: PromotionRequest) => promotionApi.create(data), onSuccess: invalidate }),
    update: useMutation({
      mutationFn: (data: PromotionRequest) => promotionApi.update(data.maKM, data),
      onSuccess: invalidate,
    }),
    remove: useMutation({ mutationFn: (maKM: string) => promotionApi.remove(maKM), onSuccess: invalidate }),
  };
}
