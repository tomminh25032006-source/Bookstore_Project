import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Brand } from '@/components/common/Brand';
import { Icon, type IconName } from '@/components/ui/Icon';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { PROFILE_BY_ROLE, ROLE_LABEL } from '@/constants/labels';
import { useAuthStore } from '@/stores/authStore';

export interface NavItem {
  to: string;
  label: string;
  icon: IconName;
}

interface DashboardLayoutProps {
  variant: 'staff' | 'admin';
  items: NavItem[];
  loginPath: string;
}

/** Khung có sidebar dùng chung cho khu vực Nhân viên và Admin. */
export function DashboardLayout({ variant, items, loginPath }: DashboardLayoutProps) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isAdmin = variant === 'admin';

  const handleLogout = () => {
    logout();
    queryClient.clear();
    navigate(loginPath);
  };

  return (
    <div className="dash">
      <aside className={`sidebar ${isAdmin ? 'sidebar--admin' : ''}`}>
        <Brand to={items[0].to} subtitle={isAdmin ? 'Quản trị hệ thống' : 'Nhân viên bán hàng'} />
        <p className="sidebar__section">{isAdmin ? 'Quản trị' : 'Bán hàng'}</p>
        <nav aria-label="Menu quản lý" style={{ display: 'contents' }}>
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} className="sidebar__link">
              <Icon name={item.icon} size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__footer">
          {user && (
            <Link to={PROFILE_BY_ROLE[user.vaiTro]} className="sidebar__user" title="Hồ sơ cá nhân">
              <strong>{user.hoTen || user.tenDangNhap}</strong>
              <span>{ROLE_LABEL[user.vaiTro]}</span>
            </Link>
          )}
          <button type="button" className="icon-btn" onClick={handleLogout} title="Đăng xuất" aria-label="Đăng xuất">
            <Icon name="logout" size={18} />
          </button>
        </div>
      </aside>
      <main className="dash__main">
        <div className="dash__topbar no-print">
          {isAdmin ? (
            <span className="admin-badge">
              <Icon name="shield" size={14} />
              ADMIN
            </span>
          ) : (
            <Link to="/" className="btn btn--sm btn--ghost">
              <Icon name="store" size={16} />
              Xem cửa hàng
            </Link>
          )}
          <ThemeToggle />
        </div>
        <Outlet />
      </main>
    </div>
  );
}
