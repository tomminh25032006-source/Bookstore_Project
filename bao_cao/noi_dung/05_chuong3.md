# Thiết kế hệ thống thông tin

## Kiến trúc tổng thể

Hệ thống được xây dựng theo mô hình khách – chủ ba tầng:

- **Tầng trình bày**: ứng dụng web một trang (React, TypeScript) chạy trên trình duyệt, gồm ba khu vực giao diện tách biệt: cửa hàng (người mua), khu vực nhân viên bán hàng (`/staff`) và khu vực quản trị (`/admin`).
- **Tầng nghiệp vụ**: máy chủ Spring Boot cung cấp REST API (tiền tố `/api`), kiểm tra quyền bằng JWT, thực hiện toàn bộ quy tắc nghiệp vụ: kiểm tra tồn kho, tính tiền, khuyến mãi, chuyển trạng thái đơn, ghi nhật ký.
- **Tầng dữ liệu**: hệ quản trị Microsoft SQL Server, CSDL `SellingBookManagement` gồm 8 bảng, có trigger cập nhật tồn kho.

Mọi phép tính tiền đều được thực hiện lại ở máy chủ, giao diện không gửi giá lên; mọi kiểm tra quyền đều thực hiện ở máy chủ, giao diện chỉ ẩn/hiện chức năng cho thuận tiện.

## Thiết kế cơ sở dữ liệu

### Chuyển kho dữ liệu thành bảng

Lược đồ CSDL được lập từ 7 kho dữ liệu ở Chương 2: mỗi kho thành một bảng. Riêng kho D5 Đơn hàng có phần lặp lại {mã sách, số lượng, đơn giá bán} cho từng sách trong đơn nên được tách ra bảng CHI_TIET_DON_HANG.

