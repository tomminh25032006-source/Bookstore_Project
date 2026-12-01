# 05. Cấu trúc thư mục

> Cây thư mục **thực tế** của mã nguồn hiện tại.

```text
Bookstore_Project/
├── README.md                           # Cách cài đặt & chạy, tài khoản demo
│
├── database/
│   ├── bookstore_db.sql                # Script GỘP 01→06 – chạy 1 lần trên SSMS
│   ├── sample_data.json                # (bản cũ – không còn dùng)
│   └── scripts/
│       ├── 01_create_database.sql
│       ├── 02_create_tables.sql        # 8 bảng (thêm DIA_CHI, NHAT_KY_HE_THONG)
│       ├── 03_create_sequences.sql     # seq_TaiKhoan, seq_DonHang, seq_HoaDon, seq_DiaChi
│       ├── 04_create_trigger.sql       # trg_DonHang_CapNhatKho (trừ / hoàn kho)
│       ├── 05_create_indexes.sql
│       ├── 06_seed_data.sql            # mật khẩu BCrypt của "123456"
│       ├── 07_report_queries.sql       # truy vấn kiểm thử / thống kê để chụp hình báo cáo
│       ├── 08_upgrade_v2.sql           # nâng cấp CSDL bản cũ (không mất dữ liệu)
│       ├── 09_upgrade_v3.sql           # thêm giới tính, ngày sinh, CCCD
│       └── 10_upgrade_v4.sql           # chuẩn hóa bán online (PhanTramGiam, hoàn tiền, HOA_DON.MaNV)
│
├── backend/                            # Spring Boot 3 · Java 17 · Maven
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/bookstore/
│       │   ├── BookstoreApplication.java
│       │   ├── config/
│       │   │   ├── SecurityConfig.java        # phân quyền URL theo vai trò, BCrypt, JWT filter
│       │   │   ├── CorsConfig.java
│       │   │   ├── OpenApiConfig.java         # Swagger + nút Authorize
│       │   │   └── SpaForwardController.java  # build chung: F5 ở route React trả index.html
│       │   ├── security/
│       │   │   ├── JwtTokenProvider.java      # tạo / đọc token
│       │   │   ├── JwtAuthenticationFilter.java  # tải lại user mỗi request → khóa TK có hiệu lực ngay
│       │   │   ├── UserPrincipal.java
│       │   │   ├── CustomUserDetailsService.java
│       │   │   ├── JsonSecurityHandlers.java  # lỗi 401/403 dạng ApiResponse
│       │   │   └── CurrentUser.java           # @CurrentUser UserPrincipal me
│       │   ├── common/
│       │   │   ├── entity/AssignedIdEntity.java   # khóa chuỗi tự gán (TK001...) → persist thay vì merge
│       │   │   ├── enums/      Role, OrderStatus, AccountStatus, PaymentMethod, PaymentStatus, AuditAction, ReportGroupBy
│       │   │   ├── converter/  Role-, OrderStatus-, AccountStatus-, PaymentMethod-, PaymentStatusConverter  # enum ↔ chuỗi tiếng Việt
│       │   │   ├── exception/  ErrorCode, BusinessException, ResourceNotFoundException, GlobalExceptionHandler
│       │   │   ├── response/   ApiResponse, PageResponse
│       │   │   └── util/       IdGenerator (SEQUENCE → "DH005"), MoneyUtils
│       │   └── modules/
│       │       ├── auth/       controller/AuthController · service/AuthService · dto/AuthDtos
│       │       ├── profile/    controller/ProfileController · service/ProfileService · repository/AddressRepository
│       │       │               entity/Address (DIA_CHI) · dto/ProfileDtos
│       │       ├── audit/      controller/AdminAuditController · service/{AuditLogService (ghi sau commit), AdminOverviewService}
│       │       │               repository/AuditLogRepository · entity/AuditLog (NHAT_KY_HE_THONG) · dto/AuditDtos
│       │       ├── user/       controller/AdminUserController · service/UserService · repository/{UserRepository, UserSpecifications}
│       │       │               entity/User · dto/UserDtos · mapper/UserMapper
│       │       ├── book/       controller/BookController · service/BookService · repository/{BookRepository, BookSpecifications}
│       │       │               entity/Book · dto/BookDtos · mapper/BookMapper
│       │       ├── promotion/  controller/{PromotionController, StaffPromotionController} · service/PromotionService
│       │       │               repository/PromotionRepository · entity/Promotion · dto/PromotionDtos · mapper/PromotionMapper
│       │       ├── order/      controller/{CustomerOrderController, StaffOrderController}
│       │       │               service/{OrderService, OrderPricingService}
│       │       │               repository/{OrderRepository (UPDATE có điều kiện), OrderItemRepository, OrderSpecifications}
│       │       │               entity/{Order, OrderItem, OrderItemId} · dto/OrderDtos · mapper/OrderMapper
│       │       ├── invoice/    controller/InvoiceController · service/InvoiceService
│       │       │               repository/{InvoiceRepository, InvoiceSpecifications} · entity/Invoice · dto/InvoiceDtos · mapper/InvoiceMapper
│       │       └── report/     controller/ReportController · service/ReportService
│       │                       repository/ReportRepository (SQL thuần qua JdbcTemplate) · dto/ReportDtos
│       ├── main/resources/
│       │   ├── application.yml         # cấu hình chung, đọc DB_URL / DB_USERNAME / DB_PASSWORD / JWT_SECRET
│       │   └── application-dev.yml     # show-sql, log DEBUG
│       └── test/
│           ├── java/com/bookstore/
│           │   ├── ApiSmokeTest.java   # kiểm thử tích hợp toàn luồng qua HTTP (H2)
│           │   └── modules/
│           │       ├── order/   OrderServiceTest, OrderPricingServiceTest, TestData
│           │       └── invoice/ InvoiceServiceTest
│           └── resources/  application-test.yml, test-sequences.sql
│
├── frontend/                           # Vite · React 18 · TypeScript (strict)
│   ├── index.html, package.json, vite.config.ts (proxy /api → API_TARGET, mặc định :8080), tsconfig*.json, .env.example
│   ├── public/          favicon.svg · covers/S001.jpg … S012.jpg (ảnh bìa thật từ Open Library)
│   └── src/
│       ├── main.tsx, App.tsx           # nạp CSS, QueryClientProvider, RouterProvider, Toaster, theme
│       ├── app/
│       │   ├── router.tsx              # 3 cây route: Shop "/", Staff "/staff/*", Admin "/admin/*"
│       │   └── queryClient.ts
│       ├── api/                        # 1 file / module backend, component KHÔNG gọi axios trực tiếp
│       │   ├── axiosClient.ts          # gắn JWT, chuẩn hóa lỗi ApiError, 401 → đăng xuất
│       │   └── auth · profile · book · promotion · order · invoice · report · user · audit  (.api.ts)
│       ├── types/index.ts              # kiểu dữ liệu khớp DTO backend
│       ├── constants/  labels.ts (nhãn tiếng Việt, tài khoản ngân hàng nhận chuyển khoản) · provinces.ts (34 tỉnh/thành) · queryKeys.ts
│       ├── stores/     authStore · cartStore · toastStore · themeStore · safeStorage  (Zustand)
│       ├── hooks/      usePageTitle · useDebounce
│       ├── utils/      format.ts (tiền, ngày) · pricing.ts (tính tạm) · validators.ts (Zod)
│       ├── styles/     variables.css (màu, sáng/tối) · global.css (BEM) · print.css (hóa đơn A5)
│       ├── components/
│       │   ├── ui/     Modal, ConfirmDialog, Pagination, Feedback (Spinner/EmptyState/QueryState),
│       │   │           FormField, QuantityInput, StatusTabs, ThemeToggle, Toaster, Icon (bộ icon SVG)
│       │   └── common/ PageHeader (h1 + document.title), RequireRole, Brand (logo)
│       ├── layouts/    ShopLayout · DashboardLayout (sidebar Staff / Admin) · AuthLayout (chia đôi, ảnh bìa)
│       ├── features/                   # component + hook React Query theo nghiệp vụ
│       │   ├── book/      BookCard, BookCover, BookFilter, BookFormModal, StockBadge · useBooks
│       │   ├── order/     OrderStatusBadge, OrderItemsTable(+OrderTotals), StaffOrderActions,
│       │   │              PaymentInfo (PaymentBadge, DeliveryPaymentCard, BankTransferBox – QR) · useOrders
│       │   ├── profile/   ProfileForms (ProfileInfoForm, ChangePasswordCard), AddressBook, AddressFormModal,
│       │   │              AddressFields · useProfile
│       │   ├── audit/     AuditLogTable · useAudit
│       │   ├── invoice/   InvoicePrintView · useInvoices
│       │   ├── promotion/ PromotionFormModal · usePromotions
│       │   ├── report/    ReportWidgets (KpiCards, RevenueChart, TopBooksTable) · useReports
│       │   └── user/      UserFormModal (Create/Edit), ResetPasswordModal · useUsers
│       └── pages/                      # mỗi file = 1 route
│           ├── auth/   LoginForm, LoginPage, AdminLoginPage, RegisterPage
│           ├── shop/   HomePage, BookListPage, BookDetailPage, CartPage, CheckoutPage, MyOrdersPage, MyOrderDetailPage,
│           │           MyOrderInvoicePage, AccountPage (hồ sơ · sổ địa chỉ · đổi mật khẩu)
│           ├── account/ ProfileSettingsPage (hồ sơ của Nhân viên / Admin)
│           ├── staff/  DashboardPage, OrderManagePage, OrderDetailPage, CreateInvoicePage, InvoiceListPage,
│           │           InvoiceDetailPage, BookManagePage, PromotionManagePage, ReportPage
│           ├── admin/  AdminDashboardPage, UserManagePage, AuditLogPage
│           └── errors/ ErrorPages (404, 403)
│
└── docs/                               # 01 → 05 tài liệu thiết kế
```

## Quy tắc đặt file
| Loại | Đặt ở | Ví dụ |
|---|---|---|
| Component UI thuần, dùng mọi nơi | `components/ui` | `Modal.tsx` |
| Component gắn nghiệp vụ | `features/<domain>/components` | `OrderStatusBadge.tsx` |
| Gọi API | `api/<domain>.api.ts` | `orderApi.approve(maDon)` |
| Hook React Query | `features/<domain>/hooks` | `useApproveOrder()` |
| Trang (route) | `pages/<khu vực>` | `pages/staff/OrderManagePage.tsx` |
| Logic Java mới | `modules/<domain>/<lớp>` | `modules/order/service/OrderService.java` |
| DTO Java | gom trong `modules/<domain>/dto/<Domain>Dtos.java` (record lồng) | `OrderDtos.CreateOrderRequest` |

## Dọn dẹp từ bản cũ
Các thư mục sau thuộc bản HTML/CSS/JS cũ, đều **rỗng** và không còn dùng – có thể xóa tay:
`frontend/assets/`, `frontend/components/`, `frontend/pages/`, `database/sample_data.json`.
