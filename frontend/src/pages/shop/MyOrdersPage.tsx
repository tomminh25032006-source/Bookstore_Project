import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, QueryState } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { StatusTabs } from '@/components/ui/StatusTabs';
import { OrderStatusBadge } from '@/features/order/components/OrderStatusBadge';
import { PaymentBadge } from '@/features/order/components/PaymentInfo';
import { useMyOrders } from '@/features/order/hooks/useOrders';
import type { OrderStatus } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils/format';

export default function MyOrdersPage() {
  const [status, setStatus] = useState<OrderStatus | undefined>();
  const [page, setPage] = useState(0);
  const { data, isLoading, error } = useMyOrders({ trangThai: status, page, size: 10 });

  return (
    <>
      <PageHeader title="Đơn hàng của tôi" subtitle="Theo dõi trạng thái các đơn đã đặt" />
      <div style={{ marginBottom: 16 }}>
        <StatusTabs
          value={status}
          onChange={(s) => {
            setStatus(s);
            setPage(0);
          }}
        />
      </div>
      <section className="card card--flush">
        <QueryState isLoading={isLoading} error={error}>
          {data?.items.length === 0 ? (
            <EmptyState icon="package" title="Chưa có đơn hàng nào">
              <Link to="/books" className="btn btn--primary">
                Mua sách ngay
              </Link>
            </EmptyState>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Mã đơn</th>
                    <th>Ngày đặt</th>
                    <th className="text-right">Số lượng</th>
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
                      <td>{formatDateTime(o.ngayDat)}</td>
                      <td className="text-right">{o.tongSoLuong} cuốn</td>
                      <td className="text-right nowrap">{formatCurrency(o.tongTien)}</td>
                      <td>
                        <OrderStatusBadge status={o.trangThai} />
                      </td>
                      <td>
                        <PaymentBadge method={o.phuongThucTT} status={o.trangThaiTT} />
                      </td>
                      <td className="text-right">
                        <div className="table__actions" style={{ justifyContent: 'flex-end' }}>
                          {o.maHoaDon && (
                            <Link to={`/my-orders/${o.maDon}/invoice`} className="btn btn--primary btn--sm">
                              Hóa đơn
                            </Link>
                          )}
                          <Link to={`/my-orders/${o.maDon}`} className="btn btn--ghost btn--sm">
                            Xem
                          </Link>
                        </div>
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
