import type { OrderStatus } from '@/types';

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'PENDING', label: 'Đặt hàng' },
  { status: 'APPROVED', label: 'Đã duyệt' },
  { status: 'SHIPPING', label: 'Đang giao' },
  { status: 'COMPLETED', label: 'Đã giao' },
];

/** Thanh tiến trình đơn hàng cho người mua. Đơn đã hủy không hiện (đã có thông báo trạng thái). */
export function OrderProgress({ status }: { status: OrderStatus }) {
  const current = STEPS.findIndex((s) => s.status === status);
  if (current < 0) return null;
  return (
    <ol className="order-progress" aria-label="Tiến trình đơn hàng">
      {STEPS.map((step, i) => {
        const state = i < current || status === 'COMPLETED' ? 'done' : i === current ? 'current' : 'todo';
        return (
          <li
            key={step.status}
            className={`order-progress__step order-progress__step--${state}`}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className="order-progress__dot">{state === 'done' ? '✓' : i + 1}</span>
            <span className="order-progress__label">{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
