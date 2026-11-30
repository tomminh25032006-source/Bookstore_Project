import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { QueryState } from '@/components/ui/Feedback';
import { Icon } from '@/components/ui/Icon';
import { QuantityInput } from '@/components/ui/QuantityInput';
import { BookCover } from '@/features/book/components/BookCover';
import { StockBadge } from '@/features/book/components/StockBadge';
import { useBook } from '@/features/book/hooks/useBooks';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useCartStore } from '@/stores/cartStore';
import { toast } from '@/stores/toastStore';
import { formatCurrency } from '@/utils/format';

export default function BookDetailPage() {
  const { maSach = '' } = useParams();
  const { data: book, isLoading, error } = useBook(maSach);
  const add = useCartStore((s) => s.add);
  const inCart = useCartStore((s) => s.items.find((i) => i.book.maSach === maSach)?.soLuong ?? 0);
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  usePageTitle(book?.tenSach ?? 'Chi tiết sách');

  const remaining = book ? book.soLuongTon - inCart : 0;

  const addToCart = (goToCart: boolean) => {
    if (!book) return;
    add(book, qty);
    toast.success(`Đã thêm ${qty} cuốn “${book.tenSach}” vào giỏ`);
    if (goToCart) navigate('/cart');
  };

  return (
    <QueryState isLoading={isLoading} error={error}>
      {book && (
        <>
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <Link to={`/books?theLoai=${encodeURIComponent(book.theLoai)}`}>{book.theLoai}</Link>
            <span>/</span>
            <span>{book.tenSach}</span>
          </nav>
          <article className="book-detail fade-in">
            <BookCover book={book} />
            <div>
              <span className="muted">{book.tacGia}</span>
              <h1>{book.tenSach}</h1>
              <div className="row" style={{ marginBottom: 8 }}>
                <span className="price--lg">{formatCurrency(book.giaBia)}</span>
                <StockBadge stock={book.soLuongTon} />
              </div>
              <dl className="info-list">
                <dt>Mã sách</dt>
                <dd>{book.maSach}</dd>
                <dt>Tác giả</dt>
                <dd>{book.tacGia}</dd>
                <dt>Nhà xuất bản</dt>
                <dd>{book.nhaXuatBan || '—'}</dd>
                <dt>Thể loại</dt>
                <dd>{book.theLoai}</dd>
              </dl>
              {remaining > 0 ? (
                <div className="row">
                  <QuantityInput value={qty} min={1} max={remaining} onChange={setQty} />
                  <button type="button" className="btn btn--primary btn--lg" onClick={() => addToCart(false)}>
                    <Icon name="bag" size={18} />
                    Thêm vào giỏ
                  </button>
                  <button type="button" className="btn btn--lg" onClick={() => addToCart(true)}>
                    Mua ngay
                  </button>
                </div>
              ) : (
                <div className="alert alert--warning">
                  <Icon name="info" size={18} />
                  <span>
                    {book.soLuongTon === 0
                      ? 'Sách tạm hết hàng.'
                      : `Bạn đã có ${inCart} cuốn trong giỏ – bằng số lượng còn lại trong kho.`}
                  </span>
                </div>
              )}
              <div className="features" style={{ gridTemplateColumns: '1fr', maxWidth: 420 }}>
                <div className="feature">
                  <Icon name="truck" size={20} />
                  <div>
                    <strong>Miễn phí giao hàng</strong>
                    <span>Thanh toán khi nhận hàng hoặc chuyển khoản ngay khi đặt.</span>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </>
      )}
    </QueryState>
  );
}
