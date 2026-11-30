import { LOW_STOCK_THRESHOLD } from '@/constants/labels';

export function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) return <span className="badge badge--danger">Hết hàng</span>;
  if (stock <= LOW_STOCK_THRESHOLD) return <span className="badge badge--warning">Còn {stock}</span>;
  return <span className="badge badge--success">Còn {stock}</span>;
}
