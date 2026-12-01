# 03. Thiết kế REST API

- Base URL: `http://localhost:8080/api`
- Định dạng: JSON, UTF-8. Ngày: `yyyy-MM-dd`, thời điểm: ISO-8601 (`2026-10-01T09:15:00`).
- Xác thực: header `Authorization: Bearer <accessToken>`.
- Phân trang: `?page=0&size=10&sort=ngayDat,desc` (theo chuẩn Spring `Pageable`).
- Tên field trong JSON dùng camelCase không dấu, bám theo tên cột: `maSach`, `tenSach`, `giaBia`, `soLuongTon`…
- Enum gửi qua API dùng mã tiếng Anh (`APPROVED`); frontend tự hiển thị nhãn tiếng Việt.

## 1. Định dạng phản hồi

```jsonc
// Thành công
{ "success": true, "data": {}, "message": "Duyệt đơn thành công" }

// Danh sách phân trang
{ "success": true, "data": { "items": [], "page": 0, "size": 10, "totalItems": 42, "totalPages": 5 } }

// Lỗi
{ "success": false, "code": "OUT_OF_STOCK", "message": "Không đủ hàng", "details": [] , "timestamp": "..." }
```


### Bảng mã lỗi
| HTTP | code | Khi nào |
|---|---|---|
| 400 | `VALIDATION_ERROR` | DTO sai (thiếu trường, số âm, minPrice > maxPrice, SĐT sai định dạng); `details` = danh sách `{field, message}` |
| 400 | `PROMOTION_INVALID` | Mã KM không tồn tại / hết hạn |
| 400 | `ADDRESS_REQUIRED` | Đặt hàng không gửi `maDC` lẫn `giaoHang` |
| 400 | `ADDRESS_LIMIT` | Sổ địa chỉ đã đủ 10 địa chỉ |
| 409 | `ADDRESS_DUPLICATE` | Địa chỉ đã có trong sổ (BR-26) |
| 409 | `CCCD_EXISTS` | Số CCCD đã dùng cho tài khoản khác (BR-27) |
| 400 | `PASSWORD_MISMATCH`, `WRONG_PASSWORD` | Xác nhận mật khẩu không khớp / sai mật khẩu hiện tại |
| 400 | `SELF_ACTION_FORBIDDEN`, `LAST_ADMIN` | Admin tự khóa / tự đổi vai trò mình; khóa Admin hoạt động cuối cùng |
| 401 | `UNAUTHORIZED` / `INVALID_CREDENTIALS` | Chưa đăng nhập, token hết hạn, sai mật khẩu |
| 403 | `FORBIDDEN` | Sai vai trò |
| 403 | `ACCOUNT_LOCKED` | Đăng nhập bằng tài khoản đã bị khóa |
| 404 | `NOT_FOUND` | Không tìm thấy sách / đơn / hóa đơn / tài khoản / địa chỉ |
| 409 | `USERNAME_EXISTS`, `BOOK_ID_EXISTS`, `PROMOTION_ID_EXISTS` | Trùng khóa |
| 409 | `BOOK_IN_USE`, `PROMOTION_IN_USE` | Vướng khóa ngoại khi xóa sách / mã khuyến mãi |
| 409 | `OUT_OF_STOCK` | Không đủ hàng khi đặt / duyệt; `details` = `[{maSach, tenSach, ton, dat}]` |
| 409 | `ORDER_STATUS_CONFLICT` | Chuyển trạng thái không hợp lệ |
| 409 | `PAYMENT_REQUIRED` | Duyệt đơn chuyển khoản chưa xác nhận nhận tiền |
| 409 | `PAYMENT_CONFLICT` | Xác nhận tiền cho đơn COD / đã xác nhận; xác nhận hoàn tiền sai trạng thái |
| 409 | `INVOICE_EXISTS` | Lập hóa đơn lần 2 (hủy đơn đang giao / hoàn thành trả `ORDER_STATUS_CONFLICT`) |
| 500 | `INTERNAL_ERROR` | Lỗi không lường trước |

## 2. Auth – `/api/auth`
| Method | Endpoint | Quyền | Body / Query | Response `data` |
|---|---|---|---|---|
| POST | `/auth/login` | Public | `{tenDangNhap, matKhau}` | `{accessToken, tokenType, expiresIn, user: UserDto}` |
| POST | `/auth/register` | Public | `{tenDangNhap, matKhau, xacNhanMatKhau, hoTen?}` | `UserDto` (vaiTro = CUSTOMER) |
| GET | `/auth/me` | Đã đăng nhập | – | `UserDto` |
| PUT | `/auth/change-password` | Đã đăng nhập | `{matKhauCu, matKhauMoi}` | – |

