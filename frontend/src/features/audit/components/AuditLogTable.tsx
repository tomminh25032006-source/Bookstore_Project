import { AUDIT_ACTION_LABEL, auditTone } from '@/constants/labels';
import type { AuditLog } from '@/types';
import { formatDateTime } from '@/utils/format';

/** Bảng nhật ký – dùng ở trang Tổng quan (gọn) và trang Nhật ký (đủ cột). */
export function AuditLogTable({ logs, compact = false }: { logs: AuditLog[]; compact?: boolean }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Thời gian</th>
            <th>Người thực hiện</th>
            <th>Hành động</th>
            <th>Đối tượng</th>
            <th>Nội dung</th>
            {!compact && <th>Địa chỉ IP</th>}
          </tr>
        </thead>
        <tbody>
          {logs.map((l) => {
            const tone = auditTone(l.hanhDong);
            return (
              <tr key={l.maLog}>
                <td className="nowrap muted">{formatDateTime(l.thoiGian)}</td>
                <td className="nowrap">
                  {l.tenDangNhap ?? <span className="muted">—</span>}
                  {l.maTK && <div className="cell-book__meta">{l.maTK}</div>}
                </td>
                <td>
                  <span className={`badge ${tone ? `badge--${tone}` : ''}`}>{AUDIT_ACTION_LABEL[l.hanhDong]}</span>
                </td>
                <td className="nowrap">
                  {l.doiTuong}
                  {l.maDoiTuong && <div className="cell-book__meta">{l.maDoiTuong}</div>}
                </td>
                <td>{l.noiDung}</td>
                {!compact && <td className="muted small nowrap">{l.diaChiIP}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
