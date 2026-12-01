import { ErrorAlert, Spinner } from '@/components/ui/Feedback';
import { ORDER_STATUS_LABEL } from '@/constants/labels';
import type { OrderStatus } from '@/types';
import { useStaffOrders } from '../hooks/useOrders';
import { OrderCard } from './OrderCard';

interface ColumnConfig {
  status: OrderStatus;
  /** Cột còn việc phải làm: lấy nhiều, đơn cũ nhất lên trước để xử lý trước. */
  active: boolean;
}

const COLUMNS: ColumnConfig[] = [
  { status: 'PENDING', active: true },
  { status: 'APPROVED', active: true },
  { status: 'SHIPPING', active: true },
  { status: 'COMPLETED', active: false },
  { status: 'CANCELLED', active: false },
];

const ACTIVE_SIZE = 50;
const DONE_SIZE = 20;

interface OrderBoardProps {
  keyword: string;
  /** Chuyển sang chế độ Danh sách lọc theo trạng thái. */
  onShowAll: (status: OrderStatus) => void;
}

/** Bảng Kanban 5 cột theo trạng thái đơn (QĐ-14, QĐ-16). Không kéo thả – chuyển cột bằng nút trên thẻ. */
export function OrderBoard({ keyword, onShowAll }: OrderBoardProps) {
  return (
    <div className="board">
      {COLUMNS.map((c) => (
        <BoardColumn key={c.status} config={c} keyword={keyword} onShowAll={onShowAll} />
      ))}
    </div>
  );
}

function BoardColumn({
  config,
  keyword,
  onShowAll,
}: {
  config: ColumnConfig;
  keyword: string;
  onShowAll: (status: OrderStatus) => void;
}) {
  const { status, active } = config;
  const { data, isLoading, error } = useStaffOrders({
    trangThai: status,
    keyword,
    page: 0,
    size: active ? ACTIVE_SIZE : DONE_SIZE,
    sort: active ? 'ngayDat,asc' : 'ngayDat,desc',
  });
  const total = data?.totalItems ?? 0;
  const hidden = total - (data?.items.length ?? 0);

  return (
    <section className={`board__col board__col--${status}`} aria-label={ORDER_STATUS_LABEL[status]}>
      <header className="board__head">
        <span>{ORDER_STATUS_LABEL[status]}</span>
        {status === 'PENDING' && total > 0 ? (
          <span className="count-dot" aria-label={`${total} đơn chờ duyệt`}>
            {total > 99 ? '99+' : total}
          </span>
        ) : (
          <span className="board__count">{total}</span>
        )}
      </header>
      <div className="board__list">
        {isLoading && <Spinner />}
        {error && <ErrorAlert error={error} />}
        {data?.items.length === 0 && <p className="board__empty">Không có đơn</p>}
        {data?.items.map((o) => <OrderCard key={o.maDon} order={o} />)}
      </div>
      {hidden > 0 && (
        <button type="button" className="board__more" onClick={() => onShowAll(status)}>
          {active ? `Còn ${hidden} đơn – xem ở Danh sách` : `Xem tất cả (${total})`}
        </button>
      )}
    </section>
  );
}