`UserDto = { maTK, tenDangNhap, vaiTro: "ADMIN"|"STAFF"|"CUSTOMER", trangThai: "ACTIVE"|"LOCKED", hoTen, soDienThoai, email, gioiTinh, ngaySinh: "yyyy-MM-dd", cccd }` (không bao giờ có `matKhau`).

## 3. Hồ sơ & sổ địa chỉ – `/api/profile`
| Method | Endpoint | Quyền | Body | Ghi chú |
|---|---|---|---|---|
| GET | `/profile` | Đã đăng nhập | – | `UserDto` của chính mình |
| PUT | `/profile` | Đã đăng nhập | `{hoTen?, soDienThoai?, email?, gioiTinh?: "Nam"|"Nữ"|"Khác", ngaySinh?: "yyyy-MM-dd", cccd?}` | Chuỗi rỗng / null = xóa giá trị |
| GET | `/profile/addresses` | CUSTOMER | – | Địa chỉ mặc định đứng đầu |
| POST | `/profile/addresses` | CUSTOMER | `AddressRequest` | Địa chỉ đầu tiên tự là mặc định |
| PUT | `/profile/addresses/{maDC}` | CUSTOMER | `AddressRequest` | |
| PATCH | `/profile/addresses/{maDC}/default` | CUSTOMER | – | Đặt làm mặc định |
| DELETE | `/profile/addresses/{maDC}` | CUSTOMER | – | Xóa mặc định → địa chỉ khác thành mặc định |

```jsonc
// AddressRequest
{ "tenNguoiNhan": "Nguyễn Văn An", "soDienThoai": "0912345678", "diaChiCuThe": "273 An Dương Vương",
  "phuongXa": "Phường Chợ Quán", "tinhThanh": "TP. Hồ Chí Minh", "macDinh": true }
// AddressDto = AddressRequest + { maDC, diaChiDayDu: "273 An Dương Vương, Phường Chợ Quán, TP. Hồ Chí Minh" }
```

## 4. Admin – `/api/admin` (ADMIN)
### 4.1 Tài khoản
| Method | Endpoint | Body / Query | Ghi chú |
|---|---|---|---|
| GET | `/admin/users` | `?keyword=&vaiTro=&trangThai=&page=&size=` | |
| GET | `/admin/users/{maTK}` | – | |
| POST | `/admin/users` | `{tenDangNhap, matKhau, vaiTro}` | Sinh `maTK` tự động |
| PUT | `/admin/users/{maTK}` | `{tenDangNhap, vaiTro}` | BR-05 |
| PATCH | `/admin/users/{maTK}/role` | `{vaiTro}` | Phân quyền |
| PATCH | `/admin/users/{maTK}/reset-password` | `{matKhauMoi}` | |
| PATCH | `/admin/users/{maTK}/lock` | – | Khóa tài khoản (không xóa hẳn) |
| PATCH | `/admin/users/{maTK}/unlock` | – | Mở khóa |

### 4.2 Nhật ký & tổng quan (chỉ đọc)
| Method | Endpoint | Query | Response |
|---|---|---|---|
| GET | `/admin/overview` | – | `{tongTaiKhoan, theoVaiTro: {ADMIN, STAFF, CUSTOMER}, taiKhoanBiKhoa, hoatDongHomNay, dangNhapThatBaiHomNay, hoatDongGanDay: AuditLogDto[10]}` |
| GET | `/admin/logs` | `?keyword=&hanhDong=&from=&to=&page=&size=20` | `Page<AuditLogDto>` mới nhất trước |

```jsonc
// AuditLogDto
{ "maLog": 8, "maTK": "TK002", "tenDangNhap": "nv01", "hanhDong": "ORDER_APPROVE",
  "doiTuong": "Đơn hàng", "maDoiTuong": "DH007", "noiDung": "Duyệt đơn, trừ tồn kho",
  "diaChiIP": "127.0.0.1", "thoiGian": "2026-10-30T15:19:12" }
```
`hanhDong` ∈ `LOGIN_SUCCESS, LOGIN_FAILED, REGISTER, PROFILE_UPDATE, PASSWORD_CHANGE, USER_CREATE, USER_UPDATE, USER_ROLE_CHANGE, USER_RESET_PASSWORD, USER_LOCK, USER_UNLOCK, ORDER_CREATE, ORDER_CANCEL_BY_CUSTOMER, ORDER_APPROVE, ORDER_CANCEL, PAYMENT_CONFIRM, PAYMENT_REFUND, INVOICE_CREATE, BOOK_CREATE, BOOK_UPDATE, BOOK_DELETE, PROMOTION_CREATE, PROMOTION_UPDATE, PROMOTION_DELETE`.

