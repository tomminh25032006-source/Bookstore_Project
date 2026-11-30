import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getErrorMessage } from '@/api/axiosClient';
import { FormField } from '@/components/ui/FormField';
import { Modal } from '@/components/ui/Modal';
import { toast } from '@/stores/toastStore';
import type { User } from '@/types';
import { resetPasswordSchema, type ResetPasswordForm } from '@/utils/validators';
import { useUserMutations } from '../hooks/useUsers';

export function ResetPasswordModal({ user, onClose }: { user: User | null; onClose: () => void }) {
  const { resetPassword } = useUserMutations();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordForm>({ resolver: zodResolver(resetPasswordSchema) });

  useEffect(() => {
    if (user) reset({ matKhauMoi: '' });
  }, [user, reset]);

  const onSubmit = async ({ matKhauMoi }: ResetPasswordForm) => {
    if (!user) return;
    try {
      await resetPassword.mutateAsync({ maTK: user.maTK, matKhauMoi });
      toast.success(`Đã đặt lại mật khẩu cho ${user.tenDangNhap}`);
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Modal open={!!user} title={`Đặt lại mật khẩu – ${user?.tenDangNhap ?? ''}`} onClose={onClose} size="sm">
      <form className="stack" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Mật khẩu mới" htmlFor="r-password" error={errors.matKhauMoi}>
          <input id="r-password" type="password" className="input" autoComplete="new-password" {...register('matKhauMoi')} />
        </FormField>
        <div className="form-actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
            Đặt lại
          </button>
        </div>
      </form>
    </Modal>
  );
}
