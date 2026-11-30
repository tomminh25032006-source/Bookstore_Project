import type { ReactNode } from 'react';
import { getErrorMessage } from '@/api/axiosClient';
import { Icon, type IconName } from './Icon';

export function Spinner() {
  return <div className="spinner" role="status" aria-label="Đang tải" />;
}

export function EmptyState({
  icon = 'inbox',
  title,
  children,
}: {
  icon?: IconName;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty">
      <div className="empty__icon">
        <Icon name={icon} size={24} />
      </div>
      <h3>{title}</h3>
      {children}
    </div>
  );
}

export function ErrorAlert({ error }: { error: unknown }) {
  if (!error) return null;
  return (
    <div className="alert alert--error">
      <Icon name="alert" size={18} />
      <span>{getErrorMessage(error)}</span>
    </div>
  );
}

/** Hiển thị spinner / lỗi / nội dung cho một query. */
export function QueryState({
  isLoading,
  error,
  children,
}: {
  isLoading: boolean;
  error: unknown;
  children: ReactNode;
}) {
  if (isLoading) return <Spinner />;
  if (error) return <ErrorAlert error={error} />;
  return <>{children}</>;
}
