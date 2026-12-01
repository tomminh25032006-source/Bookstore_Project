import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { QueryState } from '@/components/ui/Feedback';
import { Icon } from '@/components/ui/Icon';
import { InvoicePrintView } from '@/features/invoice/components/InvoicePrintView';
import { useMyOrderInvoice } from '@/features/order/hooks/useOrders';

export default function MyOrderInvoicePage() {
  const { maDon = '' } = useParams();
  const { data, isLoading, error } = useMyOrderInvoice(maDon);

  return (
    <>
      <div className="no-print">
        <PageHeader
          title={data ? `Hóa đơn ${data.maHoaDon}` : `Hóa đơn đơn hàng ${maDon}`}
          actions={
            <>
              <Link to={`/my-orders/${maDon}`}>← Chi tiết đơn hàng</Link>
              <button type="button" className="btn btn--primary" onClick={() => window.print()} disabled={!data}>
                <Icon name="printer" size={18} />
                In hóa đơn
              </button>
            </>
          }
        />
      </div>
      <QueryState isLoading={isLoading} error={error}>
        {data && <InvoicePrintView invoice={data} />}
      </QueryState>
    </>
  );
}
