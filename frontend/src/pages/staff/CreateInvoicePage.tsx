import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '@/api/axiosClient';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, ErrorAlert, QueryState, Spinner } from '@/components/ui/Feedback';
import { useCreateInvoice, useInvoicePreview } from '@/features/invoice/hooks/useInvoices';
import { PaymentBadge } from '@/features/order/components/PaymentInfo';
import { useStaffOrders } from '@/features/order/hooks/useOrders';
import { toast } from '@/stores/toastStore';
import { formatCurrency, formatDateTime } from '@/utils/format';

/** Chọn đơn đã duyệt chưa có hóa đơn (khi vào trang không kèm ?maDon=). */
function PickOrder() {
  const { data, isLoading, error } = useStaffOrders({
    trangThai: 'APPROVED',
    chuaCoHoaDon: true,
    page: 0,
    size: 20,
    sort: 'ngayDat,asc',
  });
  return (
    <section className="card card--flush">
      <QueryState isLoading={isLoading} error={error}>
        {data?.items.length === 0 ? (
          <EmptyState icon="receipt" title="Không có đơn đã duyệt nào chờ lập hóa đơn" />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Ngày đặt</th>
                  <th className="text-right">Tổng tiền</th>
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
                    <td className="text-right nowrap">{formatCurrency(o.tongTien)}</td>
                    <td className="text-right">
                      <Link to={`/staff/invoices/new?maDon=${o.maDon}`} className="btn btn--primary btn--sm">
                        Lập hóa đơn
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </QueryState>
    </section>
  );
}

export default function CreateInvoicePage() {
  const [params] = useSearchParams();
  const maDon = params.get('maDon') ?? '';
  const navigate = useNavigate();
  const preview = useInvoicePreview(maDon);
  const createInvoice = useCreateInvoice();
  const [tienKhachDua, setTienKhachDua] = useState('');
  const [error, setError] = useState('');

  const tongTien = preview.data?.tongTien ?? 0;
  const given = Number(tienKhachDua) || 0;
  const change = given - tongTien;
  // Đơn chuyển khoản đã nhận tiền: không nhập tiền khách đưa, tiền thối = 0
  const isTransfer = preview.data?.phuongThucTT === 'BANK_TRANSFER';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isTransfer && given < tongTien) {
      setError('Tiền khách đưa phải lớn hơn hoặc bằng tổng tiền');
      return;
    }
    try {
      const invoice = await createInvoice.mutateAsync({ maDon, tienKhachDua: isTransfer ? undefined : given });
      toast.success(`Đã lập hóa đơn ${invoice.maHoaDon}`);
      navigate(`/staff/invoices/${invoice.maHoaDon}?print=1`, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // Gợi ý mệnh giá tròn để nhập nhanh
  const quickAmounts = [tongTien, Math.ceil(tongTien / 50000) * 50000, Math.ceil(tongTien / 100000) * 100000, Math.ceil(tongTien / 500000) * 500000]
    .filter((v, i, arr) => v > 0 && arr.indexOf(v) === i);

  return (
    <>
      <PageHeader
        title="Lập hóa đơn bán hàng"
        subtitle={maDon ? `Đơn hàng ${maDon}` : 'Chọn đơn hàng đã duyệt để lập hóa đơn'}
        actions={<Link to="/staff/orders">← Quản lý đơn</Link>}
      />
      {!maDon ? (
        <PickOrder />
      ) : preview.isLoading ? (
        <Spinner />
      ) : preview.error ? (
        <ErrorAlert error={preview.error} />
      ) : (
        preview.data && (
          <form className="card stack fade-in" style={{ maxWidth: 520 }} onSubmit={submit}>
            <div className="summary">
              <div className="summary__row">
                <span className="muted">Tạm tính</span>
                <span>{formatCurrency(preview.data.tamTinh)}</span>
              </div>
              <div className="summary__row">
                <span className="muted">
                  Chiết khấu {preview.data.maKM && `(${preview.data.maKM} – ${preview.data.phanTramGiam}%)`}
                </span>
                <span>− {formatCurrency(preview.data.chietKhau)}</span>
              </div>
              <div className="summary__row summary__row--total">
                <span>Tổng thanh toán</span>
                <span className="price">{formatCurrency(tongTien)}</span>
              </div>
            </div>
            <div className="summary__row">
              <span className="muted">Phương thức</span>
              <PaymentBadge method={preview.data.phuongThucTT} status={preview.data.trangThaiTT} />
            </div>
            {isTransfer ? (
              <div className="alert alert--success">
                Khách đã chuyển khoản đủ {formatCurrency(tongTien)}. Hóa đơn ghi tiền khách đưa = tổng tiền, tiền thối 0đ.
              </div>
            ) : (
            <>
            <div className="field">
              <label className="field__label" htmlFor="given">
                Tiền khách đưa cho nhân viên giao hàng (VNĐ)
              </label>
              <input
                id="given"
                type="number"
                min={0}
                step={1000}
                className="input"
                value={tienKhachDua}
                onChange={(e) => setTienKhachDua(e.target.value)}
                autoFocus
                required
              />
              <div className="chips" style={{ marginTop: 8 }}>
                {quickAmounts.map((v) => (
                  <button key={v} type="button" className="chip" onClick={() => setTienKhachDua(String(v))}>
                    {formatCurrency(v)}
                  </button>
                ))}
              </div>
            </div>
            <div className="summary__row summary__row--total">
              <span>Tiền thối lại</span>
              <span style={{ color: change < 0 ? 'var(--color-danger)' : 'var(--color-success)' }}>
                {tienKhachDua ? formatCurrency(change) : '—'}
              </span>
            </div>
            </>
            )}
            {error && <div className="alert alert--error">{error}</div>}
            <button type="submit" className="btn btn--primary btn--lg" disabled={createInvoice.isPending}>
              {createInvoice.isPending ? 'Đang lập hóa đơn…' : 'Lưu & in hóa đơn'}
            </button>
          </form>
        )
      )}
    </>
  );
}
