import { Link } from 'react-router-dom';
import type { OrderSummary } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { PaymentBadge } from './PaymentInfo';
import { StaffOrderActions } from './StaffOrderActions';

/** Thẻ đơn trên bảng Kanban của nhân viên. */
export function OrderCard({ order }: { order: OrderSummary }) {
  const unpaidTransfer =
    order.phuongThucTT === 'BANK_TRANSFER' && order.trangThaiTT === 'UNPAID' && order.trangThai === 'PENDING';

  return (
    <article className="order-card">
      <div className="order-card__head">
        <Link to={`/staff/orders/${order.maDon}`} className="order-card__id">
          {order.maDon}
        </Link>
        <span className="muted small">{formatDateTime(order.ngayDat)}</span>
      </div>
      <div className="muted small">
        {order.tenDangNhap} · {order.tongSoLuong} cuốn
      </div>
      <div className="order-card__meta">
        <strong className="price">{formatCurrency(order.tongTien)}</strong>
        <PaymentBadge method={order.phuongThucTT} status={order.trangThaiTT} />
      </div>
      {unpaidTransfer && <span className="order-card__note">Chưa nhận tiền chuyển khoản</span>}
      {order.trangThai === 'CANCELLED' && order.lyDoHuy && (
        <span className="muted small">Lý do hủy: {order.lyDoHuy}</span>
      )}
      {order.maHoaDon && (
        <Link to={`/staff/invoices/${order.maHoaDon}`} className="small">
          Hóa đơn {order.maHoaDon}
        </Link>
      )}
      <StaffOrderActions order={order} layout="card" />
    </article>
  );
}
