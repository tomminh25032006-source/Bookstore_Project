# 04. Thiết kế Frontend (React + TypeScript)

## 1. Sơ đồ điều hướng (Routes)

```mermaid
flowchart TB
    R["/"] --> SHOP["ShopLayout (public)"]
    SHOP --> H["/ – HomePage"]
    SHOP --> BL["/books – BookListPage"]
    SHOP --> BD["/books/:maSach – BookDetailPage"]
    SHOP --> C["/cart – CartPage"]
    SHOP --> CU["RequireRole CUSTOMER"]
    CU --> CK["/checkout – CheckoutPage"]
    CU --> MO["/my-orders – MyOrdersPage"]
    CU --> MOD["/my-orders/:maDon – MyOrderDetailPage"]
    CU --> ACC["/account?tab=info|addresses|password – AccountPage"]

    AUTH["AuthLayout"] --> L["/login – LoginPage"]
    AUTH --> RG["/register – RegisterPage"]
    AUTH --> AL["/admin/login – AdminLoginPage"]

    ST["/staff – DashboardLayout · RequireRole STAFF"] --> SD["/staff/dashboard"]
    ST --> SB["/staff/books"]
    ST --> SO["/staff/orders"]
    ST --> SOD["/staff/orders/:maDon"]
    ST --> SI["/staff/invoices"]
    ST --> SIN["/staff/invoices/new?maDon="]
    ST --> SID["/staff/invoices/:maHoaDon (in)"]
    ST --> SP["/staff/promotions"]
    ST --> SR["/staff/reports → chuyển về /staff/dashboard"]
    ST --> SPF["/staff/profile"]

    AD["/admin – DashboardLayout · RequireRole ADMIN"] --> ADD["/admin/dashboard"]
    AD --> AU["/admin/users"]
    AD --> ALOG["/admin/logs"]
    AD --> APF["/admin/profile"]

    E["*"] --> NF["NotFoundPage"]
    F["/403"] --> FB["ForbiddenPage"]
```

## 2. Danh sách màn hình

