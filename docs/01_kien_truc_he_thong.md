# 01. Kiến trúc hệ thống – Selling_Book_Management

> Tài liệu kiến trúc cho phiên bản **React + TypeScript (frontend) / Spring Boot (backend) / SQL Server (CSDL)**.
> Thay thế phiên bản cũ HTML/CSS/JS + localStorage.

## 1. Lý do chuyển kiến trúc

| Vấn đề của bản cũ (HTML/JS + localStorage) | Cách bản mới giải quyết |
|---|---|
| Dữ liệu nằm trong trình duyệt của từng máy → Nhân viên không thấy đơn do Khách đặt ở máy khác | Dữ liệu tập trung ở SQL Server, mọi client gọi chung 1 REST API |
| Không phân quyền thật, ai mở DevTools cũng sửa được dữ liệu | Spring Security + JWT, kiểm tra vai trò ở **server** |
| Trigger trừ/hoàn kho trong `bookstore_db.sql` không được dùng tới | Backend cập nhật trạng thái đơn → trigger `trg_DonHang_CapNhatKho` chạy thật |
| Tính tiền ở client, có thể bị sửa | Tổng tiền, chiết khấu được tính lại ở server (chụp cứng % giảm lúc đặt) |
| Không đáp ứng yêu cầu chấm: "Script SQL + Source code + CSDL có dữ liệu demo" | CSDL thật + dữ liệu mẫu + API |

## 2. Công nghệ sử dụng (Tech stack)

### 2.1 Frontend
| Hạng mục | Công nghệ | Ghi chú |
|---|---|---|
| Ngôn ngữ | TypeScript (strict) | |
| Thư viện UI | React 18+ | Function component + Hooks |
| Build tool | Vite | Dev server port **5173**, proxy `/api` → 8080 |
| Định tuyến | React Router v6 | Tách 3 cây route: Shop / Staff / Admin |
| Gọi API | Axios | 1 instance chung, interceptor gắn JWT, xử lý lỗi 401/403 |
| Server state | TanStack Query (React Query) | Cache danh sách sách, đơn, hóa đơn; tự refetch sau khi duyệt/hủy |
| Client state | Zustand | `authStore` (token, user), `cartStore` (giỏ hàng nháp) |
| Form & validate | React Hook Form + Zod | Validate giống ràng buộc CHECK trong CSDL |
| Biểu đồ | Recharts | Doanh thu theo ngày/tháng, top sách bán chạy |
| Style | CSS thuần đặt tên theo BEM + CSS Variables (`styles/variables.css`, `global.css`, `print.css`) | Nền sáng mặc định, font Lora + Be Vietnam Pro, icon SVG, ảnh bìa thật (xem docs/04 §6) |
| In hóa đơn | `window.print()` + `print.css` | Có thể mở rộng xuất PDF ở backend |

### 2.2 Backend
| Hạng mục | Công nghệ | Ghi chú |
|---|---|---|
| Ngôn ngữ | Java 21 (hoặc 17) | |
| Framework | Spring Boot 3.x | Port **8080**, prefix `/api` |
| Build | Maven | |
| Web | Spring Web (REST) | JSON |
| Truy cập dữ liệu | Spring Data JPA (Hibernate) | `ddl-auto=none` – **CSDL do script SQL tạo, không để Hibernate tự sinh / sửa bảng** |
| Driver | `mssql-jdbc` | SQL Server |
| Bảo mật | Spring Security + JWT (jjwt) | Mật khẩu băm **BCrypt** |
| Validate | Jakarta Bean Validation | `@NotBlank`, `@Min`, `@Positive`… |
| Mapping | MapStruct (hoặc map tay) | Entity ↔ DTO |
| Tiện ích | Lombok | |
| Tài liệu API | springdoc-openapi | Swagger UI: `http://localhost:8080/swagger-ui.html` |
| Test | JUnit 5, Mockito, Spring Boot Test | Test luồng duyệt/hủy đơn, tính tiền |

### 2.3 Cơ sở dữ liệu
- **Microsoft SQL Server**, CSDL `SellingBookManagement` – **8 bảng**: 6 bảng đã thiết kế trong báo cáo (mục 6, 7) + `DIA_CHI` (sổ địa chỉ) + `NHAT_KY_HE_THONG` (nhật ký).
- Cột bổ sung so với báo cáo ban đầu:

