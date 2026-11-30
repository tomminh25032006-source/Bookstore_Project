import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { authApi } from '@/api/auth.api';
import { getErrorMessage } from '@/api/axiosClient';
import { FormField } from '@/components/ui/FormField';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Brand } from '@/components/common/Brand';
import { HOME_BY_ROLE } from '@/constants/labels';
import { useAuthStore } from '@/stores/authStore';
import { toast } from '@/stores/toastStore';
import { loginSchema, type LoginForm as LoginValues } from '@/utils/validators';

interface LoginFormProps {
  /** shop: Người mua + Nhân viên. admin: chỉ Admin (giao diện tách biệt). */
  mode: 'shop' | 'admin';
}

export function LoginForm({ mode }: LoginFormProps) {
  const isAdmin = mode === 'admin';
  usePageTitle(isAdmin ? 'Đăng nhập quản trị' : 'Đăng nhập');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const login = useAuthStore((s) => s.login);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async ({ tenDangNhap, matKhau }: LoginValues) => {
    setError('');
    try {
      const res = await authApi.login(tenDangNhap, matKhau);
      const role = res.user.vaiTro;
      if (isAdmin && role !== 'ADMIN') {
        setError('Trang này chỉ dành cho Admin. Vui lòng đăng nhập tại trang cửa hàng.');
        return;
      }
      if (!isAdmin && role === 'ADMIN') {
        setError('Tài khoản Admin vui lòng đăng nhập tại trang quản trị (/admin/login).');
        return;
      }
      login(res);
      toast.success(`Xin chào ${res.user.tenDangNhap}!`);
      const from = params.get('from');
      navigate(from && from.startsWith('/') ? from : HOME_BY_ROLE[role], { replace: true });
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  return (
    <section className="auth-card fade-in">
      <Brand to={isAdmin ? '/admin/login' : '/'} subtitle={isAdmin ? 'Quản trị hệ thống' : undefined} />
      <h1>{isAdmin ? 'Đăng nhập quản trị' : 'Chào mừng trở lại'}</h1>
      <p className="muted">
        {isAdmin ? 'Khu vực quản lý tài khoản và phân quyền.' : 'Dành cho người mua hàng và nhân viên bán hàng.'}
      </p>
      {params.get('expired') && <div className="alert alert--info">Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.</div>}
      <form className="stack" style={{ marginTop: 16 }} onSubmit={handleSubmit(onSubmit)} noValidate>
        {error && <div className="alert alert--error">{error}</div>}
        <FormField label="Tên đăng nhập" htmlFor="username" error={errors.tenDangNhap}>
          <input id="username" className="input" autoComplete="username" autoFocus {...register('tenDangNhap')} />
        </FormField>
        <FormField label="Mật khẩu" htmlFor="password" error={errors.matKhau}>
          <input id="password" type="password" className="input" autoComplete="current-password" {...register('matKhau')} />
        </FormField>
        <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={isSubmitting}>
          {isSubmitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </button>
      </form>
      {!isAdmin && (
        <p className="muted" style={{ marginTop: 16, textAlign: 'center' }}>
          Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
        </p>
      )}
    </section>
  );
}
