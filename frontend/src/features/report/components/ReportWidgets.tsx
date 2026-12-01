import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { EmptyState } from '@/components/ui/Feedback';
import type { ReportSummary, RevenuePoint, TopBook } from '@/types';
import { formatCurrency } from '@/utils/format';

const compactMoney = (v: number) =>
  v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}tr` : v >= 1000 ? `${Math.round(v / 1000)}k` : String(v);

export function KpiCards({ summary }: { summary: ReportSummary }) {
  const cards = [
    { label: 'Doanh thu', value: formatCurrency(summary.doanhThu), accent: true },
    { label: 'Số hóa đơn', value: summary.soHoaDon },
    { label: 'Đơn chờ duyệt', value: summary.donChoDuyet },
    { label: 'Đơn đã duyệt', value: summary.donDaDuyet },
    { label: 'Đơn đang giao', value: summary.donDangGiao },
    { label: 'Đơn hoàn thành', value: summary.donHoanThanh },
    { label: 'Đơn đã hủy', value: summary.donDaHuy },
  ];
  return (
    <div className="grid grid--kpi">
      {cards.map((c) => (
        <div key={c.label} className={`card stat-card fade-in ${c.accent ? 'stat-card--accent' : ''}`}>
          <span className="stat-card__label">{c.label}</span>
          <span className="stat-card__value">{c.value}</span>
        </div>
      ))}
    </div>
  );
}

export function RevenueChart({ data }: { data: RevenuePoint[] }) {
  if (!data.some((d) => d.doanhThu > 0)) {
    return <EmptyState icon="chart" title="Chưa có doanh thu trong khoảng thời gian này" />;
  }
  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis dataKey="ky" tick={{ fontSize: 12, fill: 'var(--color-text-muted)' }} />
          <YAxis tickFormatter={compactMoney} tick={{ fontSize: 12, fill: 'var(--color-text-muted)' }} width={48} />
          <Tooltip
            formatter={(v: number) => [formatCurrency(v), 'Doanh thu']}
            contentStyle={{
              background: 'var(--color-surface-solid)',
              border: '1px solid var(--color-border)',
              borderRadius: 12,
            }}
          />
          <Bar dataKey="doanhThu" fill="var(--color-primary)" radius={[6, 6, 0, 0]} maxBarSize={42} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TopBooksTable({ data }: { data: TopBook[] }) {
  if (data.length === 0) return <EmptyState icon="book" title="Chưa có sách được bán" />;
  const max = Math.max(...data.map((d) => d.daBan));
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>#</th>
            <th>Sách</th>
            <th>Đã bán</th>
            <th className="text-right">Giá trị bán (trước CK)</th>
          </tr>
        </thead>
        <tbody>
          {data.map((b, i) => (
            <tr key={b.maSach}>
              <td>{i + 1}</td>
              <td>
                <div>{b.tenSach}</div>
                <div
                  aria-hidden
                  style={{
                    height: 6,
                    marginTop: 4,
                    borderRadius: 4,
                    width: `${(b.daBan / max) * 100}%`,
                    background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))',
                  }}
                />
              </td>
              <td>{b.daBan}</td>
              <td className="text-right nowrap">{formatCurrency(b.doanhThu)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