| Bảng | Cột mới | Ý nghĩa |
|---|---|---|
| NGUOI_DUNG | `TrangThaiTK`, `HoTen`, `SoDienThoai`, `Email`, `GioiTinh`, `NgaySinh`, `CCCD` | Khóa tài khoản thay vì xóa; thông tin hồ sơ. `GioiTinh` ∈ {Nam, Nữ, Khác}; `CCCD` 12 chữ số, không trùng (chỉ mục lọc `UX_NGUOI_DUNG_CCCD`, cho phép để trống) |
| SACH | `AnhBia` | Đường dẫn ảnh bìa |
| `DON_HANG` | `TenNguoiNhan`, `SdtNguoiNhan`, `DiaChiGiao`, `GhiChu`, `PhuongThucTT`, `TrangThaiTT`, `PhanTramGiam` | Thông tin giao hàng và % giảm giá chụp cứng lúc đặt; phương thức & 4 trạng thái thanh toán (`Chưa thanh toán`, `Đã thanh toán`, `Chờ hoàn tiền`, `Đã hoàn tiền`) |
| `HOA_DON` | `MaNV` (bỏ `TienKhachDua`, `TienThoi`) | Lưu nhân viên lập hóa đơn; bỏ tiền khách đưa/tiền thối để đúng 100% bán online |

- CSDL tạo bằng script bản cũ: chạy `database/scripts/08_upgrade_v2.sql`, `09_upgrade_v3.sql` rồi `10_upgrade_v4.sql` để nâng cấp mà không mất dữ liệu.
- Trigger `trg_DonHang_CapNhatKho` giữ vai trò **nơi duy nhất** thay đổi `SACH.SoLuongTon` khi duyệt/hủy đơn.

## 3. Kiến trúc tổng thể

Mô hình **Client – Server 3 tầng** (3-tier):

```mermaid
flowchart LR
    subgraph Client["Tầng trình bày (Trình duyệt)"]
        SPA["React SPA (TypeScript)<br/>Shop | Staff | Admin"]
    end
    subgraph Server["Tầng nghiệp vụ (Spring Boot :8080)"]
        SEC["Spring Security<br/>JWT Filter"]
        CTRL["Controller (REST)"]
        SVC["Service (nghiệp vụ, @Transactional)"]
        REPO["Repository (Spring Data JPA)"]
        SEC --> CTRL --> SVC --> REPO
    end
    subgraph DB["Tầng dữ liệu"]
        MSSQL[("SQL Server<br/>SellingBookManagement<br/>+ trigger trg_DonHang_CapNhatKho")]
    end
    SPA -- "HTTPS / JSON<br/>Authorization: Bearer &lt;JWT&gt;" --> SEC
    REPO -- JDBC --> MSSQL
```

### 3.1 Kiến trúc phân lớp backend

```mermaid
flowchart TB
    A["Controller<br/>Nhận request, validate DTO, trả ApiResponse"] --> B["Service<br/>Nghiệp vụ: kiểm tra trạng thái, tồn kho, tính tiền, khuyến mãi"]
    B --> C["Repository<br/>Truy vấn JPA / native query thống kê"]
    C --> D["Entity<br/>Ánh xạ 1-1 với bảng SQL"]
    B -.-> E["Mapper<br/>Entity ↔ DTO"]
    X["GlobalExceptionHandler"] -.bắt lỗi.-> A
```

Quy tắc phụ thuộc:
- Controller **chỉ** gọi Service, không gọi Repository trực tiếp.
- Service **không** trả Entity ra ngoài, luôn trả DTO.
- Entity không chứa logic nghiệp vụ phức tạp.
- Mọi lỗi nghiệp vụ ném `BusinessException(ErrorCode)` → `GlobalExceptionHandler` chuyển thành JSON lỗi thống nhất.

### 3.2 Tổ chức code theo module nghiệp vụ (package-by-feature)

