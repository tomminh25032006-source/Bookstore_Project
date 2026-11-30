import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { QueryState } from '@/components/ui/Feedback';
import { Icon } from '@/components/ui/Icon';
import { InvoicePrintView } from '@/features/invoice/components/InvoicePrintView';
import { useInvoice } from '@/features/invoice/hooks/useInvoices';

export default function InvoiceDetailPage() {
  const { maHoaDon = '' } = useParams();
  const [params] = useSearchParams();
  const { data, isLoading, error } = useInvoice(maHoaDon);
  const autoPrint = params.get('print') === '1';

  // Vừa lập xong hóa đơn -> mở hộp thoại in luôn
  useEffect(() => {
    if (data && autoPrint) {
      const timer = setTimeout(() => window.print(), 300);
      return () => clearTimeout(timer);
    }
  }, [data, autoPrint]);

  return (
    <>
      <div className="no-print">
        <PageHeader
          title={`Hóa đơn ${maHoaDon}`}
          actions={
            <>
              <Link to="/staff/invoices">← Tra cứu hóa đơn</Link>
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
