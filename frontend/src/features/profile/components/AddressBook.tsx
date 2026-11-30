import { useState } from 'react';
import { getErrorMessage } from '@/api/axiosClient';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState, QueryState } from '@/components/ui/Feedback';
import { Icon } from '@/components/ui/Icon';
import { useAuthStore } from '@/stores/authStore';
import { toast } from '@/stores/toastStore';
import type { Address } from '@/types';
import { useAddresses, useAddressMutations } from '../hooks/useProfile';
import { AddressFormModal } from './AddressFormModal';

/** Sổ địa chỉ trong trang Tài khoản: thêm, sửa, xóa, đặt mặc định. */
export function AddressBook() {
  const user = useAuthStore((s) => s.user);
  const { data = [], isLoading, error } = useAddresses();
  const { setDefault, remove } = useAddressMutations();
  const [editing, setEditing] = useState<Address | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Address | null>(null);

  const openForm = (address: Address | null) => {
    setEditing(address);
    setFormOpen(true);
  };

  const makeDefault = async (a: Address) => {
    try {
      await setDefault.mutateAsync(a.maDC);
      toast.success('Đã đặt làm địa chỉ mặc định');
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.maDC);
      toast.success('Đã xóa địa chỉ');
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setDeleting(null);
    }
  };

  return (
    <section className="card">
      <div className="card__title">
        <div>
          <h2>Sổ địa chỉ</h2>
          <p className="muted small" style={{ margin: 0 }}>
            Địa chỉ mặc định được chọn sẵn khi đặt hàng. Tối đa 10 địa chỉ.
          </p>
        </div>
        <button type="button" className="btn btn--primary btn--sm" onClick={() => openForm(null)} disabled={data.length >= 10}>
          + Thêm địa chỉ
        </button>
      </div>
      <QueryState isLoading={isLoading} error={error}>
        {data.length === 0 ? (
          <EmptyState icon="home" title="Bạn chưa lưu địa chỉ nào" />
        ) : (
          <div className="address-list scroll-list scroll-list--tall">
            {data.map((a) => (
              <article key={a.maDC} className={`address-card ${a.macDinh ? 'address-card--default' : ''}`}>
                <div className="address-card__body">
                  <div className="row" style={{ gap: 8 }}>
                    <strong>{a.tenNguoiNhan}</strong>
                    <span className="muted">· {a.soDienThoai}</span>
                    {a.macDinh && <span className="badge badge--success">Mặc định</span>}
                  </div>
                  <p className="muted" style={{ margin: '4px 0 0' }}>
                    {a.diaChiDayDu}
                  </p>
                </div>
                <div className="address-card__actions">
                  {!a.macDinh && (
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => makeDefault(a)}>
                      Đặt mặc định
                    </button>
                  )}
                  <button type="button" className="btn btn--sm" onClick={() => openForm(a)}>
                    Sửa
                  </button>
                  <button type="button" className="icon-btn" onClick={() => setDeleting(a)} aria-label="Xóa địa chỉ" title="Xóa">
                    <Icon name="x" size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </QueryState>

      <AddressFormModal
        open={formOpen}
        address={editing}
        defaults={{ tenNguoiNhan: user?.hoTen ?? '', soDienThoai: user?.soDienThoai ?? '' }}
        onClose={() => setFormOpen(false)}
      />
      <ConfirmDialog
        open={!!deleting}
        title="Xóa địa chỉ?"
        message={deleting?.diaChiDayDu}
        confirmText="Xóa"
        danger
        loading={remove.isPending}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </section>
  );
}
