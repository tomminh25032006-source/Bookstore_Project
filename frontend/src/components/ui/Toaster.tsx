import { useToastStore } from '@/stores/toastStore';
import { Icon, type IconName } from './Icon';

const ICON: Record<'success' | 'error' | 'info', IconName> = { success: 'check', error: 'alert', info: 'info' };

export function Toaster() {
  const { toasts, dismiss } = useToastStore();
  return (
    <div className="toaster" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.type}`} onClick={() => dismiss(t.id)} role="status">
          <Icon name={ICON[t.type]} size={18} />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