## 5. Sách – `/api/books`
| Method | Endpoint | Quyền | Body / Query |
|---|---|---|---|
| GET | `/books` | Public | `?keyword=&theLoai=&minPrice=&maxPrice=&conHang=true&page=&size=&sort=giaBia,asc` |
| GET | `/books/{maSach}` | Public | – |
| GET | `/books/categories` | Public | – → `string[]` (DISTINCT TheLoai) |
| POST | `/books` | STAFF | `BookRequest` |
| PUT | `/books/{maSach}` | STAFF | `BookRequest` (không đổi maSach) |
| DELETE | `/books/{maSach}` | STAFF | 409 nếu đã có trong đơn |

```jsonc
// BookRequest / BookDto
{ "maSach": "S007", "tenSach": "...", "theLoai": "...", "tacGia": "...", "nhaXuatBan": "...",
  "giaBia": 99000, "soLuongTon": 20, "anhBia": "/covers/S007.jpg" }
```

## 6. Khuyến mãi
| Method | Endpoint | Quyền | Body |
|---|---|---|---|
| POST | `/promotions/validate` | CUSTOMER, STAFF | `{maKM}` → `{maKM, phanTramGiam, ngayHetHan, conHan}` |
| GET | `/staff/promotions` | STAFF | `?conHan=true` |
| POST | `/staff/promotions` | STAFF | `{maKM, phanTramGiam, ngayHetHan}` |
| PUT | `/staff/promotions/{maKM}` | STAFF | `{phanTramGiam, ngayHetHan}` |
| DELETE | `/staff/promotions/{maKM}` | STAFF | 409 nếu đã dùng trong đơn |

## 7. Đơn hàng
### 7.1 Người mua – `/api/orders` (CUSTOMER)
| Method | Endpoint | Body / Query | Ghi chú |
|---|---|---|---|
| POST | `/orders` | `CreateOrderRequest` | Tạo đơn "Chờ duyệt / Chưa thanh toán" |
| GET | `/orders/my` | `?trangThai=&page=` | Chỉ đơn của chính mình |
| GET | `/orders/my/{maDon}` | – | 404 nếu không phải của mình |
| GET | `/orders/my/{maDon}/invoice` | – | Xem/in hóa đơn của đơn mình (404 nếu chưa có hoặc không phải của mình) |
| PATCH | `/orders/my/{maDon}/cancel` | `{lyDo}` bắt buộc | Tự hủy mọi đơn PENDING; đã PAID thì chuyển PENDING_REFUND |

```jsonc
// CreateOrderRequest – gửi maDC (địa chỉ trong sổ) HOẶC giaoHang (địa chỉ mới)
{
  "items": [{ "maSach": "S002", "soLuong": 1 }],
  "maKM": "KM10",
  "maDC": "DC001",
  "giaoHang": null,          // hoặc AddressRequest khi nhập địa chỉ mới
  "luuDiaChi": false,        // true: lưu địa chỉ mới vào sổ
  "ghiChu": "Giao giờ hành chính",
  "phuongThucTT": "COD"      // COD | BANK_TRANSFER
}
```

### 7.2 Nhân viên – `/api/staff/orders` (STAFF)
| Method | Endpoint | Body / Query |
|---|---|---|
| GET | `/staff/orders` | `?trangThai=&keyword=&from=&to=&chuaCoHoaDon=&phuongThucTT=&trangThaiTT=&page=` |
| GET | `/staff/orders/{maDon}` | – (kèm tồn kho hiện tại từng dòng) |
| PATCH | `/staff/orders/{maDon}/confirm-payment` | – (chỉ đơn chuyển khoản, chưa thanh toán; đơn đã hủy → `PENDING_REFUND`) |
| PATCH | `/staff/orders/{maDon}/confirm-refund` | – (chỉ đơn đã hủy ở trạng thái `PENDING_REFUND`) |
| PATCH | `/staff/orders/{maDon}/approve` | – (đơn chuyển khoản phải đã thanh toán) |
| PATCH | `/staff/orders/{maDon}/cancel` | `{lyDo}` bắt buộc, tối đa 200 ký tự (chỉ PENDING / APPROVED) |
| PATCH | `/staff/orders/{maDon}/ship` | – (APPROVED → SHIPPING, bàn giao vận chuyển) |
| PATCH | `/staff/orders/{maDon}/delivery-failed` | `{lyDo}` bắt buộc, tối đa 200 ký tự (SHIPPING → CANCELLED, hoàn kho; PAID → PENDING_REFUND) |

