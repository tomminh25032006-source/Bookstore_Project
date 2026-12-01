import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { QueryState } from '@/components/ui/Feedback';
import { Icon } from '@/components/ui/Icon';
import { OrderItemsTable, OrderTotals } from '@/features/order/components/OrderItemsTable';
import { OrderStatusBadge } from '@/features/order/components/OrderStatusBadge';
import { DeliveryPaymentCard } from '@/features/order/components/PaymentInfo';
import { StaffOrderActions } from '@/features/order/components/StaffOrderActions';
import { useStaffOrder } from '@/features/order/hooks/useOrders';
import { formatDateTime } from '@/utils/format';

export default function OrderDetailPage() {
  const { maDon = '' } = useParams();
  const { data: order, isLoading, error } = useStaffOrder(maDon);
  const shortages = order?.trangThai === 'PENDING' ? order.items.filter((i) => (i.soLuongTon ?? 0) < i.soLuong) : [];
  const unpaidTransfer = order?.phuongThucTT === 'BANK_TRANSFER' && order.trangThaiTT === 'UNPAID';
  const waitingTransfer = unpaidTransfer && order?.trangThai !== 'CANCELLED';
  const cancelledUnpaidTransfer = unpaidTransfer && order?.trangThai === 'CANCELLED';
  const needsRefund = order?.trangThai === 'CANCELLED' && order.trangThaiTT === 'PENDING_REFUND';

  return (
    <>
      <PageHeader title={`Đơn hàng ${maDon}`} actions={<Link to="/staff/orders">← Danh sách đơn</Link>} />
      <QueryState isLoading={isLoading} error={error}>
        {order && (
          <div className="stack fade-in">
            <section className="card row row--between">
              <div className="row">
                <OrderStatusBadge status={order.trangThai} />
                <span>
                  Khách hàng <strong>{order.tenDangNhap}</strong> ({order.maTK}) · đặt lúc {formatDateTime(order.ngayDat)}
                </span>
              </div>
              <StaffOrderActions order={order} showDetailLink={false} />
            </section>
            {order.trangThai === 'CANCELLED' && order.lyDoHuy && (
              <div className="alert alert--error">
                <Icon name="alert" size={18} />
                <span>
                  Đơn đã hủy. Lý do: <strong>{order.lyDoHuy}</strong>
                </span>
              </div>
            )}
            {waitingTransfer && (
              <div className="alert alert--warning">
                <Icon name="wallet" size={18} />
                <span>
                  Đơn chuyển khoản: kiểm tra sao kê ngân hàng có giao dịch nội dung <strong>{order.maDon}</strong>, số tiền
                  đúng tổng thanh toán, rồi bấm “Xác nhận đã nhận tiền” trước khi duyệt.
                </span>
              </div>
            )}
            {cancelledUnpaidTransfer && (
              <div className="alert alert--info">
                <Icon name="wallet" size={18} />
                <span>
                  Đơn chuyển khoản đã hủy. Nếu sao kê vẫn có giao dịch nội dung <strong>{order.maDon}</strong>, bấm “Xác
                  nhận đã nhận tiền” để đơn chuyển sang Chờ hoàn tiền và hoàn lại cho khách.
                </span>
              </div>
            )}
            {order.trangThai === 'SHIPPING' && (
              <div className="alert alert--info">
                <Icon name="package" size={18} />
                <span>
                  Đơn đang giao. Khi nhân viên giao hàng báo kết quả: giao được thì bấm “Giao thành công” để lập hóa đơn;
                  không giao được thì đợi hàng về kho rồi bấm “Giao thất bại”.
                </span>
              </div>
            )}
            {needsRefund && (
              <div className="alert alert--error">
                <Icon name="alert" size={18} />
                <span>
                  Đơn hàng đã hủy sau khi nhận tiền chuyển khoản. Vui lòng chuyển khoản hoàn lại đủ cho khách rồi bấm
                  “Xác nhận đã hoàn tiền”.
                </span>
              </div>
            )}
            {shortages.length > 0 && (
              <div className="alert alert--error">
                <Icon name="alert" size={18} />
                <span>
                  Không đủ hàng để duyệt:{' '}
                  {shortages.map((s) => `${s.tenSach} (còn ${s.soLuongTon}, đặt ${s.soLuong})`).join(', ')}
                </span>
              </div>
            )}
            <DeliveryPaymentCard
              giaoHang={order.giaoHang}
              ghiChu={order.ghiChu}
              method={order.phuongThucTT}
              status={order.trangThaiTT}
            />
            <section className="card card--flush">
              <OrderItemsTable order={order} showStock />
            </section>
            <section className="card" style={{ maxWidth: 420, marginLeft: 'auto', width: '100%' }}>
              <OrderTotals order={order} />
            </section>
          </div>
        )}
      </QueryState>
    </>
  );
}
