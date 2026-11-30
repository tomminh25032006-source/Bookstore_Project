import { Outlet, useLocation } from 'react-router-dom';
import { BookCover } from '@/features/book/components/BookCover';
import { useBooks } from '@/features/book/hooks/useBooks';

/** Trang đăng nhập chia đôi: bên trái là ảnh bìa sách, bên phải là form. Admin dùng nền tối riêng. */
export function AuthLayout() {
  const isAdmin = useLocation().pathname.startsWith('/admin');
  const { data } = useBooks({ page: 0, size: 6, sort: 'maSach,asc' });

  return (
    <main className="auth-page">
      <aside className={`auth-page__art ${isAdmin ? 'auth-page__art--admin' : ''}`}>
        {!isAdmin && (
          <div className="auth-page__covers" aria-hidden>
            {data?.items.map((b) => <BookCover key={b.maSach} book={b} />)}
          </div>
        )}
        <p className="auth-page__quote">
          {isAdmin
            ? 'Khu vực quản trị: quản lý tài khoản người dùng và phân quyền cho nhân viên.'
            : '“Một cuốn sách hay trên giá chỉ là một cuốn sách. Một cuốn sách được đọc mới là một người bạn.”'}
        </p>
      </aside>
      <div className="auth-page__form">
        <Outlet />
      </div>
    </main>
  );
}
