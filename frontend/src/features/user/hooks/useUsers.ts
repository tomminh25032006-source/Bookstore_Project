import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userApi } from '@/api/user.api';
import { queryKeys } from '@/constants/queryKeys';
import type { Role, UserFilter } from '@/types';

export function useUsers(filter: UserFilter) {
  return useQuery({
    queryKey: queryKeys.users(filter),
    queryFn: () => userApi.search(filter),
    placeholderData: keepPreviousData,
  });
}

export function useUserMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['users'] });
  return {
    create: useMutation({
      mutationFn: (data: { tenDangNhap: string; matKhau: string; vaiTro: Role }) => userApi.create(data),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ maTK, ...data }: { maTK: string; tenDangNhap: string; vaiTro: Role }) =>
        userApi.update(maTK, data),
      onSuccess: invalidate,
    }),
    resetPassword: useMutation({
      mutationFn: ({ maTK, matKhauMoi }: { maTK: string; matKhauMoi: string }) =>
        userApi.resetPassword(maTK, matKhauMoi),
    }),
    lock: useMutation({ mutationFn: (maTK: string) => userApi.lock(maTK), onSuccess: invalidate }),
    unlock: useMutation({ mutationFn: (maTK: string) => userApi.unlock(maTK), onSuccess: invalidate }),
  };
}
