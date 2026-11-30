import { useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Brand } from '@/components/common/Brand';
import { Icon } from '@/components/ui/Icon';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { HOME_BY_ROLE, PROFILE_BY_ROLE, STORE_NAME } from '@/constants/labels';
import { useAuthStore } from '@/stores/authStore';
import { cartCount, useCartStore } from '@/stores/cartStore';

export function ShopLayout() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const count = useCartStore((s) => cartCount(s.items));
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [keyword, setKeyword] = useState('');

  const search = (e: FormEvent) => {
    e.preventDefault();
    navigate(keyword.trim() ? `/books?keyword=${encodeURIComponent(keyword.trim())}` : '/books');
  };

  const handleLogout = () => {
    logout();
    queryClient.clear();
    navigate('/');
  };

  return (
    <>
      <div className="topbar">Miễn phí giao hàng toàn quốc · Thanh toán khi nhận hàng hoặc chuyển khoản</div>
      <header className="shop-header">
        <div className="container shop-header__inner">
          <Brand />
          <form className="shop-search input-icon" onSubmit={search} role="search">
            <Icon name="search" size={18} />
            <input
              className="input"
              placeholder="Tìm theo tên sách, mã sách hoặc tác giả"
              aria-label="Tìm sách"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </form>
          <nav className="shop-nav" aria-label="Điều hướng chính">
            <NavLink to="/books" className="shop-nav__link">
              Tất cả sách
            </NavLink>
            {user?.vaiTro === 'CUSTOMER' && (
              <NavLink to="/my-orders" className="shop-nav__link">
                Đơn hàng
              </NavLink>
            )}
            {user && user.vaiTro !== 'CUSTOMER' && (
              <NavLink to={HOME_BY_ROLE[user.vaiTro]} className="shop-nav__link">
                Trang quản lý
              </NavLink>
            )}
            <NavLink to="/cart" className="shop-nav__link" aria-label={`Giỏ hàng, ${count} cuốn`}>
              <Icon name="bag" size={19} />
              Giỏ hàng
              {count > 0 && <span className="cart-count">{count}</span>}
            </NavLink>
            {user ? (
              <>
                <Link
                  to={PROFILE_BY_ROLE[user.vaiTro]}
                  className="shop-nav__link"
                  title="Tài khoản của tôi"
                >
                  <Icon name="user" size={17} />
                  {user.hoTen || user.tenDangNhap}
                </Link>
                <button type="button" className="icon-btn" onClick={handleLogout} title="Đăng xuất" aria-label="Đăng xuất">
                  <Icon name="logout" size={18} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn--sm">
                  Đăng nhập
                </Link>
                <Link to="/register" className="btn btn--primary btn--sm">
                  Đăng ký
                </Link>
              </>
            )}
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <main className="shop-main">
        <div className="container">
          <Outlet />
        </div>
      </main>
      <footer className="shop-footer">
        <div className="container row row--between">
          <span>© 2026 {STORE_NAME} · Đồ án Phân tích thiết kế hệ thống thông tin</span>
          <span>Trường Đại học Sài Gòn · Khoa Công nghệ thông tin</span>
        </div>
      </footer>
    </>
  );
}
