import { PAYMENT_METHOD_LABEL, STORE_NAME } from '@/constants/labels';
import type { InvoiceDetail } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils/format';

/** Mẫu hóa đơn bán hàng – vùng .print-area là phần duy nhất được in (styles/print.css). */
export function InvoicePrintView({ invoice }: { invoice: InvoiceDetail }) {
  const { order } = invoice;
  return (
    <div className="print-area">
      <article className="invoice-paper">
        <div className="invoice-paper__store">
          <strong>{STORE_NAME.toUpperCase()}</strong>
          <br />
          273 An Dương Vương, Phường Chợ Quán, TP. Hồ Chí Minh
        </div>
        <h2>HÓA ĐƠN BÁN HÀNG</h2>
        <div className="invoice-paper__meta">
          <span>
            Số HĐ: <strong>{invoice.maHoaDon}</strong>
          </span>
          <span>Ngày lập: {formatDateTime(invoice.ngayLap)}</span>
          <span>Mã đơn: {order.maDon}</span>
          <span>Tài khoản: {order.tenDangNhap}</span>
          {order.giaoHang && (
            <>
              <span>
                Người nhận: {order.giaoHang.tenNguoiNhan} – {order.giaoHang.soDienThoai}
              </span>
              <span>Thanh toán: {PAYMENT_METHOD_LABEL[order.phuongThucTT]}</span>
              <span style={{ gridColumn: '1 / -1' }}>Giao đến: {order.giaoHang.diaChi}</span>
            </>
          )}
        </div>
        <table>
          <thead>
            <tr>
              <th>Tên sách</th>
              <th className="num">SL</th>
              <th className="num">Đơn giá</th>
              <th className="num">Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.maSach}>
                <td>{item.tenSach}</td>
                <td className="num">{item.soLuong}</td>
                <td className="num">{formatCurrency(item.donGiaBan)}</td>
                <td className="num">{formatCurrency(item.thanhTien)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="invoice-paper__totals">
          <div>
            <span>Tạm tính</span>
            <span>{formatCurrency(order.tamTinh)}</span>
          </div>
          <div>
            <span>
              Chiết khấu{order.khuyenMai && ` (${order.khuyenMai.maKM} – ${order.khuyenMai.phanTramGiam}%)`}
            </span>
            <span>− {formatCurrency(order.chietKhau)}</span>
          </div>
          <div className="invoice-paper__grand">
            <span>TỔNG THANH TOÁN</span>
            <span>{formatCurrency(invoice.tongTien)}</span>
          </div>
          <div>
            <span>Tiền khách đưa</span>
            <span>{formatCurrency(invoice.tienKhachDua)}</span>
          </div>
          <div>
            <span>Tiền thối lại</span>
            <span>{formatCurrency(invoice.tienThoi)}</span>
          </div>
        </div>
        <p className="invoice-paper__thanks">Cảm ơn quý khách và hẹn gặp lại!</p>
      </article>
    </div>
  );
}
