import { ORDER_STATUS_LABEL } from '@/constants/labels';
import type { OrderStatus } from '@/types';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`badge badge--${status.toLowerCase()}`}>{ORDER_STATUS_LABEL[status]}</span>;
}
