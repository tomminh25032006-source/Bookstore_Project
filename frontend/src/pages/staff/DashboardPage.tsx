import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, QueryState } from '@/components/ui/Feedback';
import { StaffOrderActions } from '@/features/order/components/StaffOrderActions';
import { useStaffOrders } from '@/features/order/hooks/useOrders';
import { KpiCards, RevenueChart, TopBooksTable } from '@/features/report/components/ReportWidgets';
import { useLowStock, useReportSummary, useRevenue, useTopBooks } from '@/features/report/hooks/useReports';
import type { ReportGroupBy } from '@/types';
import { firstDayOfMonth, formatCurrency, formatDateTime, toIsoDate, today } from '@/utils/format';

/**
 * Tổng quan của nhân viên – gộp cả trang Thống kê cũ (QĐ-19): số liệu theo khoảng ngày, biểu đồ doanh thu,
 * sách bán chạy, sách sắp hết hàng và đơn chờ duyệt.
 */
export default function DashboardPage() {
  const [from, setFrom] = useState(firstDayOfMonth());
  const [to, setTo] = useState(today());
  const [groupBy, setGroupBy] = useState<ReportGroupBy>('DAY');
  const range = { from, to };

  const summary = useReportSummary(range);
  const revenue = useRevenue(range, groupBy);
  const topBooks = useTopBooks(range);
  const lowStock = useLowStock();
  const pending = useStaffOrders({ trangThai: 'PENDING', page: 0, size: 5, sort: 'ngayDat,asc' });

  const quickRanges = [
    { label: 'Tháng này', from: firstDayOfMonth(), to: today() },
    { label: '30 ngày', from: toIsoDate(new Date(Date.now() - 29 * 86_400_000)), to: today() },
    { label: 'Năm nay', from: `${new Date().getFullYear()}-01-01`, to: today() },
  ];

  return (
    <>
      <PageHeader
        title="Tổng quan"
        subtitle="Doanh thu và sách bán chạy tính trên các đơn đã giao thành công (có hóa đơn) trong khoảng thời gian chọn"
      />
      <div className="toolbar">
        <div className="field">
          <label className="field__label" htmlFor="d-from">
            Từ ngày
          </label>
          <input id="d-from" type="date" className="input" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="d-to">
            Đến ngày
          </label>
          <input id="d-to" type="date" className="input" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
        </div>
        <div className="chips">
          {quickRanges.map((r) => (
            <button
              key={r.label}
              type="button"
              className={`chip ${from === r.from && to === r.to ? 'chip--active' : ''}`}
              onClick={() => {
                setFrom(r.from);
                setTo(r.to);
                setGroupBy(r.label === 'Năm nay' ? 'MONTH' : 'DAY');
              }}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="stack">
        <QueryState isLoading={summary.isLoading} error={summary.error}>
          {summary.data && <KpiCards summary={summary.data} />}
        </QueryState>

        <section className="card">
          <div className="card__title">
            <h2>Doanh thu</h2>
            <div className="segmented" role="tablist">
              {(['DAY', 'MONTH'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  role="tab"
                  aria-selected={groupBy === g}
                  className={`tab ${groupBy === g ? 'tab--active' : ''}`}
                  onClick={() => setGroupBy(g)}
                >
                  {g === 'DAY' ? 'Theo ngày' : 'Theo tháng'}
                </button>
              ))}
            </div>
          </div>
          <QueryState isLoading={revenue.isLoading} error={revenue.error}>
            {revenue.data && <RevenueChart data={revenue.data} />}
          </QueryState>
        </section>

        <div className="grid grid--2">
          <section className="card card--flush">
            <div className="card__title">
              <h2>Top 5 sách bán chạy</h2>
            </div>
            <QueryState isLoading={topBooks.isLoading} error={topBooks.error}>
              {topBooks.data && <TopBooksTable data={topBooks.data} />}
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
      </div>
    </>
  );
}
