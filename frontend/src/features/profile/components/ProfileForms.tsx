import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getErrorMessage } from '@/api/axiosClient';
import { FormField } from '@/components/ui/FormField';
import { QueryState } from '@/components/ui/Feedback';
import { toast } from '@/stores/toastStore';
import {
  changePasswordFormSchema,
  profileSchema,
  type ChangePasswordForm,
  type ProfileForm,
} from '@/utils/validators';
import { useChangePassword, useProfile, useUpdateProfile } from '../hooks/useProfile';

/** Xem & sửa thông tin cá nhân – dùng cho mọi vai trò. */
export function ProfileInfoForm() {
  const { data: profile, isLoading, error } = useProfile();
  const update = useUpdateProfile();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileForm>({ resolver: zodResolver(profileSchema) });

  useEffect(() => {
    if (profile) {
      reset({
        hoTen: profile.hoTen ?? '',
        soDienThoai: profile.soDienThoai ?? '',
        email: profile.email ?? '',
        gioiTinh: profile.gioiTinh ?? '',
        ngaySinh: profile.ngaySinh ?? '',
        cccd: profile.cccd ?? '',
      });
    }
  }, [profile, reset]);

  const onSubmit = async (values: ProfileForm) => {
    try {
      await update.mutateAsync({ ...values, gioiTinh: values.gioiTinh || null, ngaySinh: values.ngaySinh || null });
      toast.success('Đã lưu thông tin cá nhân');
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <section className="card">
      <div className="card__title">
        <h2>Thông tin cá nhân</h2>
      </div>
      <QueryState isLoading={isLoading} error={error}>
        {profile && (
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-grid">
              <FormField label="Tên đăng nhập" htmlFor="p-username" hint="Không thể thay đổi">
                <input id="p-username" className="input" value={profile.tenDangNhap} readOnly disabled />
              </FormField>
              <FormField label="Họ và tên" htmlFor="p-name" error={errors.hoTen}>
                <input id="p-name" className="input" autoComplete="name" {...register('hoTen')} />
              </FormField>
              <FormField label="Giới tính" htmlFor="p-gender" error={errors.gioiTinh}>
                <select id="p-gender" className="input" {...register('gioiTinh')}>
                  <option value="">-- Chọn --</option>
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                  <option value="Khác">Khác</option>
                </select>
              </FormField>
              <FormField label="Ngày sinh" htmlFor="p-birth" error={errors.ngaySinh}>
                <input id="p-birth" type="date" className="input" autoComplete="bday" {...register('ngaySinh')} />
              </FormField>
              <FormField label="Số CCCD" htmlFor="p-cccd" error={errors.cccd} hint="12 chữ số trên thẻ căn cước">
                <input id="p-cccd" className="input" inputMode="numeric" maxLength={12} {...register('cccd')} />
              </FormField>
              <FormField label="Số điện thoại" htmlFor="p-phone" error={errors.soDienThoai}>
                <input id="p-phone" className="input" inputMode="tel" autoComplete="tel" {...register('soDienThoai')} />
              </FormField>
              <FormField label="Email" htmlFor="p-email" error={errors.email}>
                <input id="p-email" type="email" className="input" autoComplete="email" {...register('email')} />
              </FormField>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn--primary" disabled={isSubmitting || !isDirty}>
                {isSubmitting ? 'Đang lưu…' : 'Lưu thay đổi'}
              </button>
            </div>
          </form>
        )}
      </QueryState>
    </section>
  );
}

export function ChangePasswordCard() {
  const change = useChangePassword();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordForm>({ resolver: zodResolver(changePasswordFormSchema) });

  const onSubmit = async ({ matKhauCu, matKhauMoi }: ChangePasswordForm) => {
    try {
      await change.mutateAsync({ matKhauCu, matKhauMoi });
      toast.success('Đã đổi mật khẩu');
      reset({ matKhauCu: '', matKhauMoi: '', xacNhan: '' });
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <section className="card">
      <div className="card__title">
        <h2>Đổi mật khẩu</h2>
      </div>
      <form className="stack" style={{ maxWidth: 420 }} onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Mật khẩu hiện tại" htmlFor="pw-old" error={errors.matKhauCu}>
          <input id="pw-old" type="password" className="input" autoComplete="current-password" {...register('matKhauCu')} />
        </FormField>
        <FormField label="Mật khẩu mới" htmlFor="pw-new" error={errors.matKhauMoi} hint="Tối thiểu 6 ký tự">
          <input id="pw-new" type="password" className="input" autoComplete="new-password" {...register('matKhauMoi')} />
        </FormField>
        <FormField label="Nhập lại mật khẩu mới" htmlFor="pw-confirm" error={errors.xacNhan}>
          <input id="pw-confirm" type="password" className="input" autoComplete="new-password" {...register('xacNhan')} />
        </FormField>
        <div>
          <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
            {isSubmitting ? 'Đang đổi…' : 'Đổi mật khẩu'}
          </button>
        </div>
      </form>
    </section>
  );
}
