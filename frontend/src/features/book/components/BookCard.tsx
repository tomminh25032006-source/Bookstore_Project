import { Link } from 'react-router-dom';
import { LOW_STOCK_THRESHOLD } from '@/constants/labels';
import type { Book } from '@/types';
import { formatCurrency } from '@/utils/format';
import { BookCover } from './BookCover';

function StockNote({ stock }: { stock: number }) {
  if (stock <= 0) return <span className="stock-note stock-note--out">Hết hàng</span>;
  if (stock <= LOW_STOCK_THRESHOLD) return <span className="stock-note stock-note--low">Chỉ còn {stock}</span>;
  return <span className="stock-note">Còn {stock}</span>;
}

export function BookCard({ book }: { book: Book }) {
  return (
    <Link to={`/books/${book.maSach}`} className="book-card">
      <BookCover book={book} />
      <div>
        <div className="book-card__title">{book.tenSach}</div>
        <div className="book-card__author">{book.tacGia}</div>
      </div>
      <div className="book-card__footer">
        <span className="price">{formatCurrency(book.giaBia)}</span>
        <StockNote stock={book.soLuongTon} />
      </div>
    </Link>
  );
}
