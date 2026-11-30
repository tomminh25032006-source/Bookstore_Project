import { z } from 'zod';

// Schema validate phía client – khớp ràng buộc CHECK của CSDL và @Valid của backend

const username = z
  .string()
  .trim()
  .min(3, 'Tên đăng nhập dài 3–50 ký tự')
  .max(50, 'Tên đăng nhập dài 3–50 ký tự')
  .regex(/^[a-zA-Z0-9_.]+$/, 'Chỉ gồm chữ không dấu, số, dấu chấm hoặc gạch dưới');

const password = z.string().min(6, 'Mật khẩu dài tối thiểu 6 ký tự').max(100);

export const loginSchema = z.object({
  tenDangNhap: z.string().trim().min(1, 'Vui lòng nhập tên đăng nhập'),
  matKhau: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

const phone = z
  .string()
  .trim()
  .regex(/^(0|\+84)\d{9}$/, 'Số điện thoại không hợp lệ (VD: 0912345678)');

export const profileSchema = z.object({
  hoTen: z.string().trim().max(100, 'Tối đa 100 ký tự').optional(),
  soDienThoai: z.union([z.literal(''), phone]).optional(),
  email: z.union([z.literal(''), z.string().trim().email('Email không hợp lệ').max(100)]).optional(),
  gioiTinh: z.enum(['', 'Nam', 'Nữ', 'Khác']).optional(),
  ngaySinh: z
    .string()
    .optional()
    .refine((v) => !v || (v >= '1900-01-01' && new Date(v) < new Date()), 'Ngày sinh không hợp lệ'),
  cccd: z.union([z.literal(''), z.string().trim().regex(/^\d{12}$/, 'Số CCCD gồm đúng 12 chữ số')]).optional(),
});

export const addressSchema = z.object({
  tenNguoiNhan: z.string().trim().min(1, 'Vui lòng nhập tên người nhận').max(100),
  soDienThoai: phone,
  diaChiCuThe: z.string().trim().min(1, 'Vui lòng nhập số nhà, tên đường').max(255),
  phuongXa: z.string().trim().min(1, 'Vui lòng nhập phường / xã').max(100),
  tinhThanh: z.string().trim().min(1, 'Vui lòng chọn tỉnh / thành phố').max(100),
  macDinh: z.boolean().optional(),
});

export const changePasswordFormSchema = z
  .object({
    matKhauCu: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
    matKhauMoi: z.string().min(6, 'Mật khẩu dài tối thiểu 6 ký tự').max(100),
    xacNhan: z.string(),
  })
  .refine((v) => v.matKhauMoi === v.xacNhan, { message: 'Mật khẩu xác nhận không khớp', path: ['xacNhan'] })
  .refine((v) => v.matKhauMoi !== v.matKhauCu, { message: 'Mật khẩu mới phải khác mật khẩu hiện tại', path: ['matKhauMoi'] });

export const registerSchema = z
  .object({
    hoTen: z.string().trim().max(100, 'Tối đa 100 ký tự').optional(),
    tenDangNhap: username,
    matKhau: password,
    xacNhanMatKhau: z.string(),
  })
  .refine((v) => v.matKhau === v.xacNhanMatKhau, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['xacNhanMatKhau'],
  });

export const bookSchema = z.object({
  maSach: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập mã sách')
    .max(10, 'Tối đa 10 ký tự')
    .regex(/^[A-Za-z0-9-]+$/, 'Chỉ gồm chữ không dấu, số, dấu gạch ngang'),
  tenSach: z.string().trim().min(1, 'Vui lòng nhập tên sách').max(200),
  theLoai: z.string().trim().min(1, 'Vui lòng nhập thể loại').max(100),
  tacGia: z.string().trim().min(1, 'Vui lòng nhập tác giả').max(100),
  nhaXuatBan: z.string().trim().max(100).optional(),
  giaBia: z.coerce.number({ invalid_type_error: 'Giá bìa phải là số' }).int('Giá bìa là số nguyên').min(0, 'Giá bìa không được âm'),
  soLuongTon: z.coerce.number({ invalid_type_error: 'Số lượng phải là số' }).int('Số lượng là số nguyên').min(0, 'Số lượng không được âm'),
  anhBia: z
    .string()
    .trim()
    .max(500, 'Tối đa 500 ký tự')
    .regex(/^$|^(\/|https?:\/\/).+/, 'Nhập đường dẫn bắt đầu bằng / hoặc http(s)://')
    .optional(),
});

export const promotionSchema = z.object({
  maKM: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập mã')
    .max(10, 'Tối đa 10 ký tự')
    .regex(/^[A-Za-z0-9]+$/, 'Chỉ gồm chữ không dấu và số'),
  phanTramGiam: z.coerce.number().gt(0, 'Phải lớn hơn 0').max(100, 'Tối đa 100'),
  ngayHetHan: z.string().min(1, 'Vui lòng chọn ngày hết hạn'),
});

export const createUserSchema = z.object({
  tenDangNhap: username,
  matKhau: password,
  vaiTro: z.enum(['ADMIN', 'STAFF', 'CUSTOMER'], { errorMap: () => ({ message: 'Vui lòng chọn vai trò' }) }),
});

export const updateUserSchema = z.object({
  tenDangNhap: username,
  vaiTro: z.enum(['ADMIN', 'STAFF', 'CUSTOMER'], { errorMap: () => ({ message: 'Vui lòng chọn vai trò' }) }),
});

export const resetPasswordSchema = z.object({ matKhauMoi: password });

export const changePasswordSchema = z.object({ matKhauCu: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'), matKhauMoi: password });

export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;
export type BookForm = z.infer<typeof bookSchema>;
export type PromotionForm = z.infer<typeof promotionSchema>;
export type CreateUserForm = z.infer<typeof createUserSchema>;
export type UpdateUserForm = z.infer<typeof updateUserSchema>;
export type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;
export type ProfileForm = z.infer<typeof profileSchema>;
export type AddressForm = z.infer<typeof addressSchema>;
export type ChangePasswordForm = z.infer<typeof changePasswordFormSchema>;
