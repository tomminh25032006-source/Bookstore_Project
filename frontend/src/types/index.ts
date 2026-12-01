// Kiểu dữ liệu dùng chung – khớp với DTO của backend (docs/03_thiet_ke_api.md)

export type Role = 'ADMIN' | 'STAFF' | 'CUSTOMER';
export type AccountStatus = 'ACTIVE' | 'LOCKED';
export type OrderStatus = 'PENDING' | 'APPROVED' | 'SHIPPING' | 'COMPLETED' | 'CANCELLED';
export type ReportGroupBy = 'DAY' | 'MONTH';
export type PaymentMethod = 'COD' | 'BANK_TRANSFER';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'PENDING_REFUND' | 'REFUNDED';
export type AuditAction =
  | 'LOGIN_SUCCESS'
  | 'LOGIN_FAILED'
  | 'REGISTER'
  | 'PROFILE_UPDATE'
  | 'PASSWORD_CHANGE'
  | 'USER_CREATE'
  | 'USER_UPDATE'
  | 'USER_ROLE_CHANGE'
  | 'USER_RESET_PASSWORD'
  | 'USER_LOCK'
  | 'USER_UNLOCK'
  | 'ORDER_CREATE'
  | 'ORDER_CANCEL_BY_CUSTOMER'
  | 'ORDER_APPROVE'
  | 'ORDER_CANCEL'
  | 'ORDER_SHIP'
  | 'ORDER_DELIVERY_FAILED'
  | 'PAYMENT_CONFIRM'
  | 'PAYMENT_REFUND'
  | 'INVOICE_CREATE'
  | 'BOOK_CREATE'
  | 'BOOK_UPDATE'
  | 'BOOK_DELETE'
  | 'PROMOTION_CREATE'
  | 'PROMOTION_UPDATE'
  | 'PROMOTION_DELETE';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  code?: string;
  message?: string;
  details?: unknown;
}

export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface PageParams {
  page?: number;
  size?: number;
  sort?: string;
}

// ---------- Tài khoản ----------
export interface User {
  maTK: string;
  tenDangNhap: string;
  vaiTro: Role;
  trangThai: AccountStatus;
  hoTen?: string | null;
  soDienThoai?: string | null;
  email?: string | null;
  gioiTinh?: Gender | null;
  ngaySinh?: string | null; // yyyy-MM-dd
  cccd?: string | null;
}

export type Gender = 'Nam' | 'Nữ' | 'Khác';

export interface ProfileRequest {
  hoTen?: string;
  soDienThoai?: string;
  email?: string;
  gioiTinh?: Gender | null;
  ngaySinh?: string | null;
  cccd?: string;
}

// ---------- Sổ địa chỉ ----------
export interface AddressRequest {
  tenNguoiNhan: string;
  soDienThoai: string;
  diaChiCuThe: string;
  phuongXa: string;
  tinhThanh: string;
  macDinh?: boolean;
}

export interface Address extends AddressRequest {
  maDC: string;
  macDinh: boolean;
  diaChiDayDu: string;
}

// ---------- Nhật ký hệ thống ----------
export interface AuditLog {
  maLog: number;
  maTK?: string | null;
  tenDangNhap?: string | null;
  hanhDong: AuditAction;
  doiTuong?: string | null;
  maDoiTuong?: string | null;
  noiDung?: string | null;
  diaChiIP?: string | null;
  thoiGian: string;
}

export interface AuditLogFilter extends PageParams {
  keyword?: string;
  hanhDong?: AuditAction;
  from?: string;
  to?: string;
}

