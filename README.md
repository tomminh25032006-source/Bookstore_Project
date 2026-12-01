# Selling_Book_Management – Hệ thống quản lý bán sách

Đồ án môn Phân tích thiết kế hệ thống thông tin – hướng **A. Mua hàng** (Admin · Người mua hàng · Nhân viên bán hàng).

## Thành viên
| MSSV | Họ tên |
|---|---|
| 3124560055 | Lê Đặng Hoàng Minh |
| 3124560063 | Huỳnh Thành Nhân |
| 3124560070 | Trương Đại Phát |
| 3124560073 | Lê Ngọc Quý |
| 3124560086 | Nguyễn Thanh Thiện |


## Chức năng chính
| Vai trò | Chức năng |
|---|---|
| **Người mua hàng** | Tra cứu, tìm kiếm, lọc theo giá / thể loại · Giỏ hàng · Đặt hàng giao tận nơi (chọn địa chỉ trong sổ hoặc nhập mới) · Thanh toán **khi nhận hàng (COD)** hoặc **chuyển khoản (QR)** · Mã khuyến mãi (chụp cứng % giảm lúc đặt) · Theo dõi đơn, **xem/in hóa đơn**, theo dõi hoàn tiền & tự hủy đơn · Hồ sơ cá nhân, sổ địa chỉ, đổi mật khẩu |
| **Nhân viên bán hàng** | Xác nhận đã nhận tiền chuyển khoản · Duyệt đơn (trừ kho) / hủy đơn (hoàn kho, chuyển **Chờ hoàn tiền** nếu đã chuyển khoản) · **Bàn giao vận chuyển**, xác nhận **giao thành công** (lập & in hóa đơn kèm người lập) / **giao thất bại** (hoàn kho) · **Xác nhận hoàn tiền** · Tra cứu hóa đơn theo thời gian · Thống kê doanh thu, sách bán chạy (đồng bộ theo hóa đơn), sắp hết hàng · Thêm / sửa / xóa sách (kèm ảnh bìa) · Mã khuyến mãi |
| **Admin** (giao diện riêng) | Tổng quan hệ thống · Thêm / sửa / phân quyền / đặt lại mật khẩu / khóa – mở khóa tài khoản · **Nhật ký hệ thống** (ai làm gì, lúc nào, đăng nhập thất bại) |

## Công nghệ
- **Frontend:** React 18 + TypeScript + Vite, React Router, TanStack Query, Zustand, Axios, React Hook Form + Zod, Recharts
- **Backend:** Java 17, Spring Boot 3.3 (Web, Data JPA, Security + JWT, Validation), springdoc-openapi
- **CSDL:** Microsoft SQL Server – `SellingBookManagement` (8 bảng, trigger cập nhật tồn kho)

## Yêu cầu cài đặt
- JDK 17+, Maven 3.9+
- Node.js 18+ (npm)
- SQL Server 2019+ (bản Express / Developer, hoặc Docker) + SSMS

## Cách chạy

### 1. Tạo CSDL
**Cách A – SQL Server cài trên máy:** mở SSMS → mở file `database/bookstore_db.sql` → Execute.
SQL Server phải bật **SQL Server Authentication** và **TCP/IP port 1433** (SQL Server Configuration Manager → Protocols → TCP/IP → Enabled).

**Cách B – Docker** (không cần cài SQL Server):
```bash
docker run -d --name bookstore-sqlserver -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=Bookstore@123" \
  -p 1433:1433 mcr.microsoft.com/mssql/server:2022-latest
docker cp database/bookstore_db.sql bookstore-sqlserver:/tmp/db.sql
# Git Bash: thêm MSYS_NO_PATHCONV=1 ở đầu lệnh dưới
docker exec bookstore-sqlserver /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "Bookstore@123" -C -f 65001 -i /tmp/db.sql
```
(`-f 65001` để đọc đúng tiếng Việt UTF-8.) Lần sau chỉ cần `docker start bookstore-sqlserver`.

> **Đã tạo CSDL bằng bản cũ?** Chạy thêm `database/scripts/08_upgrade_v2.sql`, `09_upgrade_v3.sql`, `10_upgrade_v4.sql` rồi `11_upgrade_v5.sql` (luồng giao hàng) để nâng cấp sang chuẩn bán online mà **không mất dữ liệu**.
> Muốn tạo lại từ đầu: `DROP DATABASE SellingBookManagement` rồi chạy lại `bookstore_db.sql`.

