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

/** Chọn đơn đang giao chưa có hóa đơn (khi vào trang không kèm ?maDon=). */
function PickOrder() {
  const { data, isLoading, error } = useStaffOrders({
    trangThai: 'SHIPPING',
    chuaCoHoaDon: true,
    page: 0,
    size: 20,
    sort: 'ngayDat,asc',
  });
  return (
    <section className="card card--flush">
      <QueryState isLoading={isLoading} error={error}>
        {data?.items.length === 0 ? (
          <EmptyState icon="receipt" title="Không có đơn đang giao nào chờ xác nhận giao thành công" />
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
                        Giao thành công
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
  const [error, setError] = useState('');

  const tongTien = preview.data?.tongTien ?? 0;
  const isTransfer = preview.data?.phuongThucTT === 'BANK_TRANSFER';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const invoice = await createInvoice.mutateAsync(maDon);
      toast.success(`Đã lập hóa đơn ${invoice.maHoaDon}`);
      navigate(`/staff/invoices/${invoice.maHoaDon}?print=1`, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageHeader
        title="Xác nhận giao thành công & lập hóa đơn"
        subtitle={maDon ? `Đơn hàng ${maDon}` : 'Chọn đơn đang giao đã được giao thành công'}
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
                {/* .alert là flex: bọc nội dung trong 1 span để chữ và phần in đậm chảy thành một đoạn */}
                <span>
                  Khách đã chuyển khoản đủ <strong>{formatCurrency(tongTien)}</strong> trước đó. Xác nhận sách đã giao
                  tới khách để lập hóa đơn, đơn chuyển sang Hoàn thành.
                </span>
              </div>
            ) : (
              <div className="alert alert--info">
                <span>
                  Đơn thanh toán khi nhận hàng (COD): xác nhận đã giao sách thành công và thu đủ{' '}
                  <strong>{formatCurrency(tongTien)}</strong> từ khách hàng để lập hóa đơn chốt doanh thu, đơn chuyển
                  sang Hoàn thành.
                </span>
              </div>
            )}
            {error && <div className="alert alert--error">{error}</div>}
            <button type="submit" className="btn btn--primary btn--lg" disabled={createInvoice.isPending}>
              {createInvoice.isPending
                ? 'Đang lập hóa đơn…'
                : isTransfer
                  ? 'Xác nhận đã giao & lập hóa đơn'
                  : 'Xác nhận đã giao, thu COD & lập hóa đơn'}
            </button>
          </form>
        )
      )}
    </>
  );
}