| Màn hình | Route | Thành phần chính | API dùng |
|---|---|---|---|
| Trang chủ | `/` | Banner có bìa sách thật, thể loại, sách mới, giá tốt | `GET /books`, `/books/categories` |
| Danh sách sách | `/books` | `BookFilter` (từ khóa, thể loại, giá min–max, sắp xếp), lưới `BookCard`, `Pagination`; filter đồng bộ lên URL query | `GET /books` |
| Chi tiết sách | `/books/:maSach` | Ảnh bìa, thông tin, tồn kho, chọn SL, "Thêm vào giỏ" | `GET /books/{id}` |
| Giỏ hàng | `/cart` | Danh sách sách (tăng/giảm/xóa), tạm tính | – (cartStore) |
| Thanh toán | `/checkout` | 3 bước: **địa chỉ giao** (chọn trong sổ / nhập mới + lưu), **phương thức thanh toán** (COD / Chuyển khoản), kiểm tra sách & ghi chú; bên phải: mã KM + tóm tắt tiền | `GET /profile/addresses`, `POST /promotions/validate`, `POST /orders` |
| Đơn của tôi | `/my-orders` | Tab theo trạng thái, cột thanh toán (4 trạng thái), nút Hóa đơn | `GET /orders/my` |
| Chi tiết đơn của tôi | `/my-orders/:maDon` | **Thanh tiến trình** Đặt hàng → Đã duyệt → Đang giao → Đã giao, thông báo trạng thái, **khung chuyển khoản (QR VietQR)** / trạng thái hoàn tiền, giao hàng & thanh toán, nút xem hóa đơn, nút tự hủy (mọi đơn chờ duyệt) | `GET /orders/my/{id}`, `PATCH .../cancel` |
| Hóa đơn của tôi | `/my-orders/:maDon/invoice` | `InvoicePrintView` (kèm tên nhân viên lập) + nút In | `GET /orders/my/{id}/invoice` |
| Tài khoản | `/account` | Tab Thông tin cá nhân (`ProfileInfoForm`), Sổ địa chỉ (`AddressBook` + `AddressFormModal`), Đổi mật khẩu (`ChangePasswordCard`) | `/profile`, `/profile/addresses/*`, `/auth/change-password` |
| Đăng nhập / Đăng ký | `/login`, `/register` | Trang chia đôi (ảnh bìa sách + form); đăng ký có họ tên | `/auth/*` |
| Đăng nhập Admin | `/admin/login` | Giao diện riêng, nền tối | `/auth/login` (từ chối nếu không phải ADMIN) |
| Tổng quan NV | `/staff/dashboard` | Gộp trang Thống kê cũ: chọn khoảng ngày (Tháng này / 30 ngày / Năm nay), 4 thẻ số liệu (doanh thu, tổng số đơn, hoàn thành, đã hủy), biểu đồ doanh thu ngày/tháng, top 5 sách bán chạy, sách sắp hết, đơn chờ duyệt | `/staff/reports/*`, `/staff/orders?trangThai=PENDING` |
| Quản lý sách | `/staff/books` | Bảng + `BookFormModal` (có ô link ảnh bìa và xem trước) + `ConfirmDialog` | `/books` CRUD |
| Quản lý đơn | `/staff/orders` | 2 chế độ, nhớ chế độ đã chọn: **Bảng (Kanban)** mặc định – 5 cột Chờ duyệt · Đã duyệt · Đang giao · Hoàn thành · Đã hủy, đầu cột có số đơn (Chờ duyệt: chấm đỏ), thẻ đơn có 1 nút cho bước tiếp + menu "⋯" (Hủy, Giao thất bại), cột Hoàn thành / Đã hủy hiện 20 đơn mới nhất + "Xem tất cả"; **Danh sách** – lọc trạng thái, thanh toán, ngày, từ khóa, phân trang. Đầu trang: nút thông báo **Chờ hoàn tiền** (chấm đỏ đếm, ô xổ xuống có nút "Xác nhận đã hoàn tiền") | `/staff/orders/*` |
| Chi tiết đơn | `/staff/orders/:maDon` | Giao hàng & thanh toán, bảng chi tiết **kèm tồn kho**, cảnh báo thiếu hàng / chờ xác nhận tiền / đơn CK đã hủy cần đối chiếu tiền / đang giao / chờ hoàn tiền | `GET /staff/orders/{id}` |
| Giao thành công & lập hóa đơn | `/staff/invoices/new?maDon=` | Chỉ đơn **Đang giao**. Tóm tắt tiền & phương thức; COD xác nhận đã giao & thu đủ tiền; chuyển khoản xác nhận đã giao; lập xong đơn Hoàn thành | `/invoices/preview`, `POST /invoices` |
| Danh sách hóa đơn | `/staff/invoices` | Mặc định mọi ngày; lọc khoảng ngày (nút "Bỏ lọc ngày"), ô tìm kiếm, bảng. Không có nút lập hóa đơn – hóa đơn lập qua "Giao thành công" | `GET /staff/invoices` |
| Xem / in hóa đơn | `/staff/invoices/:maHoaDon` | `InvoicePrintView` (có người nhận, địa chỉ, PT thanh toán) + nút In | `GET /staff/invoices/{id}` |
| Khuyến mãi | `/staff/promotions` | Bảng + form | `/staff/promotions` |
| Hồ sơ NV / Admin | `/staff/profile`, `/admin/profile` | `ProfileInfoForm` + `ChangePasswordCard` | `/profile`, `/auth/change-password` |
| Tổng quan Admin | `/admin/dashboard` | 4 thẻ số tài khoản (tổng, Admin, Nhân viên, Người mua); cảnh báo khi ≥ 5 lần đăng nhập thất bại hôm nay; 10 hoạt động gần nhất | `GET /admin/overview` |
| Quản lý tài khoản | `/admin/users` | Bảng (họ tên, liên hệ), lọc vai trò / trạng thái, tạo, sửa / phân quyền, đặt lại MK, khóa / mở khóa | `/admin/users/*` |
| Nhật ký hệ thống | `/admin/logs` | Lọc từ khóa, hành động (theo nhóm), khoảng ngày; `AuditLogTable`; chỉ xem | `GET /admin/logs` |

## 3. Quản lý trạng thái

| Loại dữ liệu | Công cụ | Ví dụ |
|---|---|---|
| Dữ liệu từ server | TanStack Query | `useBooks(filter)`, `useApproveOrder()` → `onSuccess: invalidateQueries(['orders'], ['books'])` |
| Phiên đăng nhập | Zustand + persist | `authStore { token, user, login(), logout() }` |
| Giỏ hàng nháp | Zustand + persist | `cartStore { items, add(), update(), remove(), clear(), subtotal }` |
| Bộ lọc danh sách | URL search params | `/books?keyword=nha&minPrice=50000` (chia sẻ link, F5 không mất) |
| Form | React Hook Form + Zod | `bookSchema`, `addressSchema`, `profileSchema`, `changePasswordFormSchema` |

