import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, QueryState } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { AUDIT_ACTION_LABEL } from '@/constants/labels';
import { AuditLogTable } from '@/features/audit/components/AuditLogTable';
import { useAuditLogs } from '@/features/audit/hooks/useAudit';
import { useDebounce } from '@/hooks/useDebounce';
import type { AuditAction } from '@/types';

const ACTION_GROUPS: { label: string; actions: AuditAction[] }[] = [
  { label: 'Đăng nhập & tài khoản', actions: ['LOGIN_SUCCESS', 'LOGIN_FAILED', 'REGISTER', 'PROFILE_UPDATE', 'PASSWORD_CHANGE'] },
  {
    label: 'Quản trị tài khoản',
    actions: ['USER_CREATE', 'USER_UPDATE', 'USER_ROLE_CHANGE', 'USER_RESET_PASSWORD', 'USER_LOCK', 'USER_UNLOCK'],
  },
  {
    label: 'Đơn hàng & thanh toán',
    actions: [
      'ORDER_CREATE',
      'ORDER_CANCEL_BY_CUSTOMER',
      'ORDER_APPROVE',
      'ORDER_CANCEL',
      'PAYMENT_CONFIRM',
      'PAYMENT_REFUND',
      'INVOICE_CREATE',
    ],
  },
  {
    label: 'Danh mục',
    actions: ['BOOK_CREATE', 'BOOK_UPDATE', 'BOOK_DELETE', 'PROMOTION_CREATE', 'PROMOTION_UPDATE', 'PROMOTION_DELETE'],
  },
];

/** Nhật ký hệ thống – chỉ xem, không sửa / xóa. */
export default function AuditLogPage() {
  const [params] = useSearchParams();
  const [keyword, setKeyword] = useState('');
  const [hanhDong, setHanhDong] = useState<AuditAction | ''>((params.get('hanhDong') as AuditAction) ?? '');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);
  const debouncedKeyword = useDebounce(keyword);

  const { data, isLoading, error } = useAuditLogs({
    keyword: debouncedKeyword,
    hanhDong: hanhDong || undefined,
    from,
    to,
    page,
    size: 20,
  });

  const resetPage = () => setPage(0);

  return (
    <>
      <PageHeader
        title="Nhật ký hệ thống"
        subtitle="Ghi lại ai đã làm gì, lúc nào. Nhật ký chỉ được xem, không thể sửa hay xóa."
      />
      <div className="toolbar">
        <div className="field toolbar__grow">
          <label className="field__label" htmlFor="log-kw">
            Tìm kiếm
          </label>
          <input
            id="log-kw"
            className="input"
            placeholder="Tên đăng nhập, mã đơn, mã sách, nội dung…"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              resetPage();
            }}
          />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="log-action">
            Hành động
          </label>
          <select
            id="log-action"
            className="select"
            value={hanhDong}
            onChange={(e) => {
              setHanhDong(e.target.value as AuditAction | '');
              resetPage();
            }}
          >
            <option value="">Tất cả</option>
            {ACTION_GROUPS.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.actions.map((a) => (
                  <option key={a} value={a}>
                    {AUDIT_ACTION_LABEL[a]}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="log-from">
            Từ ngày
          </label>
          <input
            id="log-from"
            type="date"
            className="input"
            value={from}
            max={to || undefined}
            onChange={(e) => {
              setFrom(e.target.value);
              resetPage();
            }}
          />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="log-to">
            Đến ngày
          </label>
          <input
            id="log-to"
            type="date"
            className="input"
            value={to}
            min={from || undefined}
            onChange={(e) => {
              setTo(e.target.value);
              resetPage();
            }}
          />
        </div>
      </div>
      <section className="card card--flush">
        <QueryState isLoading={isLoading} error={error}>
          {data?.items.length === 0 ? (
            <EmptyState icon="receipt" title="Không có bản ghi phù hợp" />
          ) : (
            data && <AuditLogTable logs={data.items} />
          )}
          {data && (
            <Pagination page={data.page} totalPages={data.totalPages} totalItems={data.totalItems} onChange={setPage} />
          )}
        </QueryState>
      </section>
    </>
  );
}
