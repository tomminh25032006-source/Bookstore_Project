import { BookCover } from '@/features/book/components/BookCover';
import type { OrderDetail } from '@/types';
import { formatCurrency } from '@/utils/format';

interface OrderItemsTableProps {
  order: OrderDetail;
  /** Hiện cột tồn kho để nhân viên kiểm tra trước khi duyệt. */
  showStock?: boolean;
}

export function OrderItemsTable({ order, showStock = false }: OrderItemsTableProps) {
  const checkStock = showStock && order.trangThai === 'PENDING';
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Mã sách</th>
            <th>Tên sách</th>
            <th className="text-right">SL</th>
            <th className="text-right">Đơn giá</th>
            <th className="text-right">Thành tiền</th>
            {showStock && <th className="text-right">Tồn kho</th>}
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => {
            const shortage = checkStock && (item.soLuongTon ?? 0) < item.soLuong;
            return (
              <tr key={item.maSach} className={shortage ? 'is-warning' : undefined}>
                <td className="muted">{item.maSach}</td>
                <td>
                  <div className="cell-book">
                    <BookCover book={item} size="sm" />
                    <span>{item.tenSach}</span>
                  </div>
                </td>
                <td className="text-right">{item.soLuong}</td>
                <td className="text-right nowrap">{formatCurrency(item.donGiaBan)}</td>
                <td className="text-right nowrap">{formatCurrency(item.thanhTien)}</td>
                {showStock && (
                  <td className="text-right">
                    {item.soLuongTon}
                    {shortage && <span className="badge badge--danger"> Thiếu</span>}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function OrderTotals({ order }: { order: OrderDetail }) {
  return (
    <div className="summary">
      <div className="summary__row">
        <span className="muted">Tạm tính</span>
        <span>{formatCurrency(order.tamTinh)}</span>
      </div>
      <div className="summary__row">
        <span className="muted">
          Chiết khấu
          {order.khuyenMai && ` (${order.khuyenMai.maKM} – ${order.khuyenMai.phanTramGiam}%)`}
        </span>
        <span>− {formatCurrency(order.chietKhau)}</span>
      </div>
      <div className="summary__row summary__row--total">
        <span>Tổng tiền</span>
        <span className="price">{formatCurrency(order.tongTien)}</span>
      </div>
    </div>
  );
}
