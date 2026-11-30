import { useState } from 'react';
import type { Book } from '@/types';

type CoverBook = Pick<Book, 'tenSach'> & Partial<Pick<Book, 'tacGia' | 'anhBia'>>;

/** Ảnh bìa thật (AnhBia); nếu sách chưa có ảnh hoặc ảnh lỗi thì hiện bìa chữ đơn giản. */
export function BookCover({ book, size = 'md' }: { book: CoverBook; size?: 'sm' | 'md' }) {
  const [failed, setFailed] = useState(false);
  const sizeClass = size === 'sm' ? 'cover--sm' : '';

  if (book.anhBia && !failed) {
    return (
      <div className={`cover ${sizeClass}`}>
        <img src={book.anhBia} alt={`Bìa sách ${book.tenSach}`} loading="lazy" onError={() => setFailed(true)} />
      </div>
    );
  }

  return (
    <div className={`cover cover--placeholder ${sizeClass}`} aria-label={`Bìa sách ${book.tenSach}`}>
      <span className="cover__title">{book.tenSach}</span>
      {book.tacGia && <span className="cover__author">{book.tacGia}</span>}
    </div>
  );
}
