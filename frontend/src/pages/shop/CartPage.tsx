import { Link, useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/ui/Feedback';
import { Icon } from '@/components/ui/Icon';
import { QuantityInput } from '@/components/ui/QuantityInput';
import { BookCover } from '@/features/book/components/BookCover';
import { cartSubtotal, useCartStore } from '@/stores/cartStore';
import { formatCurrency } from '@/utils/format';

export default function CartPage() {
  const { items, update, remove, clear } = useCartStore();
  const navigate = useNavigate();
  const subtotal = cartSubtotal(items);

  if (items.length === 0) {
    return (
      <>
        <PageHeader title="Giỏ hàng" />
        <div className="card">
          <EmptyState icon="bag" title="Giỏ hàng đang trống">
            <Link to="/books" className="btn btn--primary">
              Tiếp tục mua sắm
            </Link>
          </EmptyState>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Giỏ hàng"
        subtitle={`${items.length} đầu sách`}
        actions={
          <button type="button" className="btn btn--ghost btn--sm" onClick={clear}>
            Xóa giỏ hàng
          </button>
        }
      />
      <div className="layout-aside">
        <section className="card card--flush">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Sách</th>
                  <th className="text-right">Đơn giá</th>
                  <th>Số lượng</th>
                  <th className="text-right">Thành tiền</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map(({ book, soLuong }) => (
                  <tr key={book.maSach}>
                    <td>
                      <div className="cell-book">
                        <BookCover book={book} size="sm" />
                        <div>
                          <Link to={`/books/${book.maSach}`} className="link">
                            {book.tenSach}
                          </Link>
                          <div className="cell-book__meta">
                            {book.tacGia} · còn {book.soLuongTon}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="text-right nowrap">{formatCurrency(book.giaBia)}</td>
                    <td>
                      <QuantityInput
                        value={soLuong}
                        max={Math.max(1, book.soLuongTon)}
                        onChange={(v) => update(book.maSach, v)}
                      />
                    </td>
                    <td className="text-right nowrap">{formatCurrency(book.giaBia * soLuong)}</td>
                    <td>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => remove(book.maSach)}
                        aria-label={`Xóa ${book.tenSach}`}
                        title="Xóa khỏi giỏ"
                      >
                        <Icon name="x" size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <aside className="card stack sticky-panel">
          <h2>Tóm tắt</h2>
          <div className="summary">
            <div className="summary__row summary__row--total">
              <span>Tạm tính</span>
              <span className="price">{formatCurrency(subtotal)}</span>
            </div>
          </div>
          <p className="muted" style={{ fontSize: '0.85rem' }}>
            Mã khuyến mãi được áp dụng ở bước tiếp theo.
          </p>
          <button type="button" className="btn btn--primary btn--lg btn--block" onClick={() => navigate('/checkout')}>
            Tiến hành đặt hàng
          </button>
        </aside>
      </div>
    </>
  );
}
