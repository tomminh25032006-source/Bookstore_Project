import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import type { Role } from '@/types';

interface RequireRoleProps {
  roles: Role[];
  loginPath?: string;
  children: ReactNode;
}

/**
 * Chặn vào sai khu vực trên giao diện (chỉ để trải nghiệm tốt hơn).
 * Việc kiểm tra quyền thật sự nằm ở backend (SecurityConfig).
 */
export function RequireRole({ roles, loginPath = '/login', children }: RequireRoleProps) {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  if (!user) {
    const from = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`${loginPath}?from=${from}`} replace />;
  }
  if (!roles.includes(user.vaiTro)) {
    return <Navigate to="/403" replace />;
  }
  return <>{children}</>;
}
