/**
 * Tính tạm trên giao diện cho người dùng xem trước.
 * Số tiền chính thức luôn do server tính lại (BR-15).
 */
export function calcDiscount(subtotal: number, percent?: number | null): number {
  if (!percent) return 0;
  return Math.round((subtotal * percent) / 100);
}

export function calcTotal(subtotal: number, percent?: number | null): number {
  return subtotal - calcDiscount(subtotal, percent);
}