Bảng: Ánh xạ kho dữ liệu sang bảng trong CSDL {#bang-anh-xa}
<!-- cot: 20,30,50 -->
| Kho dữ liệu | Bảng | Ghi chú thiết kế |
|---|---|---|
| D1 Tài khoản | NGUOI_DUNG | Thêm cột TrangThaiTK để khóa thay cho xóa |
| D2 Sổ địa chỉ | DIA_CHI | Khóa ngoại MaTK tới NGUOI_DUNG |
| D3 Sách | SACH | SoLuongTon chỉ thay đổi khi sửa sách hoặc qua trigger duyệt/hủy đơn |
| D4 Khuyến mãi | KHUYEN_MAI | – |
| D5 Đơn hàng | DON_HANG, CHI_TIET_DON_HANG | Tách nhóm lặp thành bảng chi tiết, khóa chính kép (MaDon, MaSach) |
| D6 Hóa đơn | HOA_DON | MaDon UNIQUE: mỗi đơn một hóa đơn |
| D7 Nhật ký hệ thống | NHAT_KY_HE_THONG | Khóa tự tăng BIGINT; chỉ thêm mới |

Ngoài ra:

- `CHI_TIET_DON_HANG.DonGiaBan` lưu giá bìa lúc đặt, `DON_HANG.PhanTramGiam` lưu phần trăm giảm giá lúc đặt, `DON_HANG.TenNguoiNhan, SdtNguoiNhan, DiaChiGiao` lưu địa chỉ lúc đặt, để sau này đổi giá sách, sửa mã khuyến mãi hay sửa sổ địa chỉ thì đơn cũ không bị đổi theo.
- `HOA_DON.MaNV` lưu mã nhân viên lập hóa đơn, bảo đảm dù nhân viên nghỉ việc bị khóa tài khoản thì hóa đơn cũ vẫn giữ nguyên người lập.
- DON_HANG không lưu tổng tiền vì tính được từ chi tiết đơn và % giảm; HOA_DON thì lưu TongTien vì là số tiền đã thu.
- Mã TK001, DH001, HD001, DC001 được sinh bằng SEQUENCE của SQL Server để không bị trùng khi nhiều người đặt cùng lúc.

### Lược đồ quan hệ

![Lược đồ quan hệ của CSDL SellingBookManagement](so_do/png/12_luoc_do_csdl.png){#hinh-luoc-do}

Lược đồ quan hệ viết dạng văn bản (khóa chính in đậm, khóa ngoại in nghiêng):

- NGUOI_DUNG(**MaTK**, TenDangNhap, MatKhau, VaiTro, TrangThaiTK, HoTen, SoDienThoai, Email, GioiTinh, NgaySinh, CCCD)
- DIA_CHI(**MaDC**, *MaTK*, TenNguoiNhan, SoDienThoai, DiaChiCuThe, PhuongXa, TinhThanh, MacDinh)
- SACH(**MaSach**, TenSach, TheLoai, TacGia, NhaXuatBan, GiaBia, SoLuongTon, AnhBia)
- KHUYEN_MAI(**MaKM**, PhanTramGiam, NgayHetHan)
- DON_HANG(**MaDon**, *MaTK*, *MaKM*, PhanTramGiam, NgayDat, TrangThai, TenNguoiNhan, SdtNguoiNhan, DiaChiGiao, GhiChu, PhuongThucTT, TrangThaiTT)
- CHI_TIET_DON_HANG(***MaDon***, ***MaSach***, SoLuong, DonGiaBan)
- HOA_DON(**MaHoaDon**, *MaDon*, *MaNV*, TongTien, NgayLap)
- NHAT_KY_HE_THONG(**MaLog**, *MaTK*, TenDangNhap, HanhDong, DoiTuong, MaDoiTuong, NoiDung, DiaChiIP, ThoiGian)

Bảng: Các mối liên kết giữa các bảng {#bang-lien-ket}
<!-- cot: 30,30,12,28 -->
| Bảng con (khóa ngoại) | Bảng cha (khóa chính) | Bản số | Ý nghĩa |
|---|---|---|---|
| DIA_CHI.MaTK | NGUOI_DUNG.MaTK | 1 – n | Một người mua có nhiều địa chỉ giao |
| DON_HANG.MaTK | NGUOI_DUNG.MaTK | 1 – n | Một người mua đặt nhiều đơn |
| DON_HANG.MaKM | KHUYEN_MAI.MaKM | 0..1 – n | Đơn có thể không dùng mã; một mã dùng cho nhiều đơn |
| CHI_TIET_DON_HANG.MaDon | DON_HANG.MaDon | 1 – n | Một đơn có nhiều dòng chi tiết (xóa đơn thì xóa chi tiết) |
| CHI_TIET_DON_HANG.MaSach | SACH.MaSach | 1 – n | Một sách có trong nhiều đơn; không xóa được sách đã bán |
| HOA_DON.MaDon | DON_HANG.MaDon | 1 – 0..1 | Mỗi đơn có tối đa một hóa đơn (MaDon UNIQUE) |
| HOA_DON.MaNV | NGUOI_DUNG.MaTK | 0..1 – n | Một nhân viên lập nhiều hóa đơn |
| NHAT_KY_HE_THONG.MaTK | NGUOI_DUNG.MaTK | 0..1 – n | Một tài khoản có nhiều bản ghi nhật ký; NULL khi đăng nhập sai tên |

### Mô tả chi tiết các bảng

Quy ước cột ràng buộc: PK – khóa chính; FK – khóa ngoại; NN – không được rỗng (NOT NULL); UQ – không trùng (UNIQUE); CK – kiểm tra miền giá trị (CHECK); DF – giá trị mặc định (DEFAULT).

Bảng: Bảng NGUOI_DUNG – tài khoản người dùng {#bang-nguoi-dung}
<!-- cot: 6,17,17,24,36 -->
| STT | Thuộc tính | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|---|
| 1 | MaTK | VARCHAR(10) | PK | Mã tài khoản (TK001), sinh từ seq_TaiKhoan |
| 2 | TenDangNhap | VARCHAR(50) | NN, UQ | Tên đăng nhập |
| 3 | MatKhau | VARCHAR(255) | NN | Mật khẩu đã băm BCrypt |
| 4 | VaiTro | NVARCHAR(30) | NN, CK | Admin / Nhân viên bán hàng / Người mua hàng |
| 5 | TrangThaiTK | NVARCHAR(20) | NN, CK, DF 'Hoạt động' | Hoạt động / Đã khóa |
| 6 | HoTen | NVARCHAR(100) | | Họ tên |
| 7 | SoDienThoai | VARCHAR(15) | | Số điện thoại |
| 8 | Email | VARCHAR(100) | | Email |
| 9 | GioiTinh | NVARCHAR(10) | CK | Nam / Nữ / Khác |
| 10 | NgaySinh | DATE | | Ngày sinh |
| 11 | CCCD | VARCHAR(12) | CK, UQ (khi có giá trị) | Căn cước công dân 12 chữ số |

Bảng: Bảng DIA_CHI – sổ địa chỉ giao hàng {#bang-dia-chi}
<!-- cot: 6,17,17,24,36 -->
| STT | Thuộc tính | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|---|
| 1 | MaDC | VARCHAR(10) | PK | Mã địa chỉ (DC001) |
| 2 | MaTK | VARCHAR(10) | NN, FK → NGUOI_DUNG | Chủ sổ địa chỉ |
| 3 | TenNguoiNhan | NVARCHAR(100) | NN | Tên người nhận |
| 4 | SoDienThoai | VARCHAR(15) | NN | Số điện thoại người nhận |
| 5 | DiaChiCuThe | NVARCHAR(255) | NN | Số nhà, tên đường |
| 6 | PhuongXa | NVARCHAR(100) | NN | Phường/xã |
| 7 | TinhThanh | NVARCHAR(100) | NN | Tỉnh/thành phố |
| 8 | MacDinh | BIT | NN, DF 0 | Địa chỉ mặc định |

Bảng: Bảng SACH – danh mục sách {#bang-sach}
<!-- cot: 6,17,17,24,36 -->
| STT | Thuộc tính | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|---|
| 1 | MaSach | VARCHAR(10) | PK | Mã sách (S001 hoặc mã nội bộ, ISBN) |
| 2 | TenSach | NVARCHAR(200) | NN | Tên sách |
| 3 | TheLoai | NVARCHAR(100) | NN | Thể loại, dùng để lọc |
| 4 | TacGia | NVARCHAR(100) | NN | Tác giả |
| 5 | NhaXuatBan | NVARCHAR(100) | | Nhà xuất bản |
| 6 | GiaBia | DECIMAL(18,0) | NN, CK ≥ 0 | Giá bán (VNĐ) |
| 7 | SoLuongTon | INT | NN, CK ≥ 0, DF 0 | Số lượng tồn, tự cập nhật khi duyệt/hủy đơn |
| 8 | AnhBia | NVARCHAR(500) | | Đường dẫn ảnh bìa |

Bảng: Bảng KHUYEN_MAI – mã khuyến mãi {#bang-khuyen-mai}
<!-- cot: 6,17,17,24,36 -->
| STT | Thuộc tính | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|---|
| 1 | MaKM | VARCHAR(10) | PK | Mã khuyến mãi (KM10) |
| 2 | PhanTramGiam | DECIMAL(5,2) | NN, CK (0; 100] | Phần trăm giảm |
| 3 | NgayHetHan | DATE | NN | Ngày hết hạn |

Bảng: Bảng DON_HANG – đơn hàng {#bang-don-hang}
<!-- cot: 6,17,17,24,36 -->
| STT | Thuộc tính | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|---|
| 1 | MaDon | VARCHAR(10) | PK | Mã đơn (DH001), sinh từ seq_DonHang |
| 2 | MaTK | VARCHAR(10) | NN, FK → NGUOI_DUNG | Người mua đặt đơn |
| 3 | MaKM | VARCHAR(10) | FK → KHUYEN_MAI | Mã khuyến mãi áp dụng (có thể rỗng) |
| 4 | PhanTramGiam | DECIMAL(5,2) | NN, CK [0; 100], DF 0 | % giảm chụp cứng tại thời điểm đặt |
| 5 | NgayDat | DATETIME | NN, DF GETDATE() | Thời điểm đặt |
| 6 | TrangThai | NVARCHAR(20) | NN, CK, DF 'Chờ duyệt' | Chờ duyệt / Đã duyệt / Đã hủy |
| 7 | TenNguoiNhan | NVARCHAR(100) | | Người nhận (chép từ sổ địa chỉ) |
| 8 | SdtNguoiNhan | VARCHAR(15) | | Số điện thoại người nhận |
| 9 | DiaChiGiao | NVARCHAR(500) | | Địa chỉ giao đầy đủ |
| 10 | GhiChu | NVARCHAR(255) | | Ghi chú của khách |
| 11 | PhuongThucTT | NVARCHAR(30) | NN, CK, DF | Thanh toán khi nhận hàng / Chuyển khoản |
| 12 | TrangThaiTT | NVARCHAR(20) | NN, CK, DF 'Chưa thanh toán' | Chưa thanh toán / Đã thanh toán / Chờ hoàn tiền / Đã hoàn tiền |

Bảng: Bảng CHI_TIET_DON_HANG – chi tiết đơn hàng {#bang-ctdh}
<!-- cot: 6,17,17,24,36 -->
| STT | Thuộc tính | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|---|
| 1 | MaDon | VARCHAR(10) | PK, FK → DON_HANG | Mã đơn hàng |
| 2 | MaSach | VARCHAR(10) | PK, FK → SACH | Mã sách được đặt |
| 3 | SoLuong | INT | NN, CK > 0 | Số lượng đặt |
| 4 | DonGiaBan | DECIMAL(18,0) | NN, CK ≥ 0 | Đơn giá tại thời điểm đặt |

Bảng: Bảng HOA_DON – hóa đơn bán hàng {#bang-hoa-don}
<!-- cot: 6,17,17,24,36 -->
| STT | Thuộc tính | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|---|
| 1 | MaHoaDon | VARCHAR(10) | PK | Mã hóa đơn (HD001), sinh từ seq_HoaDon |
| 2 | MaDon | VARCHAR(10) | NN, UQ, FK → DON_HANG | Đơn được lập hóa đơn (quan hệ 1 – 1) |
| 3 | MaNV | VARCHAR(10) | FK → NGUOI_DUNG | Nhân viên lập hóa đơn |
| 4 | TongTien | DECIMAL(18,0) | NN, CK ≥ 0 | Tổng tiền thanh toán |
| 5 | NgayLap | DATETIME | NN, DF GETDATE() | Thời điểm lập hóa đơn |

Bảng: Bảng NHAT_KY_HE_THONG – nhật ký hệ thống {#bang-nhat-ky}
<!-- cot: 6,17,17,24,36 -->
| STT | Thuộc tính | Kiểu dữ liệu | Ràng buộc | Ý nghĩa |
|---|---|---|---|---|
| 1 | MaLog | BIGINT IDENTITY | PK | Mã bản ghi, tự tăng |
| 2 | MaTK | VARCHAR(10) | FK → NGUOI_DUNG | Người thực hiện (rỗng nếu đăng nhập sai tên) |
| 3 | TenDangNhap | VARCHAR(50) | | Tên đăng nhập tại thời điểm ghi |
| 4 | HanhDong | VARCHAR(40) | NN | Mã hành động: LOGIN_SUCCESS, ORDER_APPROVE… |
| 5 | DoiTuong | NVARCHAR(30) | | Tài khoản / Đơn hàng / Hóa đơn / Sách / Khuyến mãi |
| 6 | MaDoiTuong | VARCHAR(20) | | Mã của đối tượng bị tác động |
| 7 | NoiDung | NVARCHAR(500) | | Mô tả thao tác, giá trị cũ → mới |
| 8 | DiaChiIP | VARCHAR(45) | | Địa chỉ IP |
| 9 | ThoiGian | DATETIME | NN, DF GETDATE() | Thời điểm thao tác |

### Ràng buộc toàn vẹn, chỉ mục và sequence

Ngoài khóa chính, khóa ngoại và CHECK đã nêu trong từng bảng, CSDL còn có:

- **Chỉ mục** phục vụ tìm kiếm, tra cứu, thống kê: `IX_SACH_TenSach`, `IX_SACH_TheLoai`, `IX_DIA_CHI_MaTK`, `IX_DON_HANG_MaTK (MaTK, NgayDat DESC)`, `IX_DON_HANG_TrangThai (TrangThai, NgayDat DESC)`, `IX_HOA_DON_NgayLap`, `IX_NHAT_KY_ThoiGian`, `IX_NHAT_KY_MaTK`; chỉ mục lọc `UX_NGUOI_DUNG_CCCD` bảo đảm CCCD không trùng nhưng vẫn cho phép để trống.
- **Sequence** sinh mã: `seq_TaiKhoan`, `seq_DonHang`, `seq_HoaDon`, `seq_DiaChi`; máy chủ lấy số tiếp theo rồi ghép tiền tố (TK, DH, HD, DC).
- **Chuyển trạng thái đơn có điều kiện**: lệnh `UPDATE DON_HANG SET TrangThai = N'Đã duyệt' WHERE MaDon = ? AND TrangThai = N'Chờ duyệt'`; nếu không có dòng nào bị ảnh hưởng nghĩa là đơn đã được người khác xử lý, hệ thống báo xung đột thay vì duyệt hai lần.

### Trigger cập nhật tồn kho

Trigger `trg_DonHang_CapNhatKho` cài đặt quy tắc bắt buộc của đề bài: đơn chuyển từ "Chờ duyệt" sang "Đã duyệt" thì trừ tồn kho (báo lỗi "Không đủ hàng" và hủy thao tác nếu thiếu); đơn chuyển từ "Đã duyệt" sang "Đã hủy" thì cộng lại tồn kho; đơn hủy khi còn "Chờ duyệt" chưa trừ kho nên không hoàn. Máy chủ chỉ đổi trạng thái đơn, không tự cộng/trừ số lượng tồn, nên tồn kho không bao giờ bị trừ hai lần. Ràng buộc `CK_SACH_SoLuongTon CHECK (SoLuongTon >= 0)` là lớp bảo vệ cuối cùng khi hai nhân viên duyệt cùng lúc.

```
CREATE TRIGGER trg_DonHang_CapNhatKho ON DON_HANG AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF NOT UPDATE(TrangThai) RETURN;
    DECLARE @Duyet TABLE (MaSach VARCHAR(10), SL INT);
    DECLARE @Huy   TABLE (MaSach VARCHAR(10), SL INT);
    -- Đơn vừa chuyển Chờ duyệt -> Đã duyệt
    INSERT INTO @Duyet
    SELECT ct.MaSach, SUM(ct.SoLuong)
    FROM inserted i JOIN deleted d ON d.MaDon = i.MaDon
    JOIN CHI_TIET_DON_HANG ct ON ct.MaDon = i.MaDon
    WHERE d.TrangThai = N'Chờ duyệt' AND i.TrangThai = N'Đã duyệt'
    GROUP BY ct.MaSach;
    -- Đơn vừa chuyển Đã duyệt -> Đã hủy (đã trừ kho trước đó)
    INSERT INTO @Huy
    SELECT ct.MaSach, SUM(ct.SoLuong)
    FROM inserted i JOIN deleted d ON d.MaDon = i.MaDon
    JOIN CHI_TIET_DON_HANG ct ON ct.MaDon = i.MaDon
    WHERE d.TrangThai = N'Đã duyệt' AND i.TrangThai = N'Đã hủy'
    GROUP BY ct.MaSach;
    IF EXISTS (SELECT 1 FROM @Duyet x JOIN SACH s ON s.MaSach = x.MaSach
               WHERE s.SoLuongTon < x.SL)
    BEGIN
        RAISERROR(N'Không đủ hàng', 16, 1);
        ROLLBACK TRANSACTION;
        RETURN;
    END
    UPDATE s SET s.SoLuongTon = s.SoLuongTon - x.SL FROM SACH s JOIN @Duyet x ON x.MaSach = s.MaSach;
    UPDATE s SET s.SoLuongTon = s.SoLuongTon + x.SL FROM SACH s JOIN @Huy x ON x.MaSach = s.MaSach;
END;
```

## Thiết kế giao diện

Giao diện được chia thành ba khu vực riêng, mỗi khu vực có bố cục, thanh điều hướng và đường dẫn riêng; người dùng sau khi đăng nhập được chuyển thẳng tới khu vực của vai trò mình, vào sai khu vực sẽ bị chặn ở cả giao diện lẫn máy chủ.

Bảng: Ba khu vực giao diện tách biệt {#bang-khu-vuc}
<!-- cot: 22,20,58 -->
| Khu vực | Đường dẫn | Đặc điểm |
|---|---|---|
| Cửa hàng (Người mua hàng) | `/`, `/books`, `/cart`, `/checkout`, `/my-orders`, `/account` | Thanh menu ngang, tìm kiếm nhanh, giỏ hàng; khách chưa đăng nhập vẫn xem được sách |
| Nhân viên bán hàng | `/staff/*` | Thanh bên trái: Tổng quan, Đơn hàng, Hóa đơn, Quản lý sách, Khuyến mãi, Thống kê |
| Quản trị viên | `/admin/*`, đăng nhập riêng tại `/admin/login` | Thanh bên trái: Tổng quan, Tài khoản & phân quyền, Nhật ký hệ thống; không có chức năng bán hàng |

Các hình dưới đây là ảnh chụp từ phần mềm đang chạy với dữ liệu demo.

### Giao diện người mua hàng

![Trang chủ cửa hàng](anh_giao_dien/s01_trang_chu.png){#gd-trang-chu}

**Trang chủ** giới thiệu cửa hàng với ô tìm kiếm lớn, các thể loại sách, sách mới về và sách giá tốt. Thanh menu phía trên có ô tìm kiếm theo tên, mã sách hoặc tác giả, các mục Tất cả sách, Đơn hàng, Giỏ hàng (kèm số lượng), tên người dùng và nút chuyển chế độ sáng/tối.

![Danh mục sách với bộ lọc khoảng giá](anh_giao_dien/s02_danh_sach_sach.png){#gd-danh-muc}

**Danh mục sách** (chức năng 4.1 – 4.3) hiển thị lưới sách kèm ảnh bìa, giá và tình trạng "Còn n" hoặc "Hết hàng". Bộ lọc bên trái gồm từ khóa, thể loại, khoảng giá (giá tối thiểu – tối đa), chỉ hiện sách còn hàng và cách sắp xếp theo giá hoặc tên. Điều kiện lọc được ghi lên đường dẫn nên tải lại trang không mất bộ lọc. Hình trên lọc sách giá từ 50.000 đ đến 200.000 đ, sắp xếp giá tăng dần.

![Chi tiết sách](anh_giao_dien/s03_chi_tiet_sach.png){#gd-chi-tiet-sach}

**Chi tiết sách** (4.4) hiển thị ảnh bìa, tên, tác giả, nhà xuất bản, thể loại, giá bìa và số lượng còn; khách chọn số lượng (không vượt quá tồn) rồi bấm "Thêm vào giỏ" hoặc "Mua ngay".

![Giỏ hàng](anh_giao_dien/s04_gio_hang.png){#gd-gio-hang}

**Giỏ hàng** (5.1) liệt kê các sách đã chọn, cho phép tăng/giảm số lượng, xóa sách, hiển thị tạm tính và nút "Tiến hành đặt hàng". Giỏ hàng là bản nháp lưu ở trình duyệt; đơn hàng chỉ được tạo khi khách xác nhận đặt hàng.

![Trang thanh toán 3 bước](anh_giao_dien/s05_thanh_toan.png){#gd-thanh-toan}

**Thanh toán** (5.2 – 5.4) gồm ba bước: (1) chọn địa chỉ giao trong sổ địa chỉ (địa chỉ mặc định được chọn sẵn) hoặc "Giao đến địa chỉ khác" để nhập địa chỉ mới và tùy chọn lưu vào sổ; (2) chọn phương thức thanh toán khi nhận hàng (COD) hoặc chuyển khoản ngân hàng; (3) kiểm tra lại sách và ghi chú. Khung bên phải cho nhập mã khuyến mãi, hiển thị tạm tính, chiết khấu, tổng thanh toán và nút "Đặt hàng". Nếu mã hết hạn hoặc sách không đủ hàng, hệ thống báo lỗi cụ thể.

![Danh sách đơn hàng của tôi](anh_giao_dien/s06_don_hang_cua_toi.png){#gd-don-cua-toi}

**Đơn hàng của tôi** (5.5) liệt kê đơn theo các tab trạng thái (Tất cả, Chờ duyệt, Đã duyệt, Đã hủy) với ngày đặt, số cuốn, tổng tiền, trạng thái đơn, trạng thái thanh toán và nút "Hóa đơn" để xem/in lại hóa đơn của các đơn đã lập hóa đơn.

![Chi tiết đơn chuyển khoản kèm mã QR](anh_giao_dien/s07_don_chuyen_khoan_qr.png){#gd-qr}

**Chi tiết đơn hàng** hiển thị thông báo trạng thái, thông tin giao hàng, thanh toán, bảng sách, tổng tiền và nút "Xem / In hóa đơn" (khi đơn đã có hóa đơn). Với đơn chuyển khoản chưa thanh toán, trang hiển thị khung chuyển khoản gồm mã QR, ngân hàng, số tài khoản, chủ tài khoản, số tiền và nội dung chuyển khoản là mã đơn (tài khoản minh họa cho đồ án). Nếu đơn chuyển khoản bị hủy sau khi đã nhận tiền, khung này thông báo trạng thái "Chờ hoàn tiền" / "Đã hoàn tiền" để khách theo dõi. Nút "Hủy đơn hàng" (5.6) chỉ hiện khi đơn còn chờ duyệt và chưa thanh toán.

![Tài khoản – sổ địa chỉ](anh_giao_dien/s08_so_dia_chi.png){#gd-so-dia-chi}

**Tài khoản của tôi** (2.3, 2.4) có ba tab: Thông tin cá nhân (họ tên, giới tính, ngày sinh, CCCD, số điện thoại, email), Sổ địa chỉ (thêm, sửa, xóa, đặt mặc định; tối đa 10 địa chỉ) và Đổi mật khẩu.

![Trang đăng nhập](anh_giao_dien/s09_dang_nhap.png){#gd-dang-nhap}

![Trang đăng ký tài khoản](anh_giao_dien/s10_dang_ky.png){#gd-dang-ky}

**Đăng nhập, đăng ký** (2.1, 2.2): trang chia đôi, bên trái là ảnh bìa sách, bên phải là biểu mẫu. Đăng ký chỉ tạo tài khoản người mua hàng. Sau khi đăng nhập, người mua về cửa hàng, nhân viên vào thẳng khu vực nhân viên. Sai mật khẩu hoặc tài khoản bị khóa đều có thông báo rõ ràng.

### Giao diện nhân viên bán hàng

![Tổng quan của nhân viên bán hàng](anh_giao_dien/n01_tong_quan_nhan_vien.png){#gd-nv-tong-quan}

**Tổng quan** hiển thị các thẻ số liệu (doanh thu, số hóa đơn, số đơn chờ duyệt, đã duyệt, đã hủy), danh sách đơn chờ duyệt cũ nhất cần xử lý và danh sách sách sắp hết hàng.

![Quản lý sách](anh_giao_dien/n02_quan_ly_sach.png){#gd-quan-ly-sach}

![Hộp thoại thêm sách mới](anh_giao_dien/n03_them_sach.png){#gd-them-sach}

**Quản lý sách** (3.1 – 3.3): bảng sách có ô tìm kiếm, lọc theo thể loại, cột tồn kho được tô màu khi sắp hết; mỗi dòng có nút Sửa, Xóa. Nút "+ Thêm sách" mở hộp thoại nhập mã sách, tên, thể loại, tác giả, nhà xuất bản, giá bìa, số lượng tồn và đường dẫn ảnh bìa (có xem trước). Xóa sách đã có trong đơn hàng sẽ bị từ chối kèm thông báo.

![Quản lý đơn hàng](anh_giao_dien/n04_quan_ly_don_hang.png){#gd-quan-ly-don}

**Quản lý đơn hàng** (6.1 – 6.5): các tab trạng thái (cùng nút lọc nhanh "Chờ hoàn tiền"), ô tìm theo mã đơn/khách hàng và khoảng ngày. Mỗi dòng hiển thị phương thức và trạng thái thanh toán; nút thao tác thay đổi theo tình huống: đơn COD chờ duyệt có "Duyệt", "Hủy"; đơn chuyển khoản chưa nhận tiền có "Xác nhận đã nhận tiền" (chưa được duyệt); đơn đã duyệt chưa có hóa đơn có "Lập hóa đơn"; đơn đã hủy ở trạng thái chờ hoàn tiền có "Xác nhận đã hoàn tiền".

![Chi tiết đơn hàng thiếu hàng (DH003)](anh_giao_dien/n05_chi_tiet_don_thieu_hang.png){#gd-thieu-hang}

**Chi tiết đơn ở phía nhân viên** hiển thị bảng sách kèm cột tồn kho hiện tại. Với đơn mẫu DH003 (đặt 10 cuốn Clean Code trong khi tồn chỉ còn 5), dòng sách thiếu được tô đỏ và trang cảnh báo "Không đủ hàng"; nếu nhân viên vẫn bấm duyệt, hệ thống từ chối và giữ nguyên trạng thái đơn.

![Lập hóa đơn bán hàng](anh_giao_dien/n06_lap_hoa_don.png){#gd-lap-hoa-don}

**Lập hóa đơn** (7.1): hiển thị tạm tính, chiết khấu, tổng thanh toán và phương thức thanh toán. Với đơn chuyển khoản đã nhận tiền, nhân viên bấm "Lưu & in hóa đơn" để in kẹp theo gói sách; với đơn COD, sau khi giao hàng thành công và thu đủ tiền mặt, nhân viên bấm "Xác nhận đã thu COD & lập hóa đơn" để chốt thanh toán và ghi nhận doanh thu.

![Tra cứu hóa đơn theo khoảng thời gian](anh_giao_dien/n07_tra_cuu_hoa_don.png){#gd-tra-cuu-hoa-don}

**Tra cứu hóa đơn** (7.3): chọn từ ngày – đến ngày tùy ý, tìm theo mã hóa đơn, mã đơn hoặc khách hàng; hiển thị cột Người lập hóa đơn, dòng tổng cộng cho biết tổng tiền các hóa đơn tìm được; mỗi dòng có nút xem/in lại.

![Xem và in hóa đơn](anh_giao_dien/n08_xem_in_hoa_don.png){#gd-in-hoa-don}

**In hóa đơn** (7.2): mẫu hóa đơn gồm tên nhà sách, mã hóa đơn, mã đơn, ngày lập, tài khoản khách, nhân viên lập, người nhận và địa chỉ giao, phương thức thanh toán, bảng chi tiết sách, tạm tính, chiết khấu và tổng thanh toán. Khi bấm "In hóa đơn", trang chỉ in phần hóa đơn (ẩn thanh menu) theo khổ giấy nhỏ.

![Quản lý mã khuyến mãi](anh_giao_dien/n09_khuyen_mai.png){#gd-khuyen-mai}

**Mã khuyến mãi** (3.4 – 3.6): bảng mã với phần trăm giảm, ngày hết hạn và trạng thái "Còn hạn"/"Hết hạn"; thêm, sửa, xóa mã qua hộp thoại.

![Thống kê – báo cáo](anh_giao_dien/n10_bao_cao_thong_ke.png){#gd-thong-ke}

**Thống kê – báo cáo** (8.1 – 8.3): chọn khoảng thời gian (có nút nhanh Tháng này, 30 ngày, Năm nay); các thẻ số liệu; biểu đồ cột doanh thu theo ngày hoặc theo tháng; bảng top 5 sách bán chạy (tính đồng bộ trên các đơn đã lập hóa đơn, hiển thị số lượng bán và giá trị bán trước chiết khấu) và danh sách sách sắp hết hàng.

### Giao diện quản trị viên

Giao diện quản trị **tách biệt hoàn toàn** với giao diện bán hàng: có trang đăng nhập riêng, bố cục riêng, chỉ chứa chức năng quản trị; tài khoản không phải Admin đăng nhập ở đây sẽ bị từ chối.

![Trang đăng nhập riêng của quản trị viên](anh_giao_dien/a01_dang_nhap_admin.png){#gd-admin-dang-nhap}

![Tổng quan hệ thống của quản trị viên](anh_giao_dien/a02_tong_quan_admin.png){#gd-admin-tong-quan}

**Tổng quan hệ thống** (1.7): số tài khoản theo vai trò, số tài khoản bị khóa, số hoạt động hôm nay, số lần đăng nhập thất bại hôm nay (cảnh báo khi từ 5 lần trở lên) và 10 hoạt động gần nhất, tự làm mới sau 30 giây.

![Quản lý tài khoản và phân quyền](anh_giao_dien/a03_quan_ly_tai_khoan.png){#gd-admin-tai-khoan}

**Tài khoản & phân quyền** (1.1 – 1.6): bảng tài khoản với mã, tên đăng nhập, họ tên, liên hệ, vai trò, trạng thái; tìm kiếm và lọc theo vai trò, trạng thái. Nút "+ Thêm tài khoản" tạo tài khoản mới; mỗi dòng có các thao tác sửa/phân quyền, đặt lại mật khẩu, khóa hoặc mở khóa (có hộp thoại xác nhận). Hệ thống không cho Admin tự khóa hay tự đổi vai trò của mình, và không cho khóa Admin hoạt động cuối cùng.

![Nhật ký hệ thống](anh_giao_dien/a04_nhat_ky_he_thong.png){#gd-admin-nhat-ky}

**Nhật ký hệ thống** (1.7): bảng nhật ký gồm thời gian, người thực hiện, hành động (tô màu theo nhóm), đối tượng, nội dung và địa chỉ IP; lọc theo từ khóa, loại hành động, khoảng ngày. Trang chỉ cho xem, không có nút sửa hay xóa. Nhờ nhật ký, Admin biết được nhân viên nào đã duyệt, hủy đơn hay lập hóa đơn, và phát hiện các lần đăng nhập sai mật khẩu hoặc đăng nhập bằng tài khoản đã khóa.

## Phân quyền

Bảng: Ma trận phân quyền theo vai trò {#bang-phan-quyen}
<!-- cot: 46,13,14,14,13 -->
| Nhóm chức năng | Khách chưa đăng nhập | Người mua hàng | Nhân viên bán hàng | Quản trị viên |
|---|---|---|---|---|
| Đăng nhập, đăng ký | ✔ | | | |
| Xem, tìm kiếm, lọc sách | ✔ | ✔ | ✔ | |
| Hồ sơ cá nhân, đổi mật khẩu | | ✔ | ✔ | ✔ |
| Sổ địa chỉ, đặt hàng, theo dõi – xem hóa đơn và tự hủy đơn | | ✔ | | |
| Thêm, sửa, xóa sách và mã khuyến mãi | | | ✔ | |
| Xác nhận tiền, duyệt, hủy đơn, xác nhận hoàn tiền; lập, in, tra cứu hóa đơn; thống kê | | | ✔ | |
| Quản lý tài khoản, phân quyền, khóa/mở khóa | | | | ✔ |
| Xem tổng quan, nhật ký hệ thống | | | | ✔ |
