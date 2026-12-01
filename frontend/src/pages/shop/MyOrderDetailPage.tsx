import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getErrorMessage } from '@/api/axiosClient';
import { PageHeader } from '@/components/common/PageHeader';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { QueryState } from '@/components/ui/Feedback';
import { ORDER_STATUS_MESSAGE } from '@/constants/labels';
import { OrderItemsTable, OrderTotals } from '@/features/order/components/OrderItemsTable';
import { OrderProgress } from '@/features/order/components/OrderProgress';
import { OrderStatusBadge } from '@/features/order/components/OrderStatusBadge';
import { BankTransferBox, DeliveryPaymentCard } from '@/features/order/components/PaymentInfo';
import { useCancelMyOrder, useMyOrder } from '@/features/order/hooks/useOrders';
import { toast } from '@/stores/toastStore';
import { formatCurrency, formatDateTime } from '@/utils/format';

export default function MyOrderDetailPage() {
  const { maDon = '' } = useParams();
  const { data: order, isLoading, error } = useMyOrder(maDon);
  const cancel = useCancelMyOrder();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const doCancel = async () => {
    try {
      await cancel.mutateAsync(maDon);
      toast.success(
        order?.trangThaiTT === 'PAID'
          ? `Đã hủy đơn ${maDon}. Nhà sách sẽ hoàn lại tiền cho bạn.`
          : `Đã hủy đơn ${maDon}`,
      );
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setConfirmOpen(false);
    }
  };

  const cancelMessage =
    'Bạn chỉ có thể tự hủy khi đơn còn chờ duyệt. Thao tác này không thể hoàn tác.' +
    (order?.trangThaiTT === 'PAID'
      ? ` Nhà sách sẽ hoàn lại ${formatCurrency(order.tongTien)} vào tài khoản bạn đã chuyển.`
      : order?.phuongThucTT === 'BANK_TRANSFER'
        ? ' Nếu bạn đã chuyển khoản, nhà sách sẽ hoàn lại sau khi đối chiếu.'
        : '');

  return (
    <>
      <PageHeader
        title={`Đơn hàng ${maDon}`}
        subtitle={order && `Đặt lúc ${formatDateTime(order.ngayDat)}`}
        actions={
          <>
            <Link to="/my-orders">← Tất cả đơn hàng</Link>
            {order?.maHoaDon && (
              <Link to={`/my-orders/${order.maDon}/invoice`} className="btn btn--primary">
                Xem / In hóa đơn
              </Link>
            )}
          </>
        }
      />
      <QueryState isLoading={isLoading} error={error}>
        {order && (
          <div className="stack fade-in">
            <OrderProgress status={order.trangThai} />
            <div className={`status-banner status-banner--${order.trangThai}`}>
              <OrderStatusBadge status={order.trangThai} />
              <span>{ORDER_STATUS_MESSAGE[order.trangThai]}</span>
            </div>
            {order.phuongThucTT === 'BANK_TRANSFER' && (
              <BankTransferBox
                maDon={order.maDon}
                amount={order.tongTien}
                trangThai={order.trangThai}
                status={order.trangThaiTT}
              />
            )}
            <DeliveryPaymentCard
              giaoHang={order.giaoHang}
              ghiChu={order.ghiChu}
              method={order.phuongThucTT}
              status={order.trangThaiTT}
            />
            <section className="card card--flush">
              <OrderItemsTable order={order} />
            </section>
            <section className="card" style={{ maxWidth: 420, marginLeft: 'auto', width: '100%' }}>
              <OrderTotals order={order} />
              {order.trangThai === 'PENDING' && (
                <button
                  type="button"
                  className="btn btn--danger btn--block"
                  style={{ marginTop: 16 }}
                  onClick={() => setConfirmOpen(true)}
                >
                  Hủy đơn hàng
                </button>
              )}
            </section>
          </div>
        )}
      </QueryState>
      <ConfirmDialog
        open={confirmOpen}
        title={`Hủy đơn ${maDon}?`}
        message={cancelMessage}
        confirmText="Hủy đơn"
        danger
        loading={cancel.isPending}
        onConfirm={doCancel}
        onClose={() => setConfirmOpen(false)}
      />
    </>
  );
}
