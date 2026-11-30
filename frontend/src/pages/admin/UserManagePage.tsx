import { useState } from 'react';
import { getErrorMessage } from '@/api/axiosClient';
import { PageHeader } from '@/components/common/PageHeader';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState, QueryState } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { ACCOUNT_STATUS_LABEL, ROLE_LABEL } from '@/constants/labels';
import { ResetPasswordModal } from '@/features/user/components/ResetPasswordModal';
import { CreateUserModal, EditUserModal } from '@/features/user/components/UserFormModal';
import { useUserMutations, useUsers } from '@/features/user/hooks/useUsers';
import { useDebounce } from '@/hooks/useDebounce';
import { useAuthStore } from '@/stores/authStore';
import { toast } from '@/stores/toastStore';
import type { AccountStatus, Role, User } from '@/types';

/** Admin: thêm, sửa, phân quyền, đặt lại mật khẩu, khóa / mở khóa tài khoản (không xóa hẳn). */
export default function UserManagePage() {
  const me = useAuthStore((s) => s.user);
  const [keyword, setKeyword] = useState('');
  const [vaiTro, setVaiTro] = useState<Role | ''>('');
  const [trangThai, setTrangThai] = useState<AccountStatus | ''>('');
  const [page, setPage] = useState(0);
  const debouncedKeyword = useDebounce(keyword);
  const { data, isLoading, error } = useUsers({
    keyword: debouncedKeyword,
    vaiTro: vaiTro || undefined,
    trangThai: trangThai || undefined,
    page,
    size: 10,
  });
  const { lock, unlock } = useUserMutations();

  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [resetting, setResetting] = useState<User | null>(null);
  const [toggling, setToggling] = useState<User | null>(null);

  const confirmToggle = async () => {
    if (!toggling) return;
    const locking = toggling.trangThai === 'ACTIVE';
    try {
      await (locking ? lock : unlock).mutateAsync(toggling.maTK);
      toast.success(`${locking ? 'Đã khóa' : 'Đã mở khóa'} tài khoản ${toggling.tenDangNhap}`);
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setToggling(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Quản lý tài khoản"
        subtitle="Thêm, sửa, phân quyền và khóa tài khoản người dùng"
        actions={
          <button type="button" className="btn btn--primary" onClick={() => setCreateOpen(true)}>
            + Thêm tài khoản
          </button>
        }
      />
      <div className="toolbar">
        <div className="field toolbar__grow">
          <label className="field__label" htmlFor="u-kw">
            Tìm kiếm
          </label>
          <input
            id="u-kw"
            className="input"
            placeholder="Mã tài khoản hoặc tên đăng nhập"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="u-role">
            Vai trò
          </label>
          <select
            id="u-role"
            className="select"
            value={vaiTro}
            onChange={(e) => {
              setVaiTro(e.target.value as Role | '');
              setPage(0);
            }}
          >
            <option value="">Tất cả</option>
            {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="u-status">
            Trạng thái
          </label>
          <select
            id="u-status"
            className="select"
            value={trangThai}
            onChange={(e) => {
              setTrangThai(e.target.value as AccountStatus | '');
              setPage(0);
            }}
          >
            <option value="">Tất cả</option>
            {(Object.keys(ACCOUNT_STATUS_LABEL) as AccountStatus[]).map((s) => (
              <option key={s} value={s}>
                {ACCOUNT_STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <section className="card card--flush">
        <QueryState isLoading={isLoading} error={error}>
          {data?.items.length === 0 ? (
            <EmptyState icon="users" title="Không có tài khoản phù hợp" />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Mã TK</th>
                    <th>Tên đăng nhập</th>
                    <th>Họ tên / liên hệ</th>
                    <th>Vai trò</th>
                    <th>Trạng thái</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data?.items.map((u) => {
                    const isMe = u.maTK === me?.maTK;
                    return (
                      <tr key={u.maTK}>
                        <td>{u.maTK}</td>
                        <td>
                          <strong>{u.tenDangNhap}</strong> {isMe && <span className="badge badge--info">Bạn</span>}
                        </td>
                        <td>
                          {u.hoTen ?? <span className="muted">—</span>}
                          <div className="cell-book__meta">{[u.soDienThoai, u.email].filter(Boolean).join(" · ")}</div>
                        </td>
                        <td>{ROLE_LABEL[u.vaiTro]}</td>
                        <td>
                          <span className={`badge badge--${u.trangThai.toLowerCase()}`}>
                            {ACCOUNT_STATUS_LABEL[u.trangThai]}
                          </span>
                        </td>
                        <td>
                          <div className="table__actions">
                            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(u)}>
                              Sửa / phân quyền
                            </button>
                            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setResetting(u)}>
                              Đặt lại MK
                            </button>
                            {!isMe && (
                              <button
                                type="button"
                                className={`btn btn--sm ${u.trangThai === 'ACTIVE' ? 'btn--danger' : 'btn--success'}`}
                                onClick={() => setToggling(u)}
                              >
                                {u.trangThai === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {data && (
            <Pagination page={data.page} totalPages={data.totalPages} totalItems={data.totalItems} onChange={setPage} />
          )}
        </QueryState>
      </section>

      <CreateUserModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <EditUserModal user={editing} onClose={() => setEditing(null)} />
      <ResetPasswordModal user={resetting} onClose={() => setResetting(null)} />
      <ConfirmDialog
        open={!!toggling}
        title={toggling?.trangThai === 'ACTIVE' ? `Khóa tài khoản ${toggling.tenDangNhap}?` : `Mở khóa ${toggling?.tenDangNhap ?? ''}?`}
        message={
          toggling?.trangThai === 'ACTIVE'
            ? 'Tài khoản sẽ không đăng nhập được nữa. Lịch sử đơn hàng và hóa đơn vẫn được giữ nguyên.'
            : 'Tài khoản sẽ đăng nhập và sử dụng hệ thống trở lại bình thường.'
        }
        confirmText={toggling?.trangThai === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}
        danger={toggling?.trangThai === 'ACTIVE'}
        loading={lock.isPending || unlock.isPending}
        onConfirm={confirmToggle}
        onClose={() => setToggling(null)}
      />
    </>
  );
}
