import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, QueryState } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { StatusTabs } from '@/components/ui/StatusTabs';
import { OrderStatusBadge } from '@/features/order/components/OrderStatusBadge';
import { PaymentBadge } from '@/features/order/components/PaymentInfo';
import { StaffOrderActions } from '@/features/order/components/StaffOrderActions';
import { useStaffOrders } from '@/features/order/hooks/useOrders';
import { useDebounce } from '@/hooks/useDebounce';
import type { OrderStatus, PaymentStatus } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils/format';

export default function OrderManagePage() {
  const [status, setStatus] = useState<OrderStatus | undefined>('PENDING');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | undefined>();
  const [keyword, setKeyword] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);
  const debouncedKeyword = useDebounce(keyword);

  const { data, isLoading, error } = useStaffOrders({
    trangThai: status,
    trangThaiTT: paymentStatus,
    keyword: debouncedKeyword,
    from,
    to,
    page,
    size: 10,
    // Đơn chờ duyệt xử lý theo thứ tự đặt trước – làm trước
    sort: status === 'PENDING' ? 'ngayDat,asc' : 'ngayDat,desc',
  });

  const onlyPendingRefund = status === 'CANCELLED' && paymentStatus === 'PENDING_REFUND';

  return (
    <>
      <PageHeader title="Quản lý đơn hàng" subtitle="Duyệt đơn (trừ kho), hủy đơn (hoàn kho) và lập hóa đơn" />
      <div className="toolbar">
        <StatusTabs
          value={onlyPendingRefund ? undefined : status}
          onChange={(s) => {
            setStatus(s);
            setPaymentStatus(undefined);
            setPage(0);
          }}
        />
        <button
          type="button"
          className={`chip ${onlyPendingRefund ? 'chip--active' : ''}`}
          onClick={() => {
            if (onlyPendingRefund) {
              setStatus('PENDING');
              setPaymentStatus(undefined);
            } else {
              setStatus('CANCELLED');
              setPaymentStatus('PENDING_REFUND');
            }
            setPage(0);
          }}
        >
          Chờ hoàn tiền
        </button>
      </div>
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
        <div className="field">
          <label className="field__label" htmlFor="o-from">
            Từ ngày
          </label>
          <input id="o-from" type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="o-to">
            Đến ngày
          </label>
          <input id="o-to" type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>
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
            <Pagination page={data.page} totalPages={data.totalPages} totalItems={data.totalItems} onChange={setPage} />
          )}
        </QueryState>
      </section>
    </>
  );
}
