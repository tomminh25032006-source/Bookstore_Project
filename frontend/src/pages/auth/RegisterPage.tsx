import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { authApi } from '@/api/auth.api';
import { getErrorMessage } from '@/api/axiosClient';
import { FormField } from '@/components/ui/FormField';
import { Brand } from '@/components/common/Brand';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useAuthStore } from '@/stores/authStore';
import { toast } from '@/stores/toastStore';
import { registerSchema, type RegisterForm } from '@/utils/validators';

export default function RegisterPage() {
  usePageTitle('Đăng ký tài khoản');
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values: RegisterForm) => {
    setError('');
    try {
      await authApi.register(values);
      // Đăng ký xong đăng nhập luôn
      login(await authApi.login(values.tenDangNhap, values.matKhau));
      toast.success('Đăng ký thành công!');
      navigate('/books', { replace: true });
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  return (
    <section className="auth-card fade-in">
      <Brand />
      <h1>Tạo tài khoản</h1>
      <p className="muted">Đăng ký để đặt mua sách và theo dõi đơn hàng.</p>
      <form className="stack" onSubmit={handleSubmit(onSubmit)} noValidate>
        {error && <div className="alert alert--error">{error}</div>}
        <FormField label="Họ và tên" htmlFor="r-name" error={errors.hoTen}>
          <input id="r-name" className="input" autoComplete="name" {...register('hoTen')} />
        </FormField>
        <FormField label="Tên đăng nhập" htmlFor="r-username" error={errors.tenDangNhap}>
          <input id="r-username" className="input" autoComplete="username" {...register('tenDangNhap')} />
        </FormField>
        <FormField label="Mật khẩu" htmlFor="r-password" error={errors.matKhau}>
          <input id="r-password" type="password" className="input" autoComplete="new-password" {...register('matKhau')} />
        </FormField>
        <FormField label="Nhập lại mật khẩu" htmlFor="r-confirm" error={errors.xacNhanMatKhau}>
          <input id="r-confirm" type="password" className="input" autoComplete="new-password" {...register('xacNhanMatKhau')} />
        </FormField>
        <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={isSubmitting}>
          {isSubmitting ? 'Đang tạo tài khoản…' : 'Đăng ký'}
        </button>
      </form>
      <p className="muted" style={{ marginTop: 16, textAlign: 'center' }}>
        Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
      </p>
    </section>
  );
}
