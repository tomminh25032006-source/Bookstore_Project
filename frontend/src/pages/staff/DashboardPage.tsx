import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, QueryState } from '@/components/ui/Feedback';
import { StaffOrderActions } from '@/features/order/components/StaffOrderActions';
import { useStaffOrders } from '@/features/order/hooks/useOrders';
import { KpiCards } from '@/features/report/components/ReportWidgets';
import { useLowStock, useReportSummary } from '@/features/report/hooks/useReports';
import { firstDayOfMonth, formatCurrency, formatDateTime, today } from '@/utils/format';

export default function DashboardPage() {
  const range = { from: firstDayOfMonth(), to: today() };
  const summary = useReportSummary(range);
  const pending = useStaffOrders({ trangThai: 'PENDING', page: 0, size: 5, sort: 'ngayDat,asc' });
  const lowStock = useLowStock();

  return (
    <>
      <PageHeader title="Tổng quan" subtitle="Số liệu từ đầu tháng đến hôm nay" />
      <div className="stack">
        <QueryState isLoading={summary.isLoading} error={summary.error}>
          {summary.data && <KpiCards summary={summary.data} />}
        </QueryState>

        <div className="grid grid--2">
          <section className="card card--flush">
            <div className="card__title">
              <h2>Đơn chờ duyệt</h2>
              <Link to="/staff/orders">Xem tất cả →</Link>
            </div>
            <QueryState isLoading={pending.isLoading} error={pending.error}>
              {pending.data?.items.length === 0 ? (
                <EmptyState icon="check" title="Không còn đơn nào chờ duyệt" />
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <tbody>
                      {pending.data?.items.map((o) => (
                        <tr key={o.maDon}>
                          <td>
                            <strong>{o.maDon}</strong>
                            <div className="muted" style={{ fontSize: '0.82rem' }}>
                              {o.tenDangNhap} · {formatDateTime(o.ngayDat)}
                            </div>
                          </td>
                          <td className="text-right nowrap">{formatCurrency(o.tongTien)}</td>
                          <td>
                            <StaffOrderActions order={o} showDetailLink={false} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </QueryState>
          </section>

          <section className="card card--flush">
            <div className="card__title">
              <h2>Sách sắp hết hàng</h2>
              <Link to="/staff/books">Quản lý sách →</Link>
            </div>
            <QueryState isLoading={lowStock.isLoading} error={lowStock.error}>
              {lowStock.data?.length === 0 ? (
                <EmptyState icon="book" title="Kho sách vẫn còn đủ" />
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <tbody>
                      {lowStock.data?.map((b) => (
                        <tr key={b.maSach}>
                          <td>
                            {b.tenSach}
                            <div className="muted" style={{ fontSize: '0.82rem' }}>
                              {b.maSach}
                            </div>
                          </td>
                          <td className="text-right">
                            <span className={`badge ${b.soLuongTon === 0 ? 'badge--danger' : 'badge--warning'}`}>
                              Còn {b.soLuongTon}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </QueryState>
          </section>
        </div>
      </div>
    </>
  );
}