export interface AdminOverview {
  tongTaiKhoan: number;
  theoVaiTro: Record<Role, number>;
  taiKhoanBiKhoa: number;
  hoatDongHomNay: number;
  dangNhapThatBaiHomNay: number;
  hoatDongGanDay: AuditLog[];
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

// ---------- Sách ----------
export interface Book {
  maSach: string;
  tenSach: string;
  theLoai: string;
  tacGia: string;
  nhaXuatBan?: string | null;
  giaBia: number;
  soLuongTon: number;
  /** "/covers/S001.jpg" hoặc URL ảnh bìa */
  anhBia?: string | null;
}

export type BookRequest = Omit<Book, 'nhaXuatBan' | 'anhBia'> & { nhaXuatBan?: string; anhBia?: string };

export interface BookFilter extends PageParams {
  keyword?: string;
  theLoai?: string;
  minPrice?: number;
  maxPrice?: number;
  conHang?: boolean;
}

// ---------- Khuyến mãi ----------
export interface Promotion {
  maKM: string;
  phanTramGiam: number;
  ngayHetHan: string;
  conHan: boolean;
}

export interface PromotionRequest {
  maKM: string;
  phanTramGiam: number;
  ngayHetHan: string;
}

// ---------- Đơn hàng ----------
export interface OrderItem {
  maSach: string;
  tenSach: string;
  soLuong: number;
  donGiaBan: number;
  thanhTien: number;
  soLuongTon?: number;
  anhBia?: string | null;
}

export interface OrderSummary {
  maDon: string;
  maTK: string;
  tenDangNhap: string;
  ngayDat: string;
  trangThai: OrderStatus;
  soDauSach: number;
  tongSoLuong: number;
  tongTien: number;
  maHoaDon?: string | null;
  phuongThucTT: PaymentMethod;
  trangThaiTT: PaymentStatus;
  /** Lý do hủy (chỉ có khi đơn đã hủy). */
  lyDoHuy?: string | null;
}

export interface DeliveryInfo {
  tenNguoiNhan: string;
  soDienThoai: string;
  diaChi: string;
}

export interface OrderDetail {
  maDon: string;
  maTK: string;
  tenDangNhap: string;
  ngayDat: string;
  trangThai: OrderStatus;
  khuyenMai?: { maKM: string; phanTramGiam: number } | null;
  items: OrderItem[];
  tamTinh: number;
  chietKhau: number;
  tongTien: number;
  maHoaDon?: string | null;
  giaoHang?: DeliveryInfo | null;
  ghiChu?: string | null;
  phuongThucTT: PaymentMethod;
  trangThaiTT: PaymentStatus;
  /** Lý do hủy (chỉ có khi đơn đã hủy). */
  lyDoHuy?: string | null;
}

/** Gửi maDC (địa chỉ trong sổ) HOẶC giaoHang (địa chỉ nhập mới). */
export interface CreateOrderRequest {
  items: { maSach: string; soLuong: number }[];
  maKM?: string;
  maDC?: string;
  giaoHang?: AddressRequest;
  luuDiaChi?: boolean;
  ghiChu?: string;
  phuongThucTT: PaymentMethod;
}

export interface OrderFilter extends PageParams {
  trangThai?: OrderStatus;
  keyword?: string;
  from?: string;
  to?: string;
  chuaCoHoaDon?: boolean;
  phuongThucTT?: PaymentMethod;
  trangThaiTT?: PaymentStatus;
}

export interface StockShortage {
  maSach: string;
  tenSach: string;
  ton: number;
  dat: number;
}

// ---------- Hóa đơn ----------
export interface InvoicePreview {
  maDon: string;
  tamTinh: number;
  chietKhau: number;
  tongTien: number;
  maKM?: string | null;
  phanTramGiam?: number | null;
  phuongThucTT: PaymentMethod;
  trangThaiTT: PaymentStatus;
}

export interface Invoice {
  maHoaDon: string;
  maDon: string;
  tenDangNhap: string;
  nguoiLap?: string | null;
  tongTien: number;
  ngayLap: string;
  phuongThucTT: PaymentMethod;
}

export interface InvoiceDetail {
  maHoaDon: string;
  ngayLap: string;
  nguoiLap?: string | null;
  tongTien: number;
  order: OrderDetail;
}

export interface InvoiceFilter extends PageParams {
  from?: string;
  to?: string;
  keyword?: string;
}

// ---------- Báo cáo ----------
export interface ReportRange {
  from?: string;
  to?: string;
}

export interface ReportSummary {
  from: string;
  to: string;
  doanhThu: number;
  soHoaDon: number;
  donChoDuyet: number;
  donDaDuyet: number;
  donDangGiao: number;
  donHoanThanh: number;
  donDaHuy: number;
}

export interface RevenuePoint {
  ky: string;
  doanhThu: number;
  soHoaDon: number;
}

export interface TopBook {
  maSach: string;
  tenSach: string;
  daBan: number;
  doanhThu: number;
}

export interface UserFilter extends PageParams {
  keyword?: string;
  vaiTro?: Role;
  trangThai?: AccountStatus;
}