| Module | Bảng chính | Actor sử dụng | Chức năng |
|---|---|---|---|
| `auth` | NGUOI_DUNG | Tất cả | Đăng nhập, đăng ký (Người mua), lấy thông tin bản thân, đổi mật khẩu |
| `profile` | NGUOI_DUNG, DIA_CHI | Tất cả (sổ địa chỉ: Người mua) | Xem / sửa hồ sơ (họ tên, SĐT, email), sổ địa chỉ giao hàng |
| `user` | NGUOI_DUNG | Admin | Thêm / sửa / phân quyền / đặt lại mật khẩu / khóa – mở khóa tài khoản |
| `audit` | NHAT_KY_HE_THONG | Admin xem; mọi module ghi | Nhật ký hệ thống, trang Tổng quan của Admin |
| `book` | SACH | Khách: xem; NV: CRUD | Tra cứu, tìm kiếm, lọc giá, quản lý danh mục sách |
| `promotion` | KHUYEN_MAI | Khách: kiểm tra mã; NV: CRUD | Kiểm tra mã còn hạn, quản lý mã |
| `order` | DON_HANG, CHI_TIET_DON_HANG | Khách: đặt/xem/tự hủy; NV: duyệt/hủy/xác nhận tiền/bàn giao/giao thất bại | Đặt hàng (địa chỉ giao + phương thức thanh toán), duyệt, bàn giao vận chuyển, giao thất bại, hủy, trừ/hoàn kho (trigger) |
| `invoice` | HOA_DON | NV | Xác nhận giao thành công & lập hóa đơn (COD / chuyển khoản), in, tra cứu theo khoảng thời gian |
| `report` | HOA_DON, CHI_TIET_DON_HANG, SACH | NV | Doanh thu theo ngày/tháng, top sách bán chạy, sách sắp hết |

## 4. Phân quyền & tách biệt giao diện

### 4.1 Vai trò
| Giá trị trong CSDL (`VaiTro`) | Enum Java/TS | Authority Spring |
|---|---|---|
| `Admin` | `ADMIN` | `ROLE_ADMIN` |
| `Nhân viên bán hàng` | `STAFF` | `ROLE_STAFF` |
| `Người mua hàng` | `CUSTOMER` | `ROLE_CUSTOMER` |

Chuyển đổi chuỗi tiếng Việt ↔ enum bằng `AttributeConverter` (`common/converter/RoleConverter`). Tương tự `OrderStatusConverter` cho `Chờ duyệt / Đã duyệt / Đang giao / Hoàn thành / Đã hủy` ↔ `PENDING / APPROVED / SHIPPING / COMPLETED / CANCELLED`.

### 4.2 Ma trận quyền (server-side)
| Nhóm API | Public | CUSTOMER | STAFF | ADMIN |
|---|:-:|:-:|:-:|:-:|
| `POST /api/auth/login`, `/register` | ✔ | | | |
| `GET /api/books/**` (xem, tìm, lọc) | ✔ | ✔ | ✔ | |
| `POST/PUT/DELETE /api/books/**` | | | ✔ | |
| `POST /api/promotions/validate` | | ✔ | ✔ | |
| `/api/staff/promotions/**` (CRUD) | | | ✔ | |
| `GET/PUT /api/profile`, `PUT /api/auth/change-password` | | ✔ | ✔ | ✔ |
| `/api/profile/addresses/**` (sổ địa chỉ) | | ✔ | | |
| `POST /api/orders`, `/api/orders/my/**` (xem, tự hủy) | | ✔ | | |
| `/api/staff/orders/**` (xem tất cả, xác nhận tiền, duyệt, hủy) | | | ✔ | |
| `/api/staff/invoices/**` | | | ✔ | |
| `/api/staff/reports/**` | | | ✔ | |
| `/api/admin/users/**` | | | | ✔ |
| `/api/admin/overview`, `/api/admin/logs` (chỉ đọc) | | | | ✔ |

> Admin **không** thao tác nghiệp vụ bán hàng (đúng mô tả bài toán).

### 4.3 Tách biệt giao diện (yêu cầu chấm II.2)
- Ba **layout riêng** và ba **cây route riêng**: `/` (Shop), `/staff/*`, `/admin/*`.
- Trang đăng nhập Admin riêng: `/admin/login`. Đăng nhập Shop/Staff: `/login`.
- Sau khi đăng nhập, điều hướng theo vai trò: ADMIN → `/admin/dashboard`, STAFF → `/staff/dashboard`, CUSTOMER → `/`.
- `RoleGuard` ở frontend chặn vào sai khu vực (chỉ để trải nghiệm), **server mới là nơi chặn thật**.

## 5. Xác thực (JWT)

