import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QueryState } from '@/components/ui/Feedback';
import { Icon, type IconName } from '@/components/ui/Icon';
import { BookCard } from '@/features/book/components/BookCard';
import { BookCover } from '@/features/book/components/BookCover';
import { useBooks, useCategories } from '@/features/book/hooks/useBooks';
import { usePageTitle } from '@/hooks/usePageTitle';

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  { icon: 'search', title: 'Tra cứu nhanh', text: 'Tìm theo tên, mã sách và lọc theo khoảng giá' },
  { icon: 'truck', title: 'Giao hàng tận nơi', text: 'Miễn phí giao hàng, lưu sẵn nhiều địa chỉ nhận' },
  { icon: 'wallet', title: 'Thanh toán linh hoạt', text: 'Trả tiền khi nhận hàng hoặc chuyển khoản qua QR' },
];

export default function HomePage() {
  usePageTitle('');
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const { data: categories = [] } = useCategories();
  const newest = useBooks({ page: 0, size: 10, sort: 'maSach,desc' });
  const bestPrice = useBooks({ page: 0, size: 5, sort: 'giaBia,asc', conHang: true });
  const heroBooks = newest.data?.items.filter((b) => b.anhBia).slice(0, 3) ?? [];

  const search = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/books?keyword=${encodeURIComponent(keyword.trim())}`);
  };

  return (
    <>
      <section className="hero fade-in">
        <div>
          <p className="hero__eyebrow">Nhà sách Selling Book</p>
          <h1>Cuốn sách tiếp theo của bạn đang ở đây</h1>
          <p className="hero__lead">
            Văn học, kỹ năng, khoa học, công nghệ… Tìm sách bạn thích, đặt hàng trong vài bước và nhận sách tại nhà.
          </p>
          <form className="hero__search" onSubmit={search} role="search">
            <div className="input-icon">
              <Icon name="search" size={18} />
              <input
                className="input"
                placeholder="Đắc Nhân Tâm, Nguyễn Nhật Ánh, S001…"
                aria-label="Tìm sách"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn--primary btn--lg">
              Tìm sách
            </button>
          </form>
        </div>
        <div className="hero__covers" aria-hidden>
          {heroBooks.map((b) => (
            <BookCover key={b.maSach} book={b} />
          ))}
        </div>
      </section>

      <div className="features">
        {FEATURES.map((f) => (
          <div key={f.title} className="feature">
            <Icon name={f.icon} size={22} />
            <div>
              <strong>{f.title}</strong>
              <span>{f.text}</span>
            </div>
          </div>
        ))}
      </div>

      <section className="section">
        <div className="section__head">
          <h2>Khám phá theo thể loại</h2>
        </div>
        <div className="chips">
          {categories.map((c) => (
            <Link key={c} to={`/books?theLoai=${encodeURIComponent(c)}`} className="chip">
              {c}
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>Sách mới về</h2>
          <Link to="/books" className="link">
            Xem tất cả <Icon name="arrowRight" size={16} />
          </Link>
        </div>
        <QueryState isLoading={newest.isLoading} error={newest.error}>
          <div className="book-grid">
            {newest.data?.items.map((b) => <BookCard key={b.maSach} book={b} />)}
          </div>
        </QueryState>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>Giá tốt dưới 100.000đ</h2>
          <Link to="/books?maxPrice=100000&sort=giaBia%2Casc" className="link">
            Xem thêm <Icon name="arrowRight" size={16} />
          </Link>
        </div>
        <QueryState isLoading={bestPrice.isLoading} error={bestPrice.error}>
          <div className="book-grid">
            {bestPrice.data?.items
              .filter((b) => b.giaBia < 100000)
              .map((b) => <BookCard key={b.maSach} book={b} />)}
          </div>
        </QueryState>
      </section>
    </>
  );
}
