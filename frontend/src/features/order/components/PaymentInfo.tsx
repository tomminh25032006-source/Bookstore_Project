import { BANK_INFO, PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from '@/constants/labels';
import { Icon } from '@/components/ui/Icon';
import type { DeliveryInfo, OrderStatus, PaymentMethod, PaymentStatus } from '@/types';
import { formatCurrency } from '@/utils/format';

const PAYMENT_BADGE_CLASS: Record<PaymentStatus, string> = {
  UNPAID: 'badge--warning',
  PAID: 'badge--success',
  PENDING_REFUND: 'badge--danger',
  REFUNDED: 'badge--info',
};

export function PaymentBadge({ method, status }: { method: PaymentMethod; status: PaymentStatus }) {
  return (
    <span className="payment-badge">
      <span className="small">{method === 'COD' ? 'COD' : 'Chuyển khoản'}</span>
      <span className={`badge ${PAYMENT_BADGE_CLASS[status]}`}>
        {PAYMENT_STATUS_LABEL[status]}
      </span>
    </span>
  );
}

/** Khối "Giao hàng & thanh toán" trong chi tiết đơn. */
export function DeliveryPaymentCard({
  giaoHang,
  ghiChu,
  method,
  status,
}: {
  giaoHang?: DeliveryInfo | null;
  ghiChu?: string | null;
  method: PaymentMethod;
  status: PaymentStatus;
}) {
  return (
    <section className="card info-cards">
      <div>
        <h3 className="info-cards__title">
          <Icon name="truck" size={18} /> Giao đến
        </h3>
        {giaoHang ? (
          <>
            <strong>{giaoHang.tenNguoiNhan}</strong> · {giaoHang.soDienThoai}
            <p className="muted" style={{ margin: '4px 0 0' }}>
              {giaoHang.diaChi}
            </p>
          </>
        ) : (
          <p className="muted" style={{ margin: 0 }}>
            Đơn tạo trước khi có chức năng giao hàng – nhận tại cửa hàng.
          </p>
        )}
        {ghiChu && (
          <p className="small" style={{ margin: '8px 0 0' }}>
            Ghi chú: {ghiChu}
          </p>
        )}
      </div>
      <div>
        <h3 className="info-cards__title">
          <Icon name="wallet" size={18} /> Thanh toán
        </h3>
        <p style={{ margin: 0 }}>{PAYMENT_METHOD_LABEL[method]}</p>
        <span className={`badge ${PAYMENT_BADGE_CLASS[status]}`} style={{ marginTop: 6 }}>
          {PAYMENT_STATUS_LABEL[status]}
        </span>
      </div>
    </section>
  );
}

/** Hướng dẫn chuyển khoản + mã VietQR (ảnh tạo bởi img.vietqr.io, tài khoản minh họa). */
export function BankTransferBox({
  maDon,
  amount,
  trangThai,
  status,
}: {
  maDon: string;
  amount: number;
  trangThai: OrderStatus;
  status: PaymentStatus;
}) {
  if (status === 'PENDING_REFUND') {
    return (
      <div className="alert alert--warning">
        <Icon name="alert" size={18} />
        <span>
          Đơn hàng đã bị hủy. Nhà sách đang xử lý hoàn tiền chuyển khoản {formatCurrency(amount)} về tài khoản của bạn.
        </span>
      </div>
    );
  }
  if (status === 'REFUNDED') {
    return (
      <div className="alert alert--info">
        <Icon name="check" size={18} />
        <span>Nhà sách đã hoàn lại tiền chuyển khoản {formatCurrency(amount)} cho đơn hàng này.</span>
      </div>
    );
  }
  if (trangThai === 'CANCELLED') return null;
  if (status === 'PAID') {
    return (
      <div className="alert alert--success">
        <Icon name="check" size={18} />
        <span>Nhà sách đã nhận được tiền chuyển khoản của bạn.</span>
      </div>
    );
  }
  const qr =
    `https://img.vietqr.io/image/${BANK_INFO.bankId}-${BANK_INFO.accountNo}-compact2.png` +
    `?amount=${amount}&addInfo=${encodeURIComponent(maDon)}&accountName=${encodeURIComponent(BANK_INFO.accountName)}`;

  return (
    <section className="card bank-box">
      <img
        src={qr}
        alt={`Mã QR chuyển khoản cho đơn ${maDon}`}
        className="bank-box__qr"
        onError={(e) => (e.currentTarget.style.display = 'none')}
      />
      <div className="stack" style={{ gap: 8 }}>
        <h3 style={{ margin: 0 }}>Chuyển khoản để hoàn tất đơn hàng</h3>
        <p className="muted small" style={{ margin: 0 }}>
          Quét mã QR bằng ứng dụng ngân hàng hoặc chuyển khoản theo thông tin dưới đây. Đơn sẽ được duyệt sau khi nhà
          sách xác nhận đã nhận tiền.
        </p>
        <dl className="info-list" style={{ margin: 0 }}>
          <dt>Ngân hàng</dt>
          <dd>{BANK_INFO.bankName}</dd>
          <dt>Số tài khoản</dt>
          <dd>
            <strong>{BANK_INFO.accountNo}</strong>
          </dd>
          <dt>Chủ tài khoản</dt>
          <dd>{BANK_INFO.accountName}</dd>
          <dt>Số tiền</dt>
          <dd className="price--accent price">{formatCurrency(amount)}</dd>
          <dt>Nội dung</dt>
          <dd>
            <strong>{maDon}</strong>
          </dd>
        </dl>
        <p className="muted small" style={{ margin: 0 }}>
          (Tài khoản minh họa cho đồ án.)
        </p>
      </div>
    </section>
  );
}
