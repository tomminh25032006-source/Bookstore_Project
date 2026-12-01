# Cài đặt và hướng dẫn sử dụng

## Môi trường và công nghệ

Bảng: Công nghệ sử dụng {#bang-cong-nghe}
<!-- cot: 20,38,42 -->
| Thành phần | Công nghệ | Vai trò |
|---|---|---|
| Giao diện | React 18, TypeScript, Vite, React Router, TanStack Query, Zustand, React Hook Form + Zod, Recharts | Ứng dụng web một trang, ba khu vực giao diện, biểu đồ thống kê |
| Máy chủ | Java 17, Spring Boot 3.3 (Web, Data JPA, Security, Validation), JWT, BCrypt, springdoc-openapi | REST API, xác thực, phân quyền, xử lý nghiệp vụ, tài liệu Swagger |
| Cơ sở dữ liệu | Microsoft SQL Server 2019 trở lên (hoặc chạy bằng Docker) | Lưu trữ 8 bảng, sequence, chỉ mục, trigger tồn kho |
| Kiểm thử | JUnit 5, Mockito, Spring Boot Test, H2 | Kiểm thử đơn vị và kiểm thử tích hợp API |
| Công cụ | Git/GitHub, Visual Studio Code, SQL Server Management Studio, draw.io | Quản lý mã nguồn, lập trình, quản trị CSDL, vẽ sơ đồ |

Yêu cầu cài đặt trên máy chạy demo: JDK 17 trở lên, Maven 3.9 trở lên, Node.js 18 trở lên (kèm npm), SQL Server 2019 trở lên cùng SQL Server Management Studio (hoặc Docker Desktop nếu không cài SQL Server).

## Phương án cài đặt

### Bước 1 – Tạo cơ sở dữ liệu

**Cách A – SQL Server cài trên máy**: mở SQL Server Management Studio, mở file `database/bookstore_db.sql` và bấm Execute. Script tạo CSDL `SellingBookManagement`, 8 bảng, sequence, trigger, chỉ mục và dữ liệu mẫu. SQL Server cần bật chế độ đăng nhập SQL Server Authentication và giao thức TCP/IP cổng 1433 (SQL Server Configuration Manager → Protocols → TCP/IP → Enabled).

**Cách B – Dùng Docker** (không cần cài SQL Server):

```
docker run -d --name bookstore-sqlserver -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=Bookstore@123" -p 1433:1433 mcr.microsoft.com/mssql/server:2022-latest
docker cp database/bookstore_db.sql bookstore-sqlserver:/tmp/db.sql
docker exec bookstore-sqlserver /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "Bookstore@123" -C -f 65001 -i /tmp/db.sql
```

Tham số `-f 65001` để sqlcmd đọc đúng tiếng Việt UTF-8. Những lần sau chỉ cần chạy `docker start bookstore-sqlserver`.

### Bước 2 – Chạy máy chủ (backend)

```
cd backend
mvn spring-boot:run
```

Mặc định máy chủ kết nối `sa / 123456` tại `localhost:1433` và chạy ở cổng 8080. Nếu mật khẩu khác (ví dụ dùng Docker ở trên) thì đặt biến môi trường trước khi chạy: PowerShell `$env:DB_PASSWORD="Bookstore@123"`, Git Bash `export DB_PASSWORD='Bookstore@123'`. Nếu cổng 8080 bị chiếm thì đặt `SERVER_PORT=8081`. Tài liệu API xem tại `http://localhost:8080/swagger-ui.html`.

### Bước 3 – Chạy giao diện (frontend)

```
cd frontend
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5173`. Các lời gọi `/api` được Vite chuyển tiếp sang máy chủ cổng 8080.

### Đóng gói một file chạy duy nhất (khi nộp, demo)

```
cd frontend && npm run build
(chép toàn bộ frontend/dist/* vào backend/src/main/resources/static/)
cd ../backend && mvn package -DskipTests
java -jar target/bookstore.jar
```

Khi đó chỉ cần mở `http://localhost:8080`, giao diện và API chạy chung một cổng.

## Dữ liệu demo và tài khoản kiểm thử

Bảng: Tài khoản demo (mật khẩu đều là 123456) {#bang-tai-khoan-demo}
<!-- cot: 22,18,20,40 -->
| Vai trò | Tên đăng nhập | Trang đăng nhập | Ghi chú |
|---|---|---|---|
| Quản trị viên | admin | /admin/login | Giao diện quản trị riêng |
| Nhân viên bán hàng | nv01 | /login | Vào thẳng /staff/dashboard |
| Người mua hàng | khach01 | /login | Có sẵn 2 địa chỉ trong sổ địa chỉ |
| Người mua hàng | khach02 | /login | Có sẵn 1 địa chỉ |
| Người mua hàng | khach03 | – | Đang bị khóa, dùng để demo chức năng khóa tài khoản |

Dữ liệu mẫu có sẵn trong script SQL:

- 12 đầu sách có ảnh bìa thật, thuộc nhiều thể loại; sách S006 (Clean Code) chỉ còn 5 cuốn, S012 còn 3 cuốn để demo "sắp hết hàng".
- 3 mã khuyến mãi: KM10 (giảm 10%, còn hạn), KM15 (giảm 15%, còn hạn), KM20 (giảm 20%, đã hết hạn – để demo báo lỗi).
- 5 đơn hàng: DH001, DH002 thanh toán khi nhận hàng, đã duyệt và có hóa đơn HD001 (217.000 đ), HD002 (241.200 đ); DH003 chờ duyệt, đặt 10 cuốn Clean Code trong khi tồn 5 (demo "Không đủ hàng"); DH004 đã hủy (demo hoàn kho); DH005 chuyển khoản chưa nhận tiền (demo "Xác nhận đã nhận tiền" rồi mới duyệt).

## Hướng dẫn sử dụng

### Người mua hàng

1. Mở `http://localhost:5173`, xem sách ở Trang chủ hoặc mục "Tất cả sách"; gõ từ khóa vào ô tìm kiếm, lọc theo thể loại, khoảng giá, sắp xếp theo giá hoặc tên.
2. Bấm vào một cuốn sách để xem chi tiết; chọn số lượng, bấm "Thêm vào giỏ".
3. Bấm "Đăng nhập" (hoặc "Đăng ký" nếu chưa có tài khoản) – ví dụ đăng nhập `khach01 / 123456`.
4. Mở Giỏ hàng, điều chỉnh số lượng, bấm "Tiến hành đặt hàng".
5. Ở trang Thanh toán: chọn địa chỉ giao (hoặc "Giao đến địa chỉ khác" để nhập mới, có thể tick lưu vào sổ địa chỉ); chọn "Thanh toán khi nhận hàng" hoặc "Chuyển khoản ngân hàng"; nhập mã khuyến mãi (ví dụ KM10) và bấm "Áp dụng"; bấm "Đặt hàng".
6. Nếu chọn chuyển khoản, trang chi tiết đơn hiển thị mã QR và nội dung chuyển khoản là mã đơn; đơn được duyệt sau khi nhà sách xác nhận đã nhận tiền.
7. Vào "Đơn hàng" để theo dõi trạng thái đơn, trạng thái hoàn tiền (nếu hủy đơn đã chuyển khoản), xem/in hóa đơn của đơn đã lập hóa đơn; với đơn còn chờ duyệt, chưa thanh toán có thể bấm "Hủy đơn hàng".
8. Vào tên tài khoản (góc phải) để sửa thông tin cá nhân, quản lý sổ địa chỉ, đổi mật khẩu.

### Nhân viên bán hàng

1. Đăng nhập tại `/login` bằng `nv01 / 123456`, hệ thống chuyển vào trang Tổng quan.
2. Vào **Đơn hàng**, chọn tab "Chờ duyệt". Với đơn chuyển khoản, đối chiếu sao kê ngân hàng (nội dung = mã đơn, số tiền = tổng thanh toán) rồi bấm **"Xác nhận đã nhận tiền"**.
3. Bấm **"Duyệt"** để duyệt đơn – tồn kho tự trừ; nếu thiếu hàng, hệ thống báo sách nào thiếu và không duyệt. Bấm **"Hủy"** để hủy đơn (đơn đã duyệt bị hủy sẽ được hoàn kho; đơn đã có hóa đơn thì không hủy được). Nếu hủy đơn đã nhận tiền chuyển khoản, đơn chuyển sang "Chờ hoàn tiền"; sau khi chuyển trả tiền cho khách, bấm lọc **"Chờ hoàn tiền"** → **"Xác nhận đã hoàn tiền"**.
4. Với đơn đã duyệt, bấm **"Lập hóa đơn"**: đơn chuyển khoản bấm "Lưu & in hóa đơn" để in kẹp gói sách; đơn COD sau khi giao thành công và thu đủ tiền mặt bấm **"Xác nhận đã thu COD & lập hóa đơn"** để chốt doanh thu. Hệ thống tự lưu người lập hóa đơn.
5. Vào **Hóa đơn** để tra cứu theo khoảng ngày, mã hóa đơn, mã đơn và in lại hóa đơn cũ.
6. Vào **Quản lý sách** để thêm, sửa (kể cả cập nhật số lượng tồn khi nhập hàng), xóa sách; vào **Khuyến mãi** để quản lý mã.
7. Vào **Thống kê** chọn khoảng thời gian để xem doanh thu theo ngày/tháng, top sách bán chạy và sách sắp hết.

### Quản trị viên

1. Đăng nhập tại trang riêng `/admin/login` bằng `admin / 123456`.
2. Trang **Tổng quan** cho biết số tài khoản theo vai trò, số tài khoản bị khóa, hoạt động hôm nay, số lần đăng nhập thất bại và các hoạt động gần nhất.
3. Vào **Tài khoản & phân quyền**: bấm "+ Thêm tài khoản" để tạo tài khoản (nhập tên đăng nhập, mật khẩu, vai trò); ở từng dòng chọn sửa/phân quyền, đặt lại mật khẩu, khóa hoặc mở khóa tài khoản.
4. Vào **Nhật ký hệ thống** để lọc theo từ khóa (tên đăng nhập, mã đơn…), loại hành động và khoảng ngày, xem ai đã làm gì và lúc nào.

## Kiểm thử

### Kiểm thử tự động

Bộ kiểm thử tự động của máy chủ chạy bằng lệnh `mvn test` (dùng CSDL H2 trong bộ nhớ, không ảnh hưởng dữ liệu thật):

Bảng: Kết quả kiểm thử tự động {#bang-kiem-thu}
<!-- cot: 32,10,58 -->
| Lớp kiểm thử | Số ca | Nội dung kiểm tra |
|---|---|---|
| OrderServiceTest | 16 | Đặt hàng thiếu địa chỉ, vượt tồn kho; duyệt đủ hàng, thiếu hàng (không cập nhật), duyệt đơn đã duyệt, hai nhân viên xử lý cùng lúc; duyệt đơn chuyển khoản chưa nhận tiền; xác nhận tiền cho đơn COD; hủy đơn đã duyệt (hoàn kho), hủy đơn chuyển khoản sang "Chờ hoàn tiền", xác nhận hoàn tiền (chặn khi không chờ hoàn tiền), hủy đơn đã có hóa đơn; người mua tự hủy đơn đã duyệt, đã chuyển khoản; xem đơn của người khác |
| InvoiceServiceTest | 7 | Lập hóa đơn đơn COD (chuyển "Đã thanh toán"), đơn chuyển khoản đã/chưa nhận tiền, lưu người lập hóa đơn; chống lập hóa đơn khi đơn vừa bị hủy song song; đơn chưa duyệt; lập hóa đơn lần thứ hai; người mua xem hóa đơn của mình và chặn xem hóa đơn người khác |
| ProfileServiceTest | 4 | Chống trùng địa chỉ khi thêm, khi lưu từ trang thanh toán; sửa địa chỉ giữ nguyên giá trị; CCCD trùng tài khoản khác |
| OrderPricingServiceTest | 4 | Công thức tạm tính, chiết khấu, tổng tiền, làm tròn về đồng; sửa phần trăm mã khuyến mãi không làm đổi tiền đơn cũ |
| ApiSmokeTest | 7 | Kiểm thử tích hợp qua API: luồng đặt – duyệt – lập hóa đơn (lưu người lập), khách xem hóa đơn của mình, sửa % mã KM không đổi đơn cũ; chuyển khoản phải xác nhận tiền trước khi duyệt và luồng hủy sang Chờ hoàn tiền → Đã hoàn tiền; hồ sơ và sổ địa chỉ; đặt vượt tồn và tự hủy đơn; Admin khóa tài khoản, phân quyền; đăng ký luôn là người mua; tổng quan và nhật ký đăng nhập thất bại |
| **Tổng cộng** | **38** | **38/38 ca đạt** |

### Kịch bản kiểm thử theo nghiệp vụ

Bảng: Kịch bản kiểm thử chức năng trên giao diện {#bang-kich-ban}
<!-- cot: 5,47,48 -->
| STT | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Áp dụng mã KM20 khi đặt hàng | Báo "Mã khuyến mãi không hợp lệ hoặc đã hết hạn", giữ nguyên giá |
| 2 | Đặt hàng COD có mã KM10 với địa chỉ mặc định; sau đó sửa mã KM10 thành 50% | Tạo đơn "Chờ duyệt – Chưa thanh toán", chiết khấu 10%; sửa mã KM10 xong đơn cũ vẫn giữ nguyên mức 10% |
| 3 | Đặt hàng chuyển khoản, giao đến địa chỉ mới có tick "lưu vào sổ" | Đơn hiển thị mã QR; địa chỉ mới xuất hiện trong sổ địa chỉ |
| 4 | Nhân viên duyệt đơn chuyển khoản chưa nhận tiền | Từ chối, yêu cầu xác nhận đã nhận tiền trước |
| 5 | Xác nhận đã nhận tiền rồi duyệt, lập hóa đơn; khách mở xem hóa đơn ở "Đơn hàng của tôi" | Tồn kho giảm đúng số lượng; hóa đơn ghi nhận nhân viên lập, khách xem và in được hóa đơn của mình |
| 6 | Duyệt DH003 (đặt 10, tồn 5) | Báo "Không đủ hàng", nêu sách thiếu; tồn kho không đổi |
| 7 | Hủy một đơn đã duyệt chưa có hóa đơn | Đơn "Đã hủy", tồn kho được cộng lại |
| 8 | Hủy đơn chuyển khoản đã nhận tiền → lọc "Chờ hoàn tiền" → bấm "Xác nhận đã hoàn tiền" | Đơn chuyển "Đã hủy – Chờ hoàn tiền" rồi sang "Đã hoàn tiền", nhật ký ghi PAYMENT_REFUND |
| 9 | Khách tự hủy đơn chờ duyệt chưa thanh toán | Đơn chuyển "Đã hủy", nhật ký ghi hủy bởi khách |
| 10 | Đăng nhập khach03 (bị khóa) và đăng nhập nv01 sai mật khẩu | Bị từ chối; nhật ký ghi 2 lần đăng nhập thất bại kèm lý do |
| 11 | Đăng nhập tài khoản nhân viên tại /admin/login | Bị từ chối vì không phải Admin |
| 12 | Admin thêm nv02, khóa rồi mở khóa | Thao tác thành công; nhật ký ghi đủ 3 hành động |

Ảnh chụp ở Chương 3 được chụp sau khi chạy các kịch bản trên (đơn DH010 chuyển khoản chưa thanh toán, đơn DH003 thiếu hàng, nhật ký có đăng nhập thất bại).

## Sản phẩm nộp

- **readme.txt**: thông tin nhóm, thành viên, hướng dẫn chạy nhanh.
- **Mã nguồn**: thư mục `backend` (Spring Boot), `frontend` (React).
- **Script SQL**: `database/bookstore_db.sql` (tạo CSDL, bảng, trigger, dữ liệu mẫu) và các script tách lẻ trong `database/scripts`.
- **Báo cáo**: file Word này cùng thư mục nguồn sơ đồ để chỉnh sửa.
