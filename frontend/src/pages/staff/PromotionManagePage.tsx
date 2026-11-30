import { useState } from 'react';
import { getErrorMessage } from '@/api/axiosClient';
import { PageHeader } from '@/components/common/PageHeader';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState, QueryState } from '@/components/ui/Feedback';
import { PromotionFormModal } from '@/features/promotion/components/PromotionFormModal';
import { usePromotionMutations, usePromotions } from '@/features/promotion/hooks/usePromotions';
import { toast } from '@/stores/toastStore';
import type { Promotion } from '@/types';
import { formatDate } from '@/utils/format';

export default function PromotionManagePage() {
  const { data, isLoading, error } = usePromotions();
  const { remove } = usePromotionMutations();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);
  const [deleting, setDeleting] = useState<Promotion | null>(null);

  const openForm = (p: Promotion | null) => {
    setEditing(p);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.maKM);
      toast.success(`Đã xóa mã ${deleting.maKM}`);
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setDeleting(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Mã khuyến mãi"
        subtitle="Mã hợp lệ khi còn hạn; mỗi đơn áp dụng tối đa một mã"
        actions={
          <button type="button" className="btn btn--primary" onClick={() => openForm(null)}>
            + Thêm mã
          </button>
        }
      />
      <section className="card card--flush">
        <QueryState isLoading={isLoading} error={error}>
          {data?.length === 0 ? (
            <EmptyState icon="tag" title="Chưa có mã khuyến mãi" />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Mã</th>
                    <th className="text-right">Giảm</th>
                    <th>Ngày hết hạn</th>
                    <th>Trạng thái</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data?.map((p) => (
                    <tr key={p.maKM}>
                      <td>
                        <strong>{p.maKM}</strong>
                      </td>
                      <td className="text-right">{p.phanTramGiam}%</td>
                      <td>{formatDate(p.ngayHetHan)}</td>
                      <td>
                        <span className={`badge ${p.conHan ? 'badge--success' : 'badge--danger'}`}>
                          {p.conHan ? 'Còn hạn' : 'Hết hạn'}
                        </span>
                      </td>
                      <td>
                        <div className="table__actions">
                          <button type="button" className="btn btn--ghost btn--sm" onClick={() => openForm(p)}>
                            Sửa
                          </button>
                          <button type="button" className="btn btn--danger btn--sm" onClick={() => setDeleting(p)}>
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
        </QueryState>
      </section>
      <PromotionFormModal open={formOpen} promotion={editing} onClose={() => setFormOpen(false)} />
      <ConfirmDialog
        open={!!deleting}
        title={`Xóa mã ${deleting?.maKM ?? ''}?`}
        message="Mã đã được dùng trong đơn hàng sẽ không xóa được (có thể sửa ngày hết hạn để ngừng áp dụng)."
        confirmText="Xóa"
        danger
        loading={remove.isPending}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
