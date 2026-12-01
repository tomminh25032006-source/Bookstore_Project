import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, QueryState } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { useInvoices } from '@/features/invoice/hooks/useInvoices';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency, formatDateTime } from '@/utils/format';

export default function InvoiceListPage() {
  // Mặc định hiện hóa đơn mọi ngày; chọn ngày khi cần lọc
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const filteringByDate = !!from || !!to;
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);
  const debouncedKeyword = useDebounce(keyword);
  const { data, isLoading, error } = useInvoices({ from, to, keyword: debouncedKeyword, page, size: 10 });

  const total = data?.items.reduce((sum, i) => sum + i.tongTien, 0) ?? 0;

  return (
    <>
      <PageHeader
        title="Danh sách hóa đơn"
        subtitle="Hóa đơn được lập khi đơn hàng giao thành công"
      />
      <div className="toolbar">
        <div className="field">
          <label className="field__label" htmlFor="i-from">
            Từ ngày
          </label>
          <input
            id="i-from"
            type="date"
            className="input"
            value={from}
            max={to}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="i-to">
            Đến ngày
          </label>
          <input
            id="i-to"
            type="date"
            className="input"
            value={to}
            min={from}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="field toolbar__grow">
          <label className="field__label" htmlFor="i-kw">
            Mã hóa đơn / mã đơn / khách hàng
          </label>
          <input id="i-kw" className="input" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
        </div>
        {filteringByDate && (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              setFrom('');
              setTo('');
              setPage(0);
            }}
          >
            Bỏ lọc ngày
          </button>
        )}
      </div>
      <section className="card card--flush">
        <QueryState isLoading={isLoading} error={error}>
          {data?.items.length === 0 ? (
            <EmptyState
              icon="receipt"
              title={filteringByDate || keyword ? 'Không có hóa đơn phù hợp' : 'Chưa có hóa đơn nào'}
            />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Số HĐ</th>
                    <th>Mã đơn</th>
                    <th>Khách hàng</th>
                    <th>Người lập</th>
                    <th>Ngày lập</th>
                    <th className="text-right">Tổng tiền</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data?.items.map((i) => (
                    <tr key={i.maHoaDon}>
                      <td>
                        <strong>{i.maHoaDon}</strong>
                      </td>
                      <td>
                        <Link to={`/staff/orders/${i.maDon}`}>{i.maDon}</Link>
                      </td>
                      <td>{i.tenDangNhap}</td>
                      <td>{i.nguoiLap || '—'}</td>
                      <td>{formatDateTime(i.ngayLap)}</td>
                      <td className="text-right nowrap">{formatCurrency(i.tongTien)}</td>
                      <td className="text-right">
                        <Link to={`/staff/invoices/${i.maHoaDon}`} className="btn btn--ghost btn--sm">
                          Xem / In
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={5}>Cộng trang này</td>
                    <td className="text-right nowrap">{formatCurrency(total)}</td>
                    <td />
                  </tr>
                </tfoot>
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
