import { useState } from 'react';
import { getErrorMessage } from '@/api/axiosClient';
import { PageHeader } from '@/components/common/PageHeader';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState, QueryState } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { BookFormModal } from '@/features/book/components/BookFormModal';
import { StockBadge } from '@/features/book/components/StockBadge';
import { useBookMutations, useBooks, useCategories } from '@/features/book/hooks/useBooks';
import { useDebounce } from '@/hooks/useDebounce';
import { toast } from '@/stores/toastStore';
import type { Book } from '@/types';
import { formatCurrency } from '@/utils/format';

export default function BookManagePage() {
  const [keyword, setKeyword] = useState('');
  const [theLoai, setTheLoai] = useState('');
  const [page, setPage] = useState(0);
  const debouncedKeyword = useDebounce(keyword);
  const { data, isLoading, error } = useBooks({ keyword: debouncedKeyword, theLoai, page, size: 10 });
  const { data: categories = [] } = useCategories();
  const { remove } = useBookMutations();

  const [editing, setEditing] = useState<Book | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Book | null>(null);

  const openForm = (book: Book | null) => {
    setEditing(book);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.maSach);
      toast.success(`Đã xóa sách ${deleting.tenSach}`);
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setDeleting(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Quản lý sách"
        subtitle="Thêm, sửa, xóa thông tin sách và cập nhật số lượng tồn"
        actions={
          <button type="button" className="btn btn--primary" onClick={() => openForm(null)}>
            + Thêm sách
          </button>
        }
      />
      <div className="toolbar">
        <div className="field toolbar__grow">
          <label className="field__label" htmlFor="kw">
            Tìm kiếm
          </label>
          <input
            id="kw"
            className="input"
            placeholder="Tên, mã sách hoặc tác giả"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="cat">
            Thể loại
          </label>
          <select
            id="cat"
            className="select"
            value={theLoai}
            onChange={(e) => {
              setTheLoai(e.target.value);
              setPage(0);
            }}
          >
            <option value="">Tất cả</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>
      <section className="card card--flush">
        <QueryState isLoading={isLoading} error={error}>
          {data?.items.length === 0 ? (
            <EmptyState icon="book" title="Không có sách nào" />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Mã</th>
                    <th>Tên sách</th>
                    <th>Thể loại</th>
                    <th>Tác giả</th>
                    <th className="text-right">Giá bìa</th>
                    <th>Tồn kho</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data?.items.map((b) => (
                    <tr key={b.maSach}>
                      <td>{b.maSach}</td>
                      <td>
                        {b.tenSach}
                        <div className="muted" style={{ fontSize: '0.8rem' }}>
                          {b.nhaXuatBan}
                        </div>
                      </td>
                      <td>{b.theLoai}</td>
                      <td>{b.tacGia}</td>
                      <td className="text-right nowrap">{formatCurrency(b.giaBia)}</td>
                      <td>
                        <StockBadge stock={b.soLuongTon} />
                      </td>
                      <td>
                        <div className="table__actions">
                          <button type="button" className="btn btn--ghost btn--sm" onClick={() => openForm(b)}>
                            Sửa
                          </button>
                          <button type="button" className="btn btn--danger btn--sm" onClick={() => setDeleting(b)}>
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {data && (
            <Pagination page={data.page} totalPages={data.totalPages} totalItems={data.totalItems} onChange={setPage} />
          )}
        </QueryState>
      </section>

      <BookFormModal open={formOpen} book={editing} onClose={() => setFormOpen(false)} />
      <ConfirmDialog
        open={!!deleting}
        title="Xóa sách?"
        message={
          <>
            Xóa <strong>{deleting?.tenSach}</strong> khỏi danh mục. Sách đã có trong đơn hàng sẽ không xóa được.
          </>
        }
        confirmText="Xóa"
        danger
        loading={remove.isPending}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
