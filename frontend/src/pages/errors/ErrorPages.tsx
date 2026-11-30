import { Link } from 'react-router-dom';
import { usePageTitle } from '@/hooks/usePageTitle';
import { HOME_BY_ROLE } from '@/constants/labels';
import { useAuthStore } from '@/stores/authStore';

function ErrorView({ code, title, message }: { code: string; title: string; message: string }) {
  usePageTitle(title);
  const user = useAuthStore((s) => s.user);
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
      <section className="fade-in" style={{ textAlign: 'center', maxWidth: 420 }}>
        <div style={{ fontFamily: 'var(--font-serif)', fontSize: '4rem', fontWeight: 600, color: 'var(--color-accent)' }}>
          {code}
        </div>
        <h1>{title}</h1>
        <p className="muted">{message}</p>
        <Link to={user ? HOME_BY_ROLE[user.vaiTro] : '/'} className="btn btn--primary">
          Về trang chủ
        </Link>
      </section>
    </main>
  );
}

export function NotFoundPage() {
  return <ErrorView code="404" title="Không tìm thấy trang" message="Đường dẫn không tồn tại hoặc đã bị thay đổi." />;
}

export function ForbiddenPage() {
  return (
    <ErrorView
      code="403"
      title="Không có quyền truy cập"
      message="Tài khoản của bạn không được phép sử dụng chức năng này."
    />
  );
}
