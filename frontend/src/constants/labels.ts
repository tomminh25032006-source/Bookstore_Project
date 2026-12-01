import type { AccountStatus, AuditAction, OrderStatus, PaymentMethod, PaymentStatus, Role } from '@/types';

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: 'Admin',
  STAFF: 'Nhân viên bán hàng',
  CUSTOMER: 'Người mua hàng',
};

export const ACCOUNT_STATUS_LABEL: Record<AccountStatus, string> = {
  ACTIVE: 'Hoạt động',
  LOCKED: 'Đã khóa',
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: 'Chờ duyệt',
  APPROVED: 'Đã duyệt',
  SHIPPING: 'Đang giao',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  COD: 'Thanh toán khi nhận hàng',
  BANK_TRANSFER: 'Chuyển khoản',
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  UNPAID: 'Chưa thanh toán',
  PAID: 'Đã thanh toán',
  PENDING_REFUND: 'Chờ hoàn tiền',
  REFUNDED: 'Đã hoàn tiền',
};

/** Thông báo trạng thái đơn gửi tới người mua (đầu ra của hệ thống). */
export const ORDER_STATUS_MESSAGE: Record<OrderStatus, string> = {
  PENDING: 'Đơn hàng đang chờ nhà sách kiểm tra và duyệt.',
  APPROVED: 'Đơn hàng đã được duyệt và đang được đóng gói.',
  SHIPPING: 'Đơn hàng đang được giao đến bạn.',
  COMPLETED: 'Đơn hàng đã được giao thành công. Cảm ơn bạn đã mua sách!',
  CANCELLED: 'Đơn hàng đã bị hủy.',
};

/** Lý do giao thất bại có sẵn để nhân viên chọn nhanh. */
export const DELIVERY_FAILED_REASONS = ['Khách từ chối nhận hàng', 'Không liên lạc được với khách'] as const;

/** Lý do có sẵn khi nhân viên hủy đơn (Chờ duyệt / Đã duyệt). */
export const STAFF_CANCEL_REASONS = [
  'Hết hàng / không đủ hàng',
  'Không liên lạc được với khách',
  'Khách yêu cầu hủy',
] as const;

/** Lý do có sẵn khi người mua tự hủy đơn chờ duyệt. */
export const CUSTOMER_CANCEL_REASONS = [
  'Muốn thay đổi địa chỉ / sản phẩm',
  'Đặt nhầm, đặt trùng',
  'Không còn nhu cầu',
] as const;

export const AUDIT_ACTION_LABEL: Record<AuditAction, string> = {
  LOGIN_SUCCESS: 'Đăng nhập',
  LOGIN_FAILED: 'Đăng nhập thất bại',
  REGISTER: 'Đăng ký',
  PROFILE_UPDATE: 'Sửa hồ sơ',
  PASSWORD_CHANGE: 'Đổi mật khẩu',
  USER_CREATE: 'Tạo tài khoản',
  USER_UPDATE: 'Sửa tài khoản',
  USER_ROLE_CHANGE: 'Phân quyền',
  USER_RESET_PASSWORD: 'Đặt lại mật khẩu',
  USER_LOCK: 'Khóa tài khoản',
  USER_UNLOCK: 'Mở khóa tài khoản',
  ORDER_CREATE: 'Đặt hàng',
  ORDER_CANCEL_BY_CUSTOMER: 'Người mua hủy đơn',
  ORDER_APPROVE: 'Duyệt đơn',
  ORDER_CANCEL: 'Hủy đơn',
  ORDER_SHIP: 'Bàn giao vận chuyển',
  ORDER_DELIVERY_FAILED: 'Giao thất bại',
  PAYMENT_CONFIRM: 'Xác nhận chuyển khoản',
  PAYMENT_REFUND: 'Xác nhận hoàn tiền',
  INVOICE_CREATE: 'Lập hóa đơn',
  BOOK_CREATE: 'Thêm sách',
  BOOK_UPDATE: 'Sửa sách',
  BOOK_DELETE: 'Xóa sách',
  PROMOTION_CREATE: 'Thêm khuyến mãi',
  PROMOTION_UPDATE: 'Sửa khuyến mãi',
  PROMOTION_DELETE: 'Xóa khuyến mãi',
};

/** Màu badge theo mức độ của hành động trong nhật ký. */
export function auditTone(action: AuditAction): 'danger' | 'warning' | 'success' | 'info' | '' {
  if (
    action === 'LOGIN_FAILED' ||
    action.endsWith('_DELETE') ||
    action === 'USER_LOCK' ||
    action.includes('CANCEL') ||
    action === 'ORDER_DELIVERY_FAILED'
  ) {
    return 'danger';
  }
  if (action === 'USER_ROLE_CHANGE' || action === 'USER_RESET_PASSWORD' || action === 'PASSWORD_CHANGE' || action === 'PAYMENT_REFUND') return 'warning';
  if (action === 'ORDER_APPROVE' || action === 'PAYMENT_CONFIRM' || action === 'INVOICE_CREATE') return 'success';
  if (action === 'LOGIN_SUCCESS') return '';
  return 'info';
}

/** Trang chủ của từng vai trò sau khi đăng nhập. */
export const HOME_BY_ROLE: Record<Role, string> = {
  ADMIN: '/admin/dashboard',
  STAFF: '/staff/dashboard',
  CUSTOMER: '/',
};

/** Trang hồ sơ cá nhân theo vai trò. */
export const PROFILE_BY_ROLE: Record<Role, string> = {
  ADMIN: '/admin/profile',
  STAFF: '/staff/profile',
  CUSTOMER: '/account',
};

/**
 * Tài khoản nhận chuyển khoản – tài khoản THẬT của thành viên nhóm, tiền quét QR sẽ vào tài khoản này.
 * bankId là mã ngân hàng theo VietQR (VietinBank = ICB).
 */
export const BANK_INFO = {
  bankId: 'ICB',
  bankName: 'VietinBank',
  accountNo: '104601250306',
  accountName: 'LE DANG HOANG MINH',
};

export const STORE_NAME = 'Nhà sách Selling Book';
export const LOW_STOCK_THRESHOLD = 5;
