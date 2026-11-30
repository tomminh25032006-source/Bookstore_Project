import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, QueryState } from '@/components/ui/Feedback';
import { Icon } from '@/components/ui/Icon';
import { ROLE_LABEL } from '@/constants/labels';
import { AuditLogTable } from '@/features/audit/components/AuditLogTable';
import { useAdminOverview } from '@/features/audit/hooks/useAudit';
import type { Role } from '@/types';

export default function AdminDashboardPage() {
  const { data, isLoading, error } = useAdminOverview();

  return (
    <>
      <PageHeader title="Tổng quan hệ thống" subtitle="Tài khoản người dùng và hoạt động trong ngày" />
      <QueryState isLoading={isLoading} error={error}>
        {data && (
          <div className="stack">
            <div className="grid grid--kpi">
              <div className="card stat-card">
                <span className="stat-card__label">Tổng tài khoản</span>
                <span className="stat-card__value">{data.tongTaiKhoan}</span>
              </div>
              {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
                <div key={r} className="card stat-card">
                  <span className="stat-card__label">{ROLE_LABEL[r]}</span>
                  <span className="stat-card__value">{data.theoVaiTro[r] ?? 0}</span>
                </div>
              ))}
              <div className="card stat-card">
                <span className="stat-card__label">Tài khoản bị khóa</span>
                <span className="stat-card__value">{data.taiKhoanBiKhoa}</span>
              </div>
              <div className="card stat-card">
                <span className="stat-card__label">Hoạt động hôm nay</span>
                <span className="stat-card__value">{data.hoatDongHomNay}</span>
              </div>
              <div className={`card stat-card ${data.dangNhapThatBaiHomNay > 0 ? 'stat-card--accent' : ''}`}>
                <span className="stat-card__label">Đăng nhập thất bại hôm nay</span>
                <span className="stat-card__value">{data.dangNhapThatBaiHomNay}</span>
              </div>
            </div>

            {data.dangNhapThatBaiHomNay >= 5 && (
              <div className="alert alert--warning">
                <Icon name="alert" size={18} />
                <span>
                  Có {data.dangNhapThatBaiHomNay} lần đăng nhập thất bại hôm nay.{' '}
                  <Link to="/admin/logs?hanhDong=LOGIN_FAILED" className="link">
                    Xem chi tiết
                  </Link>
                </span>
              </div>
            )}

            <section className="card card--flush">
              <div className="card__title">
                <h2>Hoạt động gần đây</h2>
                <Link to="/admin/logs" className="link">
                  Xem toàn bộ nhật ký <Icon name="arrowRight" size={16} />
                </Link>
              </div>
              {data.hoatDongGanDay.length === 0 ? (
                <EmptyState icon="receipt" title="Chưa có hoạt động nào được ghi nhận" />
              ) : (
                <AuditLogTable logs={data.hoatDongGanDay} compact />
              )}
            </section>
          </div>
        )}
      </QueryState>
    </>
  );
}