```jsonc
// OrderDetailDto
{
  "maDon": "DH002", "maTK": "TK003", "tenDangNhap": "khach01",
  "ngayDat": "2026-10-02T14:30:00", "trangThai": "COMPLETED",   // PENDING | APPROVED | SHIPPING | COMPLETED | CANCELLED
  "khuyenMai": { "maKM": "KM10", "phanTramGiam": 10 },
  "items": [
    { "maSach": "S002", "tenSach": "Nhà Giả Kim", "soLuong": 1, "donGiaBan": 79000, "thanhTien": 79000,
      "soLuongTon": 39, "anhBia": "/covers/S002.jpg" }
  ],
  "tamTinh": 268000, "chietKhau": 26800, "tongTien": 241200, "maHoaDon": "HD002",
  "giaoHang": { "tenNguoiNhan": "Nguyễn Văn An", "soDienThoai": "0912345678",
                "diaChi": "12 Nguyễn Văn Bảo, Phường Hạnh Thông, TP. Hồ Chí Minh" },
  "ghiChu": "Giao giờ hành chính",
  "phuongThucTT": "COD", "trangThaiTT": "PAID",
  "lyDoHuy": null           // lý do hủy, chỉ có khi trangThai = CANCELLED
}
// OrderSummaryDto: maDon, maTK, tenDangNhap, ngayDat, trangThai, soDauSach, tongSoLuong, tongTien, maHoaDon, phuongThucTT, trangThaiTT, lyDoHuy
```

## 8. Hóa đơn – `/api/staff/invoices` (STAFF)
| Method | Endpoint | Body / Query |
|---|---|---|
| GET | `/staff/invoices/preview?maDon=` | – → `{tamTinh, chietKhau, tongTien, maKM, phanTramGiam, phuongThucTT, trangThaiTT}` |
| POST | `/staff/invoices` | `{maDon}` – = xác nhận giao thành công: chỉ đơn SHIPPING; lưu `MaNV` từ user đang đăng nhập; COD xác nhận đã thu đủ tiền, chuyển khoản yêu cầu đã nhận tiền; đơn chuyển COMPLETED + PAID |
| GET | `/staff/invoices` | `?from=&to=&keyword=&page=&sort=ngayLap,desc` |
| GET | `/staff/invoices/{maHoaDon}` | – → `InvoiceDetailDto` (`{maHoaDon, ngayLap, nguoiLap, tongTien, order}`) |

## 9. Báo cáo – `/api/staff/reports` (STAFF)
| Method | Endpoint | Query | Response |
|---|---|---|---|
| GET | `/staff/reports/summary` | `from, to` | `{doanhThu, soHoaDon, donChoDuyet, donDaDuyet, donDangGiao, donHoanThanh, donDaHuy}` |
| GET | `/staff/reports/revenue` | `from, to, groupBy=DAY\|MONTH` | `[{ky: "2026-10-01", doanhThu: 217000, soHoaDon: 1}]` |
| GET | `/staff/reports/top-books` | `from, to, limit=5` | `[{maSach, tenSach, daBan, doanhThu}]` |
| GET | `/staff/reports/low-stock` | `threshold=5` | `BookDto[]` |

## 10. Ánh xạ Entity ↔ bảng

| Entity | Bảng | Khóa | Quan hệ |
|---|---|---|---|
| `User` | NGUOI_DUNG | `maTK` | 1–N `Order`, 1–N `Address` |
| `Address` | DIA_CHI | `maDC` | N–1 `User` (xóa người dùng → xóa địa chỉ) |
| `Book` | SACH | `maSach` | 1–N `OrderItem` |
| `Promotion` | KHUYEN_MAI | `maKM` | 1–N `Order` |
| `Order` | DON_HANG | `maDon` | N–1 `User`, N–0..1 `Promotion`, 1–N `OrderItem` (cascade), 1–0..1 `Invoice` |
| `OrderItem` | CHI_TIET_DON_HANG | `@EmbeddedId OrderItemId(maDon, maSach)` | N–1 `Order`, N–1 `Book` |
| `Invoice` | HOA_DON | `maHoaDon` | 1–1 `Order` (`maDon` UNIQUE) |
| `AuditLog` | NHAT_KY_HE_THONG | `maLog` (IDENTITY) | Lưu `maTK` dạng chuỗi (không dùng quan hệ) để vẫn ghi được đăng nhập thất bại với tên không tồn tại |

Ghi chú khi map:
- `@Table(name = "SACH")`, `@Column(name = "TenSach")` – đặt `spring.jpa.hibernate.naming.physical-strategy=org.hibernate.boot.model.naming.PhysicalNamingStrategyStandardImpl` để Hibernate giữ nguyên tên cột.
- Chuỗi tiếng Việt: driver `mssql-jdbc` mặc định gửi tham số dạng Unicode (`sendStringParametersAsUnicode=true`) nên không cần `@Nationalized`.
- Enum ↔ chuỗi tiếng Việt bằng `AttributeConverter`: `RoleConverter`, `AccountStatusConverter`, `OrderStatusConverter`, `PaymentMethodConverter`, `PaymentStatusConverter`. `AuditLog.hanhDong` lưu tên enum (`@Enumerated(STRING)`).
- Mặc định `fetch = LAZY` cho `@ManyToOne`, dùng `@EntityGraph` / `JOIN FETCH` khi lấy chi tiết đơn để tránh N+1.
