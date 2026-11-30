interface PaginationProps {
  page: number; // bắt đầu từ 0
  totalPages: number;
  totalItems: number;
  onChange: (page: number) => void;
  /** Không viền trên – dùng dưới lưới sách thay vì cuối bảng. */
  plain?: boolean;
}

export function Pagination({ page, totalPages, totalItems, onChange, plain = false }: PaginationProps) {
  const className = `pagination ${plain ? 'pagination--plain' : ''}`;
  if (totalPages <= 1) {
    return totalItems > 0 ? <div className={className}>{totalItems} kết quả</div> : null;
  }

  const start = Math.max(0, Math.min(page - 2, totalPages - 5));
  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, i) => start + i);

  return (
    <nav className={className} aria-label="Phân trang">
      <span>
        Trang {page + 1}/{totalPages} · {totalItems} kết quả
      </span>
      <div className="pagination__pages">
        <button type="button" className="pagination__page" disabled={page === 0} onClick={() => onChange(page - 1)}>
          ‹
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            className={`pagination__page ${p === page ? 'pagination__page--active' : ''}`}
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
          >
            {p + 1}
          </button>
        ))}
        <button
          type="button"
          className="pagination__page"
          disabled={page >= totalPages - 1}
          onClick={() => onChange(page + 1)}
        >
          ›
        </button>
      </div>
    </nav>
  );
}