```mermaid
sequenceDiagram
    actor U as Người dùng
    participant FE as React (authStore)
    participant API as Spring Boot
    participant DB as SQL Server
    U->>FE: Nhập tên đăng nhập + mật khẩu
    FE->>API: POST /api/auth/login
    API->>DB: SELECT * FROM NGUOI_DUNG WHERE TenDangNhap = ?
    DB-->>API: MaTK, MatKhau(BCrypt), VaiTro
    API->>API: BCrypt.matches(raw, hash)
    alt Đúng
        API-->>FE: 200 {accessToken, user{maTK, tenDangNhap, vaiTro}}
        FE->>FE: Lưu token (Zustand + persist), điều hướng theo vai trò
    else Sai
        API-->>FE: 401 {code: "INVALID_CREDENTIALS"}
    end
    Note over FE,API: Các request sau gửi header Authorization: Bearer <token>
```

- Token hết hạn sau 8 giờ (đủ 1 ca làm việc). Hết hạn → interceptor nhận 401 → xóa token → về trang đăng nhập.
- Lưu token ở `localStorage` là chấp nhận được cho đồ án (chỉ là token, không phải dữ liệu nghiệp vụ).
- **Mật khẩu:** băm bằng BCrypt (cost 10). Dữ liệu mẫu trong `06_seed_data.sql` đã dùng chuỗi BCrypt của `123456`.
- **Tài khoản bị khóa** (`TrangThaiTK = 'Đã khóa'`): đăng nhập trả `403 ACCOUNT_LOCKED`. JWT filter tải lại người dùng ở mỗi request nên token cũ của tài khoản vừa bị khóa cũng mất hiệu lực ngay.

## 6. Các quyết định thiết kế quan trọng

### QĐ-1: Trừ/hoàn kho do **trigger** đảm nhận, backend chỉ kiểm tra trước
- Báo cáo đã trình bày trigger ở mục 7.2 → giữ nguyên để báo cáo và phần mềm thống nhất.
- Backend **không** tự cộng/trừ `SoLuongTon` (nếu làm cả hai sẽ trừ kho 2 lần).
- Backend vẫn **đọc** tồn kho trước khi duyệt để trả thông báo thân thiện, liệt kê rõ sách nào thiếu.
- Lớp bảo vệ cuối: trigger `RAISERROR 'Không đủ hàng'` + ràng buộc `CK_SACH_SoLuongTon CHECK (SoLuongTon >= 0)` → kể cả 2 nhân viên duyệt cùng lúc cũng không thể âm kho.
- Sau khi cập nhật trạng thái, Service phải `entityManager.refresh()` / truy vấn lại SACH vì Hibernate không biết trigger đã đổi dữ liệu.

### QĐ-2: Chuyển trạng thái đơn bằng câu UPDATE có điều kiện
```sql
UPDATE DON_HANG SET TrangThai = N'Đã duyệt' WHERE MaDon = ? AND TrangThai = N'Chờ duyệt'
```
- Số dòng bị ảnh hưởng = 0 → đơn đã bị người khác xử lý → trả `409 ORDER_STATUS_CONFLICT`.
- Viết bằng `@Modifying @Query` trong `OrderRepository`.

### QĐ-3: Giá và tiền tệ
- Dùng `BigDecimal` trong Java, `number` trong TS (VNĐ không có phần lẻ). Làm tròn `RoundingMode.HALF_UP` về 0 chữ số thập phân (khớp `DECIMAL(18,0)`).
- `CHI_TIET_DON_HANG.DonGiaBan` = `SACH.GiaBia` **tại thời điểm đặt**, do server gán (không nhận giá từ client).
- Tổng tiền **luôn tính lại ở server**:
  `TamTinh = Σ(SoLuong × DonGiaBan)`; `ChietKhau = TamTinh × PhanTramGiam / 100` (chụp cứng lúc đặt); `TongTien = TamTinh − ChietKhau`.

### QĐ-4: Sinh mã (MaTK, MaSach, MaDon, MaHoaDon)
- Các khóa là `VARCHAR(10)` dạng `TK001`, `DH001`, `HD001`.
- Dùng `SEQUENCE` của SQL Server (`seq_DonHang`, `seq_HoaDon`, `seq_TaiKhoan`, `seq_DiaChi`) + format ở `common/util/IdGenerator` → tránh trùng khi đặt đồng thời. Riêng nhật ký dùng `BIGINT IDENTITY` vì số bản ghi lớn và không cần mã đẹp.
- `MaSach` do nhân viên nhập (có thể là mã nội bộ hoặc ISBN) – kiểm tra trùng.

