import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/components/ui/Icon';
import { formatCurrency } from '@/utils/format';
import { useStaffOrders } from '../hooks/useOrders';
import { StaffOrderActions } from './StaffOrderActions';

const LIMIT = 10;

/**
 * Nút thông báo "Chờ hoàn tiền" ở đầu trang Đơn hàng: chấm đỏ đếm số đơn, bấm mở ô xổ xuống
 * để xác nhận hoàn tiền ngay (dùng lại StaffOrderActions dạng thẻ).
 */
export function RefundNotice({ onShowAll }: { onShowAll: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { data } = useStaffOrders({
    trangThai: 'CANCELLED',
    trangThaiTT: 'PENDING_REFUND',
    page: 0,
    size: LIMIT,
    sort: 'ngayDat,asc',
  });
  const total = data?.totalItems ?? 0;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Hộp thoại xác nhận mở từ trong ô xổ xuống nằm ngoài cây DOM của nó – không đóng khi bấm vào hộp thoại
      if (ref.current?.contains(target) || target.closest('.modal-backdrop')) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('.modal-backdrop')) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="notice" ref={ref}>
      <button
        type="button"
        className={`btn btn--ghost notice__trigger ${total === 0 ? 'notice__trigger--idle' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="wallet" size={16} />
        Chờ hoàn tiền
        {total > 0 && (
          <span className="count-dot" aria-label={`${total} đơn`}>
            {total > 99 ? '99+' : total}
          </span>
        )}
      </button>
      {open && (
        <div className="notice__panel" role="dialog" aria-label="Đơn chờ hoàn tiền">
          <p className="notice__title">Đơn đã hủy cần hoàn tiền cho khách</p>
          {total === 0 ? (
            <p className="muted small">Không có đơn nào cần hoàn tiền.</p>
          ) : (
            <ul className="notice__list">
              {data?.items.map((o) => (
                <li key={o.maDon} className="notice__item">
                  <div>
                    <Link to={`/staff/orders/${o.maDon}`} onClick={() => setOpen(false)}>
                      <strong>{o.maDon}</strong>
                    </Link>
                    <span className="muted small"> · {o.tenDangNhap}</span>
                    <div className="price small">{formatCurrency(o.tongTien)}</div>
                  </div>
                  <StaffOrderActions order={o} layout="card" />
                </li>
              ))}
            </ul>
          )}
          {total > LIMIT && (
            <button
              type="button"
              className="board__more"
              onClick={() => {
                setOpen(false);
                onShowAll();
              }}
            >
              Xem tất cả ({total})
            </button>
          )}
        </div>
      )}
    </div>
  );
}
