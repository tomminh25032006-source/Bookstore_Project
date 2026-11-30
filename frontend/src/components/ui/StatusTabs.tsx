import { ORDER_STATUS_LABEL } from '@/constants/labels';
import type { OrderStatus } from '@/types';

const STATUSES = Object.keys(ORDER_STATUS_LABEL) as OrderStatus[];

interface StatusTabsProps {
  value?: OrderStatus;
  onChange: (status?: OrderStatus) => void;
  allLabel?: string;
}

export function StatusTabs({ value, onChange, allLabel = 'Tất cả' }: StatusTabsProps) {
  return (
    <div className="tabs" role="tablist" aria-label="Lọc theo trạng thái">
      <button
        type="button"
        role="tab"
        aria-selected={!value}
        className={`tab ${!value ? 'tab--active' : ''}`}
        onClick={() => onChange(undefined)}
      >
        {allLabel}
      </button>
      {STATUSES.map((s) => (
        <button
          key={s}
          type="button"
          role="tab"
          aria-selected={value === s}
          className={`tab ${value === s ? 'tab--active' : ''}`}
          onClick={() => onChange(s)}
        >
          {ORDER_STATUS_LABEL[s]}
        </button>
      ))}
    </div>
  );
}
