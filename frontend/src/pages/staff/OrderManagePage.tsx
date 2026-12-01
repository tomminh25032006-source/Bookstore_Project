import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, QueryState } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from '@/constants/labels';
import { OrderBoard } from '@/features/order/components/OrderBoard';
import { OrderStatusBadge } from '@/features/order/components/OrderStatusBadge';
import { PaymentBadge } from '@/features/order/components/PaymentInfo';
import { RefundNotice } from '@/features/order/components/RefundNotice';
import { StaffOrderActions } from '@/features/order/components/StaffOrderActions';
import { useStaffOrders } from '@/features/order/hooks/useOrders';
import { useDebounce } from '@/hooks/useDebounce';
import type { OrderStatus, PaymentStatus } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils/format';

type View = 'board' | 'list';

const VIEW_KEY = 'staffOrders.view';

function loadView(): View {
  try {
    return localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'board';
  } catch {
    return 'board';
  }
}

function saveView(view: View) {
  try {
    localStorage.setItem(VIEW_KEY, view);
  } catch {
    // Trình duyệt chặn lưu trữ: chỉ không nhớ được chế độ, không ảnh hưởng chức năng
  }
}

const STATUSES = Object.keys(ORDER_STATUS_LABEL) as OrderStatus[];
const PAYMENT_STATUSES = Object.keys(PAYMENT_STATUS_LABEL) as PaymentStatus[];

/**
 * Quản lý đơn hàng – 2 chế độ (QĐ-14): Bảng (Kanban) để xử lý hằng ngày, Danh sách để tra cứu lịch sử.
 * Đơn chờ hoàn tiền xử lý qua nút thông báo ở đầu trang.
 */
export default function OrderManagePage() {
  const [view, setView] = useState<View>(loadView);
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<OrderStatus | undefined>();
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | undefined>();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);
  const debouncedKeyword = useDebounce(keyword);

  const changeView = (next: View) => {
    setView(next);
    saveView(next);
  };

  /** Từ Kanban / nút thông báo sang Danh sách với bộ lọc tương ứng. */
  const showList = (nextStatus?: OrderStatus, nextPayment?: PaymentStatus) => {
    setStatus(nextStatus);
    setPaymentStatus(nextPayment);
    setFrom('');
    setTo('');
    setPage(0);
    changeView('list');
  };

  const hasListFilter = !!status || !!paymentStatus || !!from || !!to;

  return (
    <>
      <PageHeader
        title="Quản lý đơn hàng"
        subtitle="Duyệt đơn, bàn giao vận chuyển, xác nhận giao thành công / thất bại và hoàn tiền"
        actions={
          <>
            <RefundNotice onShowAll={() => showList('CANCELLED', 'PENDING_REFUND')} />
            <div className="segmented" role="tablist" aria-label="Chế độ xem">
              {(['board', 'list'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={view === v}
                  className={`tab ${view === v ? 'tab--active' : ''}`}
                  onClick={() => changeView(v)}
                >
                  {v === 'board' ? 'Bảng' : 'Danh sách'}
                </button>
              ))}
            </div>
          </>
        }
      />

      <div className="toolbar">
        <div className="field toolbar__grow">
          <label className="field__label" htmlFor="o-kw">
            Mã đơn / khách hàng
          </label>
          <input
            id="o-kw"
            className="input"
            placeholder="VD: DH003 hoặc khach02"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
          />
        </div>
        {view === 'list' && (
          <>
            <div className="field">
              <label className="field__label" htmlFor="o-status">
                Trạng thái
              </label>
              <select
                id="o-status"
                className="select"
                value={status ?? ''}
                onChange={(e) => {
                  setStatus((e.target.value || undefined) as OrderStatus | undefined);
                  setPage(0);
                }}
              >
                <option value="">Tất cả</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {ORDER_STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field__label" htmlFor="o-pay">
                Thanh toán
              </label>
              <select
                id="o-pay"
                className="select"
                value={paymentStatus ?? ''}
                onChange={(e) => {
                  setPaymentStatus((e.target.value || undefined) as PaymentStatus | undefined);
                  setPage(0);
                }}
              >
                <option value="">Tất cả</option>
                {PAYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {PAYMENT_STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field__label" htmlFor="o-from">
                Từ ngày
              </label>
              <input
                id="o-from"
                type="date"
                className="input"
                value={from}
                max={to || undefined}
                onChange={(e) => {
                  setFrom(e.target.value);
                  setPage(0);
                }}
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="o-to">
                Đến ngày
              </label>
              <input
                id="o-to"
                type="date"
                className="input"
                value={to}
                min={from || undefined}
                onChange={(e) => {
                  setTo(e.target.value);
                  setPage(0);
                }}
              />
            </div>
            {hasListFilter && (
              <button type="button" className="btn btn--ghost" onClick={() => showList()}>
                Bỏ lọc
              </button>
            )}
          </>
        )}
      </div>

      {view === 'board' ? (
        <OrderBoard keyword={debouncedKeyword} onShowAll={(s) => showList(s)} />
      ) : (
        <OrderList
          filter={{ status, paymentStatus, keyword: debouncedKeyword, from, to }}
          page={page}
          onPage={setPage}
        />
      )}
    </>
  );
}

interface ListFilter {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  keyword: string;
  from: string;
  to: string;
}

function OrderList({ filter, page, onPage }: { filter: ListFilter; page: number; onPage: (p: number) => void }) {
  const { data, isLoading, error } = useStaffOrders({
    trangThai: filter.status,
    trangThaiTT: filter.paymentStatus,
    keyword: filter.keyword,
    from: filter.from,
    to: filter.to,
    page,
    size: 10,
    // Đơn chờ duyệt xử lý theo thứ tự đặt trước; còn lại mới nhất trước
    sort: filter.status === 'PENDING' ? 'ngayDat,asc' : 'ngayDat,desc',
  });

  return (
    <section className="card card--flush">
      <QueryState isLoading={isLoading} error={error}>
        {data?.items.length === 0 ? (
          <EmptyState icon="package" title="Không có đơn hàng phù hợp" />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Ngày đặt</th>
                  <th className="text-right">SL sách</th>
                  <th className="text-right">Tổng tiền</th>
                  <th>Trạng thái</th>
                  <th>Thanh toán</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data?.items.map((o) => (
                  <tr key={o.maDon}>
                    <td>
                      <strong>{o.maDon}</strong>
                    </td>
                    <td>{o.tenDangNhap}</td>
                    <td>{formatDateTime(o.ngayDat)}</td>
                    <td className="text-right">{o.tongSoLuong}</td>
                    <td className="text-right nowrap">{formatCurrency(o.tongTien)}</td>
                    <td>
                      <OrderStatusBadge status={o.trangThai} />
                    </td>
                    <td>
                      <PaymentBadge method={o.phuongThucTT} status={o.trangThaiTT} />
                    </td>
                    <td>
                      <StaffOrderActions order={o} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && (
          <Pagination page={data.page} totalPages={data.totalPages} totalItems={data.totalItems} onChange={onPage} />
        )}
      </QueryState>
    </section>
  );
}
