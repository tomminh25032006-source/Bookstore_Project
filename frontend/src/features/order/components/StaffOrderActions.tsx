import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '@/api/axiosClient';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DELIVERY_FAILED_REASONS } from '@/constants/labels';
import { toast } from '@/stores/toastStore';
import type { OrderSummary } from '@/types';
import { formatCurrency } from '@/utils/format';
import {
  useApproveOrder,
  useCancelOrder,
  useConfirmPayment,
  useConfirmRefund,
  useDeliveryFailed,
  useShipOrder,
} from '../hooks/useOrders';

type ActionOrder = Pick<OrderSummary, 'maDon' | 'trangThai' | 'phuongThucTT' | 'trangThaiTT' | 'tongTien'> & {
  maHoaDon?: string | null;
};

interface StaffOrderActionsProps {
  order: ActionOrder;
  showDetailLink?: boolean;
  /** inline: hàng nút trong bảng / trang chi tiết; card: 1 nút chính + menu "⋯" trên thẻ Kanban. */
  layout?: 'inline' | 'card';
}

type PendingAction = 'approve' | 'cancel' | 'confirmPayment' | 'confirmRefund' | 'ship' | 'deliveryFailed' | null;

const OTHER_REASON = '__other__';

/**
 * Nút thao tác theo bảng chuyển trạng thái (docs/02 §6):
 * - Chờ duyệt: đơn chuyển khoản phải "Xác nhận đã nhận tiền" trước, sau đó mới "Duyệt". Có thể "Hủy".
 * - Đã duyệt: "Bàn giao vận chuyển" hoặc "Hủy" (hoàn kho).
 * - Đang giao: "Giao thành công" (lập hóa đơn) hoặc "Giao thất bại" (hoàn kho).
 * - Đã hủy: đơn chuyển khoản chưa xác nhận tiền vẫn "Xác nhận đã nhận tiền" được (→ Chờ hoàn tiền);
 *   đơn "Chờ hoàn tiền" thì "Xác nhận đã hoàn tiền".
 */
