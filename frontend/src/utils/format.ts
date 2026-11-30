const currencyFormatter = new Intl.NumberFormat('vi-VN');

/** 217000 -> "217.000 ₫" */
export function formatCurrency(value: number | null | undefined): string {
  return `${currencyFormatter.format(value ?? 0)} ₫`;
}

/** "2026-10-01T09:15:00" -> "01/10/2026 09:15" */
export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '';
  const d = new Date(value);
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** "2026-10-01" -> "01/10/2026" */
export function formatDate(value: string | null | undefined): string {
  if (!value) return '';
  const [y, m, d] = value.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

/** Date -> "yyyy-MM-dd" theo giờ máy (dùng cho input type=date và tham số API). */
export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function firstDayOfMonth(date = new Date()): string {
  return toIsoDate(new Date(date.getFullYear(), date.getMonth(), 1));
}

export function today(): string {
  return toIsoDate(new Date());
}

/** Bỏ các tham số rỗng trước khi gửi lên API. */
export function cleanParams<T extends object>(params: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  ) as Partial<T>;
}
