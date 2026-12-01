import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { QueryState } from '@/components/ui/Feedback';
import { StockBadge } from '@/features/book/components/StockBadge';
import { KpiCards, RevenueChart, TopBooksTable } from '@/features/report/components/ReportWidgets';
import { useLowStock, useReportSummary, useRevenue, useTopBooks } from '@/features/report/hooks/useReports';
import type { ReportGroupBy } from '@/types';
import { firstDayOfMonth, toIsoDate, today } from '@/utils/format';

export default function ReportPage() {
  const [from, setFrom] = useState(firstDayOfMonth());
  const [to, setTo] = useState(today());
  const [groupBy, setGroupBy] = useState<ReportGroupBy>('DAY');
  const range = { from, to };

  const summary = useReportSummary(range);
  const revenue = useRevenue(range, groupBy);
  const topBooks = useTopBooks(range);
  const lowStock = useLowStock();

  const quickRanges = [
    { label: 'Tháng này', from: firstDayOfMonth(), to: today() },
    { label: '30 ngày', from: toIsoDate(new Date(Date.now() - 29 * 86_400_000)), to: today() },
    { label: 'Năm nay', from: `${new Date().getFullYear()}-01-01`, to: today() },
  ];

  return (
    <>
      <PageHeader
        title="Thống kê – báo cáo"
        subtitle="Doanh thu và sách bán chạy đều tính trên các đơn đã lập hóa đơn trong khoảng thời gian chọn"
      />
      <div className="toolbar">
        <div className="field">
          <label className="field__label" htmlFor="r-from">
            Từ ngày
          </label>
          <input id="r-from" type="date" className="input" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="r-to">
            Đến ngày
          </label>
          <input id="r-to" type="date" className="input" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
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
            </div>
            <QueryState isLoading={lowStock.isLoading} error={lowStock.error}>
              <div className="table-wrap">
                <table className="table">
                  <tbody>
                    {lowStock.data?.map((b) => (
                      <tr key={b.maSach}>
                        <td>{b.maSach}</td>
                        <td>{b.tenSach}</td>
                        <td className="text-right">
                          <StockBadge stock={b.soLuongTon} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </QueryState>
          </section>
        </div>
      </div>
    </>
  );
}
