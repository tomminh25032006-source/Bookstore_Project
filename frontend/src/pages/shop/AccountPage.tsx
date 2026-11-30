import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { Icon, type IconName } from '@/components/ui/Icon';
import { AddressBook } from '@/features/profile/components/AddressBook';
import { ChangePasswordCard, ProfileInfoForm } from '@/features/profile/components/ProfileForms';
import { useAuthStore } from '@/stores/authStore';

const TABS: { key: string; label: string; icon: IconName }[] = [
  { key: 'info', label: 'Thông tin cá nhân', icon: 'user' },
  { key: 'addresses', label: 'Sổ địa chỉ', icon: 'home' },
  { key: 'password', label: 'Đổi mật khẩu', icon: 'shield' },
];

/** Trang Tài khoản của người mua: /account?tab=info|addresses|password */
export default function AccountPage() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.key === params.get('tab')) ? params.get('tab')! : 'info';
  const user = useAuthStore((s) => s.user);

  return (
    <>
      <PageHeader title="Tài khoản của tôi" subtitle={user?.hoTen ? `Xin chào, ${user.hoTen}` : undefined} />
      <div className="layout-sidebar">
        <nav className="card account-nav sticky-panel" aria-label="Mục tài khoản">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={`account-nav__item ${tab === t.key ? 'account-nav__item--active' : ''}`}
              onClick={() => setParams({ tab: t.key })}
            >
              <Icon name={t.icon} size={18} />
              {t.label}
            </button>
          ))}
          <Link to="/my-orders" className="account-nav__item">
            <Icon name="package" size={18} />
            Đơn hàng của tôi
          </Link>
        </nav>
        <div className="stack">
          {tab === 'info' && <ProfileInfoForm />}
          {tab === 'addresses' && <AddressBook />}
          {tab === 'password' && <ChangePasswordCard />}
        </div>
      </div>
    </>
  );
}