### 2. Chạy backend (mặc định cổng 8080)
```bash
cd backend
# Mặc định kết nối sa / 123456 ở localhost:1433. Khác thì đặt biến môi trường, VD với Docker ở trên:
#   PowerShell:  $env:DB_PASSWORD="Bookstore@123"
#   Git Bash:    export DB_PASSWORD='Bookstore@123'
# Cổng 8080 bị chiếm (VD Jenkins) thì đổi cổng: SERVER_PORT=8081
mvn spring-boot:run
```
Swagger UI: http://localhost:8080/swagger-ui.html (đăng nhập lấy token → nút **Authorize**).

### 3. Chạy frontend (cổng 5173)
```bash
cd frontend
npm install
npm run dev
# Backend chạy cổng khác 8080:  API_TARGET=http://localhost:8081 npm run dev
```
Mở http://localhost:5173 – các lệnh gọi `/api` được Vite chuyển sang backend.

### Chạy kiểm thử backend
```bash
cd backend
mvn test     # 38 test: nghiệp vụ đơn hàng, hoàn tiền, hóa đơn, chụp cứng % KM, sổ địa chỉ & hồ sơ + kiểm thử tích hợp API trên H2
```

### Đóng gói một file chạy duy nhất (khi nộp / demo)
```bash
cd frontend && npm run build
# copy frontend/dist/* vào backend/src/main/resources/static/
cd ../backend && mvn package -DskipTests
java -jar target/bookstore.jar     # mở http://localhost:8080
```

## Tài khoản demo (mật khẩu đều là `123456`)
| Vai trò | Tên đăng nhập | Đăng nhập tại | Ghi chú |
|---|---|---|---|
| Admin | `admin` | `/admin/login` | Giao diện quản trị riêng |
| Nhân viên bán hàng | `nv01` | `/login` | Vào thẳng `/staff/dashboard` |
| Người mua hàng | `khach01` | `/login` | Có sẵn 2 địa chỉ trong sổ địa chỉ |
| Người mua hàng | `khach02` | `/login` | Có sẵn 1 địa chỉ |
| Người mua hàng | `khach03` | – | Đang **bị khóa** (demo chức năng khóa tài khoản) |

Dữ liệu mẫu: 12 đầu sách có ảnh bìa thật, mã `KM10` (còn hạn), `KM20` (hết hạn), `KM15`; đơn DH001–DH002 (COD) đã duyệt và có hóa đơn, DH003 chờ duyệt (đặt 10 cuốn Clean Code nhưng tồn 5 → demo "Không đủ hàng"), DH004 đã hủy, **DH005 chuyển khoản chưa nhận tiền** (demo "Xác nhận đã nhận tiền" rồi mới duyệt).

Mã QR chuyển khoản dùng **tài khoản ngân hàng thật** của thành viên nhóm (`constants/labels.ts → BANK_INFO`): quét mã và chuyển là tiền vào tài khoản đó thật. Hệ thống không tích hợp cổng thanh toán, nhân viên tự đối chiếu rồi bấm **Xác nhận đã nhận tiền**. Khi chạy thử, đừng chuyển tiền thật.

## Tài liệu thiết kế
| File | Nội dung |
|---|---|
| [docs/01_kien_truc_he_thong.md](docs/01_kien_truc_he_thong.md) | Kiến trúc, tech stack, phân quyền, JWT, quyết định thiết kế (thanh toán, địa chỉ, nhật ký) |
| [docs/02_nghiep_vu_va_luong_xu_ly.md](docs/02_nghiep_vu_va_luong_xu_ly.md) | BFD, sơ đồ ngữ cảnh, DFD mức đỉnh & dưới đỉnh, vòng đời đơn hàng & thanh toán, business rules, use case, kịch bản demo |
| [docs/03_thiet_ke_api.md](docs/03_thiet_ke_api.md) | REST API, DTO, mã lỗi, ánh xạ Entity – bảng |
| [docs/04_thiet_ke_frontend.md](docs/04_thiet_ke_frontend.md) | Routes, màn hình, quản lý state, quy chuẩn giao diện |
| [docs/05_cau_truc_thu_muc.md](docs/05_cau_truc_thu_muc.md) | Cây thư mục thực tế + quy tắc đặt file |
