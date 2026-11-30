import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, QueryState } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { BookCard } from '@/features/book/components/BookCard';
import { BookFilter } from '@/features/book/components/BookFilter';
import { useBooks } from '@/features/book/hooks/useBooks';
import type { BookFilter as Filter } from '@/types';

const PAGE_SIZE = 12;

/** Bộ lọc đồng bộ lên URL (?keyword=&minPrice=...) để F5 hay chia sẻ link không mất điều kiện lọc. */
function filterFromParams(params: URLSearchParams): Filter {
  const num = (key: string) => (params.get(key) ? Number(params.get(key)) : undefined);
  return {
    keyword: params.get('keyword') ?? undefined,
    theLoai: params.get('theLoai') ?? undefined,
    minPrice: num('minPrice'),
    maxPrice: num('maxPrice'),
    conHang: params.get('conHang') === 'true' || undefined,
    sort: params.get('sort') ?? undefined,
    page: num('page') ?? 0,
  };
}

export default function BookListPage() {
  const [params, setParams] = useSearchParams();
  const filter = useMemo(() => filterFromParams(params), [params]);
  const { data, isLoading, error, isFetching } = useBooks({ ...filter, size: PAGE_SIZE });

  const update = (next: Filter) => {
    const entries = Object.entries(next).filter(
      ([key, v]) => v !== undefined && v !== '' && !(key === 'page' && v === 0),
    );
    setParams(new URLSearchParams(entries.map(([k, v]) => [k, String(v)])));
  };

  return (
    <>
      <PageHeader
        title="Danh mục sách"
        subtitle={filter.keyword ? `Kết quả cho “${filter.keyword}”` : 'Xem thông tin, số lượng và giá bán'}
      />
      <div className="layout-sidebar">
        <BookFilter value={filter} onChange={update} />
        <section className="stack" aria-busy={isFetching}>
          <QueryState isLoading={isLoading} error={error}>
            {data && data.items.length === 0 ? (
              <EmptyState icon="search" title="Không tìm thấy sách phù hợp">
                <p>Hãy thử từ khóa khác hoặc nới rộng khoảng giá.</p>
              </EmptyState>
            ) : (
              <div className="book-grid">
                {data?.items.map((b) => <BookCard key={b.maSach} book={b} />)}
              </div>
            )}
            {data && (
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                totalItems={data.totalItems}
                onChange={(page) => update({ ...filter, page })}
                plain
              />
            )}
          </QueryState>
        </section>
      </div>
    </>
  );
}