Query keys thống nhất ở `constants/queryKeys.ts`:
```ts
export const queryKeys = {
  books: (f?: BookFilter) => ['books', f] as const,
  book: (id: string) => ['books', id] as const,
  myOrders: (f?: OrderFilter) => ['orders', 'my', f] as const,
  staffOrders: (f?: OrderFilter) => ['orders', 'staff', f] as const,
  invoices: (f?: InvoiceFilter) => ['invoices', f] as const,
  reports: (name: string, p: unknown) => ['reports', name, p] as const,
  users: (f?: UserFilter) => ['users', f] as const,
};
```

## 4. Tầng gọi API

```mermaid
flowchart LR
    P["Page / Component"] --> HK["features/*/hooks<br/>(useQuery / useMutation)"]
    HK --> API["api/*.api.ts<br/>(hàm gọi endpoint, có kiểu)"]
    API --> AX["api/axiosClient.ts<br/>baseURL, gắn JWT, unwrap ApiResponse, xử lý 401"]
    AX --> BE["Spring Boot /api"]
```

- `axiosClient` interceptor request: gắn `Authorization` từ `authStore`.
- Interceptor response: trả thẳng `data.data`; lỗi → ném `ApiError { status, code, message, details }`; 401 → `logout()` + về `/login`.
- Component **không** gọi axios trực tiếp.

## 5. Kiểu dữ liệu dùng chung (`src/types`)

```ts
export type Role = 'ADMIN' | 'STAFF' | 'CUSTOMER';
export type OrderStatus = 'PENDING' | 'APPROVED' | 'SHIPPING' | 'COMPLETED' | 'CANCELLED';

export interface Book { maSach: string; tenSach: string; theLoai: string; tacGia: string; nhaXuatBan?: string; giaBia: number; soLuongTon: number; }
export interface OrderItem { maSach: string; tenSach: string; soLuong: number; donGiaBan: number; thanhTien: number; soLuongTon?: number; }
export interface Order { maDon: string; tenDangNhap: string; ngayDat: string; trangThai: OrderStatus; items: OrderItem[]; tamTinh: number; chietKhau: number; tongTien: number; khuyenMai?: { maKM: string; phanTramGiam: number }; maHoaDon?: string; }
export interface Invoice { maHoaDon: string; maDon: string; tenDangNhap: string; nguoiLap?: string | null; tongTien: number; ngayLap: string; phuongThucTT: PaymentMethod; }
export interface Page<T> { items: T[]; page: number; size: number; totalItems: number; totalPages: number; }
```

Nhãn hiển thị tiếng Việt đặt ở `constants/`:
```ts
export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: 'Chờ duyệt', APPROVED: 'Đã duyệt', SHIPPING: 'Đang giao', COMPLETED: 'Hoàn thành', CANCELLED: 'Đã hủy',
};
export const ROLE_LABEL: Record<Role, string> = { ADMIN: 'Admin', STAFF: 'Nhân viên bán hàng', CUSTOMER: 'Người mua hàng' };
```

## 6. Quy chuẩn giao diện
- Phong cách nhà sách hiện đại, **nền sáng mặc định** (nền trắng ngà, chữ gần đen, nút chính màu đen, điểm nhấn màu đất nung). Có nút chuyển sang giao diện tối nhưng không tự theo hệ điều hành.
- Không dùng gradient phát sáng, hiệu ứng kính mờ hay emoji; icon dạng nét mảnh SVG (`components/ui/Icon.tsx`).
- Ảnh bìa sách thật (`SACH.AnhBia`, file trong `public/covers/`); sách chưa có ảnh hiện bìa chữ đơn giản.
- Biến màu, font, khoảng cách, bo góc, bóng đổ nằm trong `styles/variables.css` (`:root` + `[data-theme="dark"]`).
- Font Google: **Lora** (tiêu đề, có chân) + **Be Vietnam Pro** (nội dung) – đều hỗ trợ tiếng Việt.
- Hiệu ứng nhẹ (nhấc bìa sách khi hover, fade-in); mobile-first.
- Mỗi trang 1 thẻ `<h1>`; đặt `document.title` theo trang (hook `usePageTitle`).
- `styles/print.css`: khi in chỉ hiển thị `InvoicePrintView` (ẩn sidebar, header), khổ A5 / K80.
- Tên component PascalCase, hook `useXxx`. CSS dùng chung trong `styles/global.css`, class đặt theo BEM (`book-card__title`, `btn--primary`).
