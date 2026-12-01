import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '@/api/axiosClient';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { toast } from '@/stores/toastStore';
import type { OrderSummary } from '@/types';
import { formatCurrency } from '@/utils/format';
import { useApproveOrder, useCancelOrder, useConfirmPayment, useConfirmRefund } from '../hooks/useOrders';

type ActionOrder = Pick<OrderSummary, 'maDon' | 'trangThai' | 'phuongThucTT' | 'trangThaiTT' | 'tongTien'> & {
  maHoaDon?: string | null;
};

interface StaffOrderActionsProps {
  order: ActionOrder;
  showDetailLink?: boolean;
}

type PendingAction = 'approve' | 'cancel' | 'confirmPayment' | 'confirmRefund' | null;

/**
 * Nút thao tác theo bảng chuyển trạng thái (docs/02 §6):
 * - Đơn chuyển khoản chưa nhận tiền: "Xác nhận đã nhận tiền" trước, sau đó mới "Duyệt".
 * - Đơn đã duyệt: "Lập hóa đơn" hoặc "Hủy" (khi chưa có hóa đơn).
 * - Đơn đã hủy ở trạng thái "Chờ hoàn tiền": "Xác nhận đã hoàn tiền".
 */
export function StaffOrderActions({ order, showDetailLink = true }: StaffOrderActionsProps) {
  const { maDon, trangThai, maHoaDon, phuongThucTT, trangThaiTT } = order;
  const approve = useApproveOrder();
  const cancel = useCancelOrder();
  const confirmPayment = useConfirmPayment();
  const confirmRefund = useConfirmRefund();
  const [pending, setPending] = useState<PendingAction>(null);

  const isTransfer = phuongThucTT === 'BANK_TRANSFER';
  const waitingTransfer = isTransfer && trangThaiTT === 'UNPAID' && trangThai !== 'CANCELLED';
  const canApprove = trangThai === 'PENDING' && !waitingTransfer;
  const canCancel = trangThai === 'PENDING' || (trangThai === 'APPROVED' && !maHoaDon);
  const needsRefund = trangThai === 'CANCELLED' && trangThaiTT === 'PENDING_REFUND';

  const run = async () => {
    try {
      if (pending === 'approve') {
        await approve.mutateAsync(maDon);
        toast.success(`Đã duyệt đơn ${maDon}, tồn kho đã được trừ`);
      } else if (pending === 'confirmPayment') {
        await confirmPayment.mutateAsync(maDon);
        toast.success(`Đã xác nhận nhận tiền cho đơn ${maDon}`);
      } else if (pending === 'confirmRefund') {
        await confirmRefund.mutateAsync(maDon);
        toast.success(`Đã xác nhận hoàn tiền cho đơn ${maDon}`);
      } else if (pending === 'cancel') {
        await cancel.mutateAsync(maDon);
        const refund = trangThaiTT === 'PAID' ? ' Đơn đã chuyển sang trạng thái Chờ hoàn tiền.' : '';
        toast.success(
          (trangThai === 'APPROVED' ? `Đã hủy đơn ${maDon}, sách đã được hoàn về kho.` : `Đã hủy đơn ${maDon}.`) +
            refund,
        );
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setPending(null);
    }
  };

  const dialog: Record<Exclude<PendingAction, null>, { title: string; message: string; confirm: string }> = {
    approve: {
      title: `Duyệt đơn ${maDon}?`,
      message: 'Hệ thống sẽ kiểm tra tồn kho và tự động trừ số lượng sách tương ứng.',
      confirm: 'Duyệt đơn',
    },
    confirmPayment: {
      title: `Xác nhận đã nhận tiền đơn ${maDon}?`,
      message: `Đối chiếu sao kê ngân hàng: số tiền ${formatCurrency(order.tongTien)}, nội dung chuyển khoản "${maDon}".`,
      confirm: 'Đã nhận tiền',
    },
    confirmRefund: {
      title: `Xác nhận đã hoàn tiền đơn ${maDon}?`,
      message: `Xác nhận đã chuyển khoản hoàn lại đủ ${formatCurrency(order.tongTien)} cho khách hàng.`,
      confirm: 'Đã hoàn tiền',
    },
    cancel: {
      title: `Hủy đơn ${maDon}?`,
      message:
        (trangThai === 'APPROVED'
          ? 'Đơn đã duyệt: số lượng sách sẽ được hoàn lại vào kho.'
          : 'Đơn chưa trừ kho nên tồn kho không thay đổi.') +
        (trangThaiTT === 'PAID' ? ' Khách đã chuyển khoản – đơn sẽ chuyển sang trạng thái Chờ hoàn tiền.' : ''),
      confirm: 'Hủy đơn',
    },
  };

  return (
    <div className="table__actions">
      {showDetailLink && (
        <Link className="btn btn--ghost btn--sm" to={`/staff/orders/${maDon}`}>
          Chi tiết
        </Link>
      )}
      {waitingTransfer && (
        <button type="button" className="btn btn--accent btn--sm" onClick={() => setPending('confirmPayment')}>
          Xác nhận đã nhận tiền
        </button>
      )}
      {canApprove && (
        <button type="button" className="btn btn--success btn--sm" onClick={() => setPending('approve')}>
          Duyệt
        </button>
      )}
      {trangThai === 'APPROVED' && !maHoaDon && (
        <Link className="btn btn--primary btn--sm" to={`/staff/invoices/new?maDon=${maDon}`}>
          Lập hóa đơn
        </Link>
      )}
      {needsRefund && (
        <button type="button" className="btn btn--accent btn--sm" onClick={() => setPending('confirmRefund')}>
          Xác nhận đã hoàn tiền
        </button>
      )}
      {maHoaDon && (
        <Link className="btn btn--ghost btn--sm" to={`/staff/invoices/${maHoaDon}`}>
          Hóa đơn {maHoaDon}
        </Link>
      )}
      {canCancel && (
        <button type="button" className="btn btn--danger btn--sm" onClick={() => setPending('cancel')}>
          Hủy
        </button>
      )}

      <ConfirmDialog
        open={pending !== null}
        title={pending ? dialog[pending].title : ''}
        message={pending ? dialog[pending].message : ''}
        confirmText={pending ? dialog[pending].confirm : ''}
        danger={pending === 'cancel'}
        loading={approve.isPending || cancel.isPending || confirmPayment.isPending || confirmRefund.isPending}
        onConfirm={run}
        onClose={() => setPending(null)}
      />
    </div>
  );
}
