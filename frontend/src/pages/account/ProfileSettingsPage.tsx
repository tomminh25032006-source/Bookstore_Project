import { PageHeader } from '@/components/common/PageHeader';
import { ChangePasswordCard, ProfileInfoForm } from '@/features/profile/components/ProfileForms';

/** Hồ sơ cá nhân cho Nhân viên bán hàng và Admin (không có sổ địa chỉ). */
export default function ProfileSettingsPage() {
  return (
    <>
      <PageHeader title="Hồ sơ cá nhân" subtitle="Cập nhật thông tin liên hệ và đổi mật khẩu" />
      <div className="stack" style={{ maxWidth: 760 }}>
        <ProfileInfoForm />
        <ChangePasswordCard />
      </div>
    </>
  );
}
