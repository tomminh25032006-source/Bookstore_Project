import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { profileApi } from '@/api/profile.api';
import { queryKeys } from '@/constants/queryKeys';
import { useAuthStore } from '@/stores/authStore';
import type { AddressRequest, ProfileRequest } from '@/types';

export function useProfile() {
  return useQuery({ queryKey: queryKeys.profile(), queryFn: profileApi.get });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: (data: ProfileRequest) => profileApi.update(data),
    onSuccess: (user) => {
      setUser(user); // tên hiển thị trên header cập nhật ngay
      qc.setQueryData(queryKeys.profile(), user);
    },
  });
}

export function useChangePassword() {
  return useMutation({ mutationFn: profileApi.changePassword });
}

export function useAddresses(enabled = true) {
  return useQuery({ queryKey: queryKeys.addresses(), queryFn: profileApi.addresses, enabled });
}

export function useAddressMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: queryKeys.addresses() });
  return {
    create: useMutation({ mutationFn: (data: AddressRequest) => profileApi.createAddress(data), onSuccess: invalidate }),
    update: useMutation({
      mutationFn: ({ maDC, data }: { maDC: string; data: AddressRequest }) => profileApi.updateAddress(maDC, data),
      onSuccess: invalidate,
    }),
    setDefault: useMutation({ mutationFn: (maDC: string) => profileApi.setDefault(maDC), onSuccess: invalidate }),
    remove: useMutation({ mutationFn: (maDC: string) => profileApi.removeAddress(maDC), onSuccess: invalidate }),
  };
}