### QĐ-5: Xóa dữ liệu có liên kết
- Xóa sách đã nằm trong đơn → FK chặn → trả `409 BOOK_IN_USE` ("Sách đã có trong đơn hàng, không thể xóa").
- **Tài khoản không bao giờ bị xóa hẳn** (chốt câu hỏi phỏng vấn số 3): bảng NGUOI_DUNG có thêm cột `TrangThaiTK` (`Hoạt động` / `Đã khóa`). Admin chỉ khóa / mở khóa, nhờ đó lịch sử đơn hàng và hóa đơn luôn còn nguyên.

### QĐ-6: Giỏ hàng
- Giỏ hàng là **bản nháp ở client** (`cartStore`, có persist) – chưa phải dữ liệu nghiệp vụ.
- Chỉ khi bấm "Xác nhận đặt hàng" mới gửi `POST /api/orders` và đơn mới tồn tại trong CSDL.

### QĐ-7: Định dạng phản hồi API thống nhất
```json
{ "success": true, "data": { ... }, "message": null }
{ "success": false, "code": "OUT_OF_STOCK", "message": "Không đủ hàng", "details": [ { "maSach": "S006", "ton": 5, "dat": 10 } ] }
```
Danh sách có phân trang: `data = { items: [...], page, size, totalItems, totalPages }`.

### QĐ-8: Địa chỉ giao hàng được **chép** vào đơn hàng
- Sổ địa chỉ (bảng `DIA_CHI`) chỉ để chọn nhanh. Khi đặt hàng, tên người nhận, SĐT và địa chỉ đầy đủ được **chép** vào `DON_HANG.TenNguoiNhan / SdtNguoiNhan / DiaChiGiao` – cùng lý do với `DonGiaBan`: sửa / xóa địa chỉ sau này không làm đổi đơn cũ.
- Địa chỉ dùng đơn vị hành chính **2 cấp** (Tỉnh/Thành – Phường/Xã) theo quy định từ 01/07/2025; giao diện có danh sách 34 tỉnh/thành để chọn.
- Đơn tạo trước khi có chức năng giao hàng có thể không có địa chỉ (giao diện hiển thị "nhận tại cửa hàng").

### QĐ-9: Hai phương thức thanh toán
| | Thanh toán khi nhận hàng (COD) | Chuyển khoản |
|---|---|---|
| Khi đặt | Đơn "Chờ duyệt", "Chưa thanh toán" | Đơn "Chờ duyệt", "Chưa thanh toán"; hiện mã VietQR + nội dung = mã đơn |
| Trước khi duyệt | Không cần gì thêm | Nhân viên đối chiếu sao kê → **Xác nhận đã nhận tiền** → "Đã thanh toán". Chưa xác nhận thì **không duyệt được** |
| Giao hàng | Nhân viên bàn giao vận chuyển → "Đang giao". Nhà sách tự giao, người giao thu tiền mặt | Nhân viên bàn giao vận chuyển → "Đang giao" |
| Giao thành công (lập hóa đơn) | Xác nhận đã giao sách & thu đủ tiền mặt COD; lưu hóa đơn (kèm `MaNV`) → "Hoàn thành", "Đã thanh toán" | Xác nhận đã giao; lưu hóa đơn (kèm `MaNV`) → "Hoàn thành" |
| Giao thất bại | "Đã hủy", hoàn kho, không phải hoàn tiền | "Đã hủy", hoàn kho → **`Chờ hoàn tiền`** |
| Hủy đơn đã nhận tiền | – | Chuyển sang **`Chờ hoàn tiền`** → nhân viên hoàn tiền xong bấm **Xác nhận hoàn tiền** (`Đã hoàn tiền`). Khách chuyển tiền rồi mới hủy: nhân viên vẫn xác nhận đã nhận tiền → `Chờ hoàn tiền` |
- Không tích hợp cổng thanh toán thật (ngoài phạm vi đồ án). Mã QR tạo bằng dịch vụ ảnh `img.vietqr.io` với tài khoản ngân hàng thật của thành viên nhóm (`BANK_INFO`); nhân viên xác nhận đã nhận tiền thủ công.
- Trạng thái thanh toán (`TrangThaiTT`) tách riêng trạng thái đơn (`TrangThai`) nên trigger tồn kho giữ nguyên.