export function StaffOrderActions({ order, showDetailLink = true, layout = 'inline' }: StaffOrderActionsProps) {
  const { maDon, trangThai, maHoaDon, phuongThucTT, trangThaiTT } = order;
  const approve = useApproveOrder();
  const cancel = useCancelOrder();
  const confirmPayment = useConfirmPayment();
  const confirmRefund = useConfirmRefund();
  const ship = useShipOrder();
  const deliveryFailed = useDeliveryFailed();
  const [pending, setPending] = useState<PendingAction>(null);
  const [reason, setReason] = useState<string>(DELIVERY_FAILED_REASONS[0]);
  const [otherReason, setOtherReason] = useState('');

  const isTransfer = phuongThucTT === 'BANK_TRANSFER';
  const isCancelled = trangThai === 'CANCELLED';
  const waitingTransfer = isTransfer && trangThaiTT === 'UNPAID';
  const canApprove = trangThai === 'PENDING' && !waitingTransfer;
  const canCancel = trangThai === 'PENDING' || trangThai === 'APPROVED';
  const needsRefund = isCancelled && trangThaiTT === 'PENDING_REFUND';
  const lyDo = reason === OTHER_REASON ? otherReason.trim() : reason;
  const busy =
    approve.isPending ||
    cancel.isPending ||
    confirmPayment.isPending ||
    confirmRefund.isPending ||
    ship.isPending ||
    deliveryFailed.isPending;

  const openDeliveryFailed = () => {
    setReason(DELIVERY_FAILED_REASONS[0]);
    setOtherReason('');
    setPending('deliveryFailed');
  };

  const run = async () => {
    if (pending === 'deliveryFailed' && !lyDo) {
      toast.error('Vui lòng nhập lý do giao thất bại');
      return;
    }
    try {
      if (pending === 'approve') {
        await approve.mutateAsync(maDon);
        toast.success(`Đã duyệt đơn ${maDon}, tồn kho đã được trừ`);
      } else if (pending === 'confirmPayment') {
        await confirmPayment.mutateAsync(maDon);
        toast.success(
          isCancelled
            ? `Đã ghi nhận tiền của đơn ${maDon}, đơn chuyển sang Chờ hoàn tiền`
            : `Đã xác nhận nhận tiền cho đơn ${maDon}`,
        );
      } else if (pending === 'confirmRefund') {
        await confirmRefund.mutateAsync(maDon);
        toast.success(`Đã xác nhận hoàn tiền cho đơn ${maDon}`);
      } else if (pending === 'ship') {
        await ship.mutateAsync(maDon);
        toast.success(`Đơn ${maDon} đã chuyển sang Đang giao`);
      } else if (pending === 'deliveryFailed') {
        await deliveryFailed.mutateAsync({ maDon, lyDo });
        toast.success(
          `Đã ghi nhận giao thất bại đơn ${maDon}, sách đã được hoàn về kho.` +
            (trangThaiTT === 'PAID' ? ' Đơn đã chuyển sang trạng thái Chờ hoàn tiền.' : ''),
        );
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

  const dialog: Record<Exclude<PendingAction, null>, { title: string; message: ReactNode; confirm: string }> = {
    approve: {
      title: `Duyệt đơn ${maDon}?`,
      message: 'Hệ thống sẽ kiểm tra tồn kho và tự động trừ số lượng sách tương ứng.',
      confirm: 'Duyệt đơn',
    },
    confirmPayment: {
      title: `Xác nhận đã nhận tiền đơn ${maDon}?`,
      message:
        `Đối chiếu sao kê ngân hàng: số tiền ${formatCurrency(order.tongTien)}, nội dung chuyển khoản "${maDon}".` +
        (isCancelled ? ' Đơn đã bị hủy nên sẽ chuyển sang Chờ hoàn tiền để hoàn lại cho khách.' : ''),
      confirm: 'Đã nhận tiền',
    },
    confirmRefund: {
      title: `Xác nhận đã hoàn tiền đơn ${maDon}?`,
      message: `Xác nhận đã chuyển khoản hoàn lại đủ ${formatCurrency(order.tongTien)} cho khách hàng.`,
      confirm: 'Đã hoàn tiền',
    },
    ship: {
      title: `Bàn giao vận chuyển đơn ${maDon}?`,
      message: 'Sách đã đóng gói và giao cho nhân viên giao hàng. Đơn sẽ chuyển sang Đang giao.',
      confirm: 'Bàn giao',
    },
    deliveryFailed: {
      title: `Giao thất bại đơn ${maDon}?`,
      message: (
        <div className="stack" style={{ gap: 12 }}>
          <span>
            Chỉ ghi nhận khi hàng đã về lại kho. Sách sẽ được hoàn kho và đơn chuyển sang Đã hủy
            {trangThaiTT === 'PAID' ? ', khách đã trả tiền nên đơn chuyển sang Chờ hoàn tiền' : ''}.
          </span>
          <div className="field">
            <label className="field__label" htmlFor={`fail-${maDon}`}>
              Lý do
            </label>
            <select
              id={`fail-${maDon}`}
              className="select"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            >
              {DELIVERY_FAILED_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
              <option value={OTHER_REASON}>Lý do khác…</option>
            </select>
          </div>
          {reason === OTHER_REASON && (
            <input
              className="input"
              maxLength={200}
              placeholder="Nhập lý do"
              value={otherReason}
              onChange={(e) => setOtherReason(e.target.value)}
              aria-label="Lý do khác"
            />
          )}
        </div>
      ),
      confirm: 'Giao thất bại',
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

  const confirmDialog = (
    <ConfirmDialog
      open={pending !== null}
      title={pending ? dialog[pending].title : ''}
      message={pending ? dialog[pending].message : ''}
      confirmText={pending ? dialog[pending].confirm : ''}
      danger={pending === 'cancel' || pending === 'deliveryFailed'}
      loading={busy}
      onConfirm={run}
      onClose={() => setPending(null)}
    />
  );

  if (layout === 'card') {
    // Thẻ Kanban: 1 nút chính cho bước tiếp theo, thao tác phụ trong menu "⋯".
    // Đơn đã hủy chỉ còn việc hoàn tiền (đối chiếu tiền đơn CK đã hủy làm ở trang chi tiết).
    let primary: CardAction | null = null;
    const more: CardAction[] = [];
    if (trangThai === 'PENDING') {
      primary = waitingTransfer
        ? { label: 'Xác nhận đã nhận tiền', tone: 'btn--accent', onClick: () => setPending('confirmPayment') }
        : { label: 'Duyệt', tone: 'btn--success', onClick: () => setPending('approve') };
      more.push({ label: 'Hủy đơn', onClick: () => setPending('cancel') });
    } else if (trangThai === 'APPROVED') {
      primary = { label: 'Bàn giao vận chuyển', tone: 'btn--primary', onClick: () => setPending('ship') };
      more.push({ label: 'Hủy đơn', onClick: () => setPending('cancel') });
    } else if (trangThai === 'SHIPPING') {
      primary = { label: 'Giao thành công', tone: 'btn--success', to: `/staff/invoices/new?maDon=${maDon}` };
      more.push({ label: 'Giao thất bại', onClick: openDeliveryFailed });
    } else if (needsRefund) {
      primary = { label: 'Xác nhận đã hoàn tiền', tone: 'btn--accent', onClick: () => setPending('confirmRefund') };
    }
    if (!primary) return null;

    return (
      <div className="card-actions">
        {primary.to ? (
          <Link className={`btn btn--sm ${primary.tone}`} to={primary.to}>
            {primary.label}
          </Link>
        ) : (
          <button type="button" className={`btn btn--sm ${primary.tone}`} onClick={primary.onClick}>
            {primary.label}
          </button>
        )}
        {more.length > 0 && <MoreMenu items={more} />}
        {confirmDialog}
      </div>
    );
  }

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
      {trangThai === 'APPROVED' && (
        <button type="button" className="btn btn--primary btn--sm" onClick={() => setPending('ship')}>
          Bàn giao vận chuyển
        </button>
      )}
      {trangThai === 'SHIPPING' && (
        <>
          <Link className="btn btn--success btn--sm" to={`/staff/invoices/new?maDon=${maDon}`}>
            Giao thành công
          </Link>
          <button type="button" className="btn btn--danger btn--sm" onClick={openDeliveryFailed}>
            Giao thất bại
          </button>
        </>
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

      {confirmDialog}
    </div>
  );
}

interface CardAction {
  label: string;
  tone?: string;
  onClick?: () => void;
  to?: string;
}

/** Menu "⋯" trên thẻ Kanban: đóng khi chọn, bấm ra ngoài hoặc Esc. */
function MoreMenu({ items }: { items: CardAction[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="menu" ref={ref}>
      <button
        type="button"
        className="btn btn--ghost btn--sm menu__trigger"
        aria-label="Thao tác khác"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        ⋯
      </button>
      {open && (
        <div className="menu__list" role="menu">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              className="menu__item"
              onClick={() => {
                setOpen(false);
                item.onClick?.();
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
