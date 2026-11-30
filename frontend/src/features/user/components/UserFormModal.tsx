import { forwardRef, useEffect, type SelectHTMLAttributes } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getErrorMessage } from '@/api/axiosClient';
import { FormField } from '@/components/ui/FormField';
import { Modal } from '@/components/ui/Modal';
import { ROLE_LABEL } from '@/constants/labels';
import { toast } from '@/stores/toastStore';
import type { Role, User } from '@/types';
import { createUserSchema, updateUserSchema, type CreateUserForm, type UpdateUserForm } from '@/utils/validators';
import { useUserMutations } from '../hooks/useUsers';

const ROLES = Object.keys(ROLE_LABEL) as Role[];

/** forwardRef để react-hook-form gắn được ref vào thẻ select (không có thì form không đọc được giá trị). */
const RoleSelect = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function RoleSelect(props, ref) {
  return (
    <select ref={ref} className="select" {...props}>
      {ROLES.map((r) => (
        <option key={r} value={r}>
          {ROLE_LABEL[r]}
        </option>
      ))}
    </select>
  );
});

export function CreateUserModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { create } = useUserMutations();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserForm>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { tenDangNhap: '', matKhau: '', vaiTro: 'STAFF' },
  });

  useEffect(() => {
    if (open) reset({ tenDangNhap: '', matKhau: '', vaiTro: 'STAFF' });
  }, [open, reset]);

  const onSubmit = async (values: CreateUserForm) => {
    try {
      const user = await create.mutateAsync(values);
      toast.success(`Đã tạo tài khoản ${user.tenDangNhap} (${user.maTK})`);
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Modal open={open} title="Thêm tài khoản" onClose={onClose} size="sm">
      <form className="stack" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Tên đăng nhập" htmlFor="c-username" error={errors.tenDangNhap}>
          <input id="c-username" className="input" autoComplete="off" {...register('tenDangNhap')} />
        </FormField>
        <FormField label="Mật khẩu" htmlFor="c-password" error={errors.matKhau}>
          <input id="c-password" type="password" className="input" autoComplete="new-password" {...register('matKhau')} />
        </FormField>
        <FormField label="Vai trò" htmlFor="c-role" error={errors.vaiTro}>
          <RoleSelect id="c-role" {...register('vaiTro')} />
        </FormField>
        <div className="form-actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
            Tạo tài khoản
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function EditUserModal({ user, onClose }: { user: User | null; onClose: () => void }) {
  const { update } = useUserMutations();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdateUserForm>({ resolver: zodResolver(updateUserSchema) });

  useEffect(() => {
    if (user) reset({ tenDangNhap: user.tenDangNhap, vaiTro: user.vaiTro });
  }, [user, reset]);

  const onSubmit = async (values: UpdateUserForm) => {
    if (!user) return;
    try {
      await update.mutateAsync({ maTK: user.maTK, ...values });
      toast.success('Đã cập nhật tài khoản');
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Modal open={!!user} title={`Sửa tài khoản ${user?.maTK ?? ''}`} onClose={onClose} size="sm">
      <form className="stack" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Tên đăng nhập" htmlFor="e-username" error={errors.tenDangNhap}>
          <input id="e-username" className="input" {...register('tenDangNhap')} />
        </FormField>
        <FormField label="Vai trò (phân quyền)" htmlFor="e-role" error={errors.vaiTro}>
          <RoleSelect id="e-role" {...register('vaiTro')} />
        </FormField>
        <div className="form-actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
            Lưu
          </button>
        </div>
      </form>
    </Modal>
  );
}