### QĐ-10: Nhật ký hệ thống (System log)
- Bảng `NHAT_KY_HE_THONG` chỉ **thêm mới**; không có API sửa / xóa, kể cả với Admin.
- Ghi: đăng nhập thành công / thất bại (kèm lý do), đăng ký, sửa hồ sơ, đổi mật khẩu, mọi thao tác Admin trên tài khoản, đặt / duyệt / hủy đơn, xác nhận tiền, lập hóa đơn, thêm / sửa / xóa sách và khuyến mãi. Mỗi dòng có người thực hiện, đối tượng, nội dung, IP, thời gian.
- Log được ghi **sau khi transaction nghiệp vụ commit** (nghiệp vụ lỗi thì không có log sai, tránh khóa chờ bản ghi chưa commit). Riêng đăng nhập thất bại ghi ngay vì luồng chính rollback.
- Lỗi ghi log không làm hỏng nghiệp vụ chính.
- Nhờ log, hệ thống biết **nhân viên nào** đã duyệt / hủy đơn, lập hóa đơn mà không phải thêm cột vào DON_HANG, HOA_DON.

## 7. Môi trường triển khai

```mermaid
flowchart LR
    subgraph Dev["Máy lập trình / máy demo"]
        V["Vite dev server :5173<br/>(proxy /api → :8080)"]
        S["Spring Boot :8080<br/>profile dev"]
        Q[("SQL Server :1433<br/>(cài sẵn hoặc Docker)")]
        V --> S --> Q
    end
```

| Môi trường | Frontend | Backend | CSDL |
|---|---|---|---|
| dev | `npm run dev` | `mvn spring-boot:run` (profile `dev`) | SQL Server local / Docker |
| demo/build | `npm run build` → copy `dist/` vào `backend/src/main/resources/static` | `java -jar bookstore.jar` | SQL Server |

Cấu hình qua biến môi trường: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `VITE_API_BASE_URL`.

## 8. Yêu cầu phi chức năng
| Nhóm | Yêu cầu |
|---|---|
| Bảo mật | BCrypt, JWT, phân quyền ở server, không trả `MatKhau` trong bất kỳ DTO nào, chống SQL injection nhờ JPA tham số hóa |
| Toàn vẹn | Ràng buộc CHECK/FK của CSDL + validate ở DTO + trigger tồn kho |
| Hiệu năng | Phân trang mọi danh sách (mặc định 12 sách / 10 đơn mỗi trang), index các cột tìm kiếm (`TenSach`, `NgayLap`) |
| Khả dụng | Giao diện responsive (mobile-first), thông báo lỗi tiếng Việt rõ ràng |
| Bảo trì | Package-by-feature, TypeScript strict, tài liệu Swagger |

## 9. Lộ trình code đề xuất
| Bước | Nội dung | Kết quả kiểm tra |
|---|---|---|
| 1 | Tách script SQL (schema, sequence, trigger, seed BCrypt) | Chạy trên SSMS thành công |
| 2 | Khởi tạo Spring Boot, cấu hình datasource, Entity + Repository 8 bảng | App khởi động kết nối được CSDL |
| 3 | `common` (ApiResponse, exception, enum converter) + Security/JWT + module `auth` | Đăng nhập trả token |
| 4 | Module `book` + `promotion` | Swagger: tìm kiếm, lọc giá |
| 5 | Module `order` (đặt, duyệt, hủy) | Tồn kho đổi đúng; DH003 báo "Không đủ hàng" |
| 6 | Module `invoice` + `report` | Hóa đơn HD001 = 217.000đ, HD002 = 241.200đ |
| 7 | Module `user` (Admin) | CRUD + phân quyền |
| 8 | Khởi tạo Vite React TS, router, layouts, axios, authStore | Đăng nhập điều hướng đúng vai trò |
| 9 | Giao diện Shop (tra cứu, giỏ, đặt, đơn của tôi) | |
| 10 | Giao diện Staff (sách, đơn, hóa đơn + in, báo cáo) | |
| 11 | Giao diện Admin | |
| 12 | Kiểm thử end-to-end theo kịch bản demo, chụp hình cho báo cáo | |
