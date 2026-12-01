-- =======================================================
-- SCRIPT GỘP – sinh từ database/scripts/01..06 (chạy 1 lần trên SSMS)
-- Muốn sửa, hãy sửa file trong scripts/ rồi gộp lại.
-- CSDL đã tạo bằng bản cũ: chạy scripts/08_upgrade_v2.sql, 09_upgrade_v3.sql, 10_upgrade_v4.sql rồi 11_upgrade_v5.sql thay vì file này.
-- =======================================================

-- =======================================================
-- ĐỒ ÁN PTTKHTTT - QUẢN LÝ CỬA HÀNG BÁN SÁCH
-- 01. TẠO CƠ SỞ DỮ LIỆU
-- =======================================================
IF DB_ID(N'SellingBookManagement') IS NULL
    CREATE DATABASE SellingBookManagement;
GO
USE SellingBookManagement;
SET QUOTED_IDENTIFIER ON;   -- bắt buộc với chỉ mục lọc UX_NGUOI_DUNG_CCCD (sqlcmd mặc định OFF)
GO

-- =======================================================
-- 02. TẠO CÁC BẢNG (TABLES) – 8 bảng
-- =======================================================
USE SellingBookManagement;
GO

-- Bảng NGUOI_DUNG
-- TrangThaiTK: tài khoản không bị xóa hẳn mà chỉ khóa, để giữ lịch sử đơn hàng / hóa đơn
CREATE TABLE NGUOI_DUNG (
    MaTK         VARCHAR(10)   NOT NULL,
    TenDangNhap  VARCHAR(50)   NOT NULL,
    MatKhau      VARCHAR(255)  NOT NULL,   -- chuỗi băm BCrypt
    VaiTro       NVARCHAR(30)  NOT NULL,
    TrangThaiTK  NVARCHAR(20)  NOT NULL CONSTRAINT DF_NGUOI_DUNG_TrangThaiTK DEFAULT N'Hoạt động',
    HoTen        NVARCHAR(100) NULL,
    SoDienThoai  VARCHAR(15)   NULL,
    Email        VARCHAR(100)  NULL,
    GioiTinh     NVARCHAR(10)  NULL,
    NgaySinh     DATE          NULL,
    CCCD         VARCHAR(12)   NULL,      -- Căn cước công dân 12 số, không trùng (xem chỉ mục UX_NGUOI_DUNG_CCCD)
    CONSTRAINT PK_NGUOI_DUNG PRIMARY KEY (MaTK),
    CONSTRAINT UQ_NGUOI_DUNG_TenDangNhap UNIQUE (TenDangNhap),
    CONSTRAINT CK_NGUOI_DUNG_VaiTro CHECK (VaiTro IN (N'Admin', N'Nhân viên bán hàng', N'Người mua hàng')),
    CONSTRAINT CK_NGUOI_DUNG_TrangThaiTK CHECK (TrangThaiTK IN (N'Hoạt động', N'Đã khóa')),
    CONSTRAINT CK_NGUOI_DUNG_GioiTinh CHECK (GioiTinh IN (N'Nam', N'Nữ', N'Khác')),
    CONSTRAINT CK_NGUOI_DUNG_CCCD CHECK (CCCD NOT LIKE '%[^0-9]%' AND LEN(CCCD) = 12)
);

-- Bảng DIA_CHI – sổ địa chỉ giao hàng của người mua (đơn vị hành chính 2 cấp: Tỉnh/Thành – Phường/Xã)
CREATE TABLE DIA_CHI (
    MaDC          VARCHAR(10)   NOT NULL,
    MaTK          VARCHAR(10)   NOT NULL,
    TenNguoiNhan  NVARCHAR(100) NOT NULL,
    SoDienThoai   VARCHAR(15)   NOT NULL,
    DiaChiCuThe   NVARCHAR(255) NOT NULL,   -- số nhà, tên đường
    PhuongXa      NVARCHAR(100) NOT NULL,
    TinhThanh     NVARCHAR(100) NOT NULL,
    MacDinh       BIT           NOT NULL CONSTRAINT DF_DIA_CHI_MacDinh DEFAULT 0,
    CONSTRAINT PK_DIA_CHI PRIMARY KEY (MaDC),
    CONSTRAINT FK_DIA_CHI_NGUOI_DUNG FOREIGN KEY (MaTK) REFERENCES NGUOI_DUNG(MaTK) ON DELETE CASCADE
);

-- Bảng SACH
CREATE TABLE SACH (
    MaSach      VARCHAR(10)   NOT NULL,
    TenSach     NVARCHAR(200) NOT NULL,
    TheLoai     NVARCHAR(100) NOT NULL,
    TacGia      NVARCHAR(100) NOT NULL,
    NhaXuatBan  NVARCHAR(100) NULL,
    GiaBia      DECIMAL(18,0) NOT NULL,
    SoLuongTon  INT           NOT NULL CONSTRAINT DF_SACH_SoLuongTon DEFAULT 0,
    AnhBia      NVARCHAR(500) NULL,       -- đường dẫn ảnh bìa (/covers/S001.jpg hoặc URL)
    CONSTRAINT PK_SACH PRIMARY KEY (MaSach),
    CONSTRAINT CK_SACH_GiaBia CHECK (GiaBia >= 0),
    CONSTRAINT CK_SACH_SoLuongTon CHECK (SoLuongTon >= 0)
);

-- Bảng KHUYEN_MAI
CREATE TABLE KHUYEN_MAI (
    MaKM          VARCHAR(10)  NOT NULL,
    PhanTramGiam  DECIMAL(5,2) NOT NULL,
    NgayHetHan    DATE         NOT NULL,
    CONSTRAINT PK_KHUYEN_MAI PRIMARY KEY (MaKM),
    CONSTRAINT CK_KHUYEN_MAI_PhanTram CHECK (PhanTramGiam > 0 AND PhanTramGiam <= 100)
);

-- Bảng DON_HANG
-- Thông tin giao hàng và % giảm giá được CHÉP tại thời điểm đặt (sửa sổ địa chỉ / sửa mã KM sau này không làm đổi đơn cũ)
CREATE TABLE DON_HANG (
    MaDon         VARCHAR(10)   NOT NULL,
    MaTK          VARCHAR(10)   NOT NULL,
    MaKM          VARCHAR(10)   NULL,
    PhanTramGiam  DECIMAL(5,2)  NOT NULL CONSTRAINT DF_DON_HANG_PhanTramGiam DEFAULT 0,
    NgayDat       DATETIME      NOT NULL CONSTRAINT DF_DON_HANG_NgayDat DEFAULT GETDATE(),
    TrangThai     NVARCHAR(20)  NOT NULL CONSTRAINT DF_DON_HANG_TrangThai DEFAULT N'Chờ duyệt',
    TenNguoiNhan  NVARCHAR(100) NULL,
    SdtNguoiNhan  VARCHAR(15)   NULL,
    DiaChiGiao    NVARCHAR(500) NULL,
    GhiChu        NVARCHAR(255) NULL,
    LyDoHuy       NVARCHAR(255) NULL,
    PhuongThucTT  NVARCHAR(30)  NOT NULL CONSTRAINT DF_DON_HANG_PhuongThucTT DEFAULT N'Thanh toán khi nhận hàng',
    TrangThaiTT   NVARCHAR(20)  NOT NULL CONSTRAINT DF_DON_HANG_TrangThaiTT DEFAULT N'Chưa thanh toán',
    CONSTRAINT PK_DON_HANG PRIMARY KEY (MaDon),
    CONSTRAINT FK_DON_HANG_NGUOI_DUNG FOREIGN KEY (MaTK) REFERENCES NGUOI_DUNG(MaTK),
    CONSTRAINT FK_DON_HANG_KHUYEN_MAI FOREIGN KEY (MaKM) REFERENCES KHUYEN_MAI(MaKM),
    CONSTRAINT CK_DON_HANG_PhanTramGiam CHECK (PhanTramGiam >= 0 AND PhanTramGiam <= 100),
    CONSTRAINT CK_DON_HANG_TrangThai CHECK (TrangThai IN (N'Chờ duyệt', N'Đã duyệt', N'Đang giao', N'Hoàn thành', N'Đã hủy')),
    CONSTRAINT CK_DON_HANG_PhuongThucTT CHECK (PhuongThucTT IN (N'Thanh toán khi nhận hàng', N'Chuyển khoản')),
    CONSTRAINT CK_DON_HANG_TrangThaiTT CHECK (TrangThaiTT IN (N'Chưa thanh toán', N'Đã thanh toán', N'Chờ hoàn tiền', N'Đã hoàn tiền'))
);

-- Bảng CHI_TIET_DON_HANG
CREATE TABLE CHI_TIET_DON_HANG (
    MaDon      VARCHAR(10)   NOT NULL,
    MaSach     VARCHAR(10)   NOT NULL,
    SoLuong    INT           NOT NULL,
    DonGiaBan  DECIMAL(18,0) NOT NULL,
    CONSTRAINT PK_CTDH PRIMARY KEY (MaDon, MaSach),
    CONSTRAINT FK_CTDH_DON_HANG FOREIGN KEY (MaDon) REFERENCES DON_HANG(MaDon) ON DELETE CASCADE,
    CONSTRAINT FK_CTDH_SACH FOREIGN KEY (MaSach) REFERENCES SACH(MaSach),
    CONSTRAINT CK_CTDH_SoLuong CHECK (SoLuong > 0),
    CONSTRAINT CK_CTDH_DonGiaBan CHECK (DonGiaBan >= 0)
);

-- Bảng HOA_DON
CREATE TABLE HOA_DON (
    MaHoaDon  VARCHAR(10)   NOT NULL,
    MaDon     VARCHAR(10)   NOT NULL,
    MaNV      VARCHAR(10)   NULL,
    TongTien  DECIMAL(18,0) NOT NULL,
    NgayLap   DATETIME      NOT NULL CONSTRAINT DF_HOA_DON_NgayLap DEFAULT GETDATE(),
    CONSTRAINT PK_HOA_DON PRIMARY KEY (MaHoaDon),
    CONSTRAINT UQ_HOA_DON_MaDon UNIQUE (MaDon),
    CONSTRAINT FK_HOA_DON_DON_HANG FOREIGN KEY (MaDon) REFERENCES DON_HANG(MaDon),
    CONSTRAINT FK_HOA_DON_NHAN_VIEN FOREIGN KEY (MaNV) REFERENCES NGUOI_DUNG(MaTK),
    CONSTRAINT CK_HOA_DON_TongTien CHECK (TongTien >= 0)
);

-- Bảng NHAT_KY_HE_THONG – nhật ký thao tác, chỉ thêm mới, không sửa / xóa
-- MaTK NULL khi đăng nhập thất bại với tên đăng nhập không tồn tại
CREATE TABLE NHAT_KY_HE_THONG (
    MaLog        BIGINT IDENTITY(1,1) NOT NULL,
    MaTK         VARCHAR(10)   NULL,
    TenDangNhap  VARCHAR(50)   NULL,
    HanhDong     VARCHAR(40)   NOT NULL,   -- mã hành động: LOGIN_SUCCESS, ORDER_APPROVE...
    DoiTuong     NVARCHAR(30)  NULL,       -- Tài khoản / Đơn hàng / Hóa đơn / Sách / Khuyến mãi
    MaDoiTuong   VARCHAR(20)   NULL,
    NoiDung      NVARCHAR(500) NULL,
    DiaChiIP     VARCHAR(45)   NULL,
    ThoiGian     DATETIME      NOT NULL CONSTRAINT DF_NHAT_KY_ThoiGian DEFAULT GETDATE(),
    CONSTRAINT PK_NHAT_KY_HE_THONG PRIMARY KEY (MaLog),
    CONSTRAINT FK_NHAT_KY_NGUOI_DUNG FOREIGN KEY (MaTK) REFERENCES NGUOI_DUNG(MaTK)
);
GO

-- =======================================================
-- 03. SEQUENCE SINH MÃ TỰ ĐỘNG
-- Backend lấy NEXT VALUE FOR rồi ghép tiền tố: TK006, DH006, HD003, DC004...
-- START WITH = số tiếp theo sau dữ liệu mẫu ở 06_seed_data.sql
-- =======================================================
USE SellingBookManagement;
GO

CREATE SEQUENCE seq_TaiKhoan AS INT START WITH 6 INCREMENT BY 1;
CREATE SEQUENCE seq_DonHang  AS INT START WITH 6 INCREMENT BY 1;
CREATE SEQUENCE seq_HoaDon   AS INT START WITH 3 INCREMENT BY 1;
CREATE SEQUENCE seq_DiaChi   AS INT START WITH 4 INCREMENT BY 1;
GO

-- =======================================================
-- 04. TRIGGER CẬP NHẬT TỒN KHO
-- Chờ duyệt -> Đã duyệt            : trừ kho (báo lỗi 'Không đủ hàng' nếu thiếu)
-- Đã duyệt / Đang giao -> Đã hủy    : hoàn kho (hủy khi đóng gói hoặc giao thất bại)
-- Chờ duyệt -> Đã hủy               : chưa trừ kho nên không đổi
-- Đã duyệt -> Đang giao -> Hoàn thành: không đổi kho
-- Backend KHÔNG tự cộng/trừ SoLuongTon, chỉ đổi DON_HANG.TrangThai.
-- =======================================================
USE SellingBookManagement;
GO

CREATE TRIGGER trg_DonHang_CapNhatKho
ON DON_HANG
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT UPDATE(TrangThai) RETURN;

    DECLARE @Duyet TABLE (MaSach VARCHAR(10), SL INT);
    DECLARE @Huy   TABLE (MaSach VARCHAR(10), SL INT);

    -- Các đơn vừa chuyển Chờ duyệt -> Đã duyệt
    INSERT INTO @Duyet
    SELECT ct.MaSach, SUM(ct.SoLuong)
    FROM inserted i
    JOIN deleted d ON d.MaDon = i.MaDon
    JOIN CHI_TIET_DON_HANG ct ON ct.MaDon = i.MaDon
    WHERE d.TrangThai = N'Chờ duyệt' AND i.TrangThai = N'Đã duyệt'
    GROUP BY ct.MaSach;

    -- Các đơn vừa chuyển Đã duyệt / Đang giao -> Đã hủy (đã trừ kho trước đó)
    INSERT INTO @Huy
    SELECT ct.MaSach, SUM(ct.SoLuong)
    FROM inserted i
    JOIN deleted d ON d.MaDon = i.MaDon
    JOIN CHI_TIET_DON_HANG ct ON ct.MaDon = i.MaDon
    WHERE d.TrangThai IN (N'Đã duyệt', N'Đang giao') AND i.TrangThai = N'Đã hủy'
    GROUP BY ct.MaSach;

    -- Kiểm tra tồn kho trước khi duyệt
    IF EXISTS (SELECT 1 FROM @Duyet x JOIN SACH s ON s.MaSach = x.MaSach
               WHERE s.SoLuongTon < x.SL)
    BEGIN
        RAISERROR(N'Không đủ hàng', 16, 1);
        ROLLBACK TRANSACTION;
        RETURN;
    END

    UPDATE s SET s.SoLuongTon = s.SoLuongTon - x.SL
    FROM SACH s JOIN @Duyet x ON x.MaSach = s.MaSach;

    UPDATE s SET s.SoLuongTon = s.SoLuongTon + x.SL
    FROM SACH s JOIN @Huy x ON x.MaSach = s.MaSach;
END;
GO

-- =======================================================
-- 05. INDEX PHỤC VỤ TÌM KIẾM / TRA CỨU / THỐNG KÊ
-- =======================================================
USE SellingBookManagement;
GO

CREATE INDEX IX_SACH_TenSach        ON SACH (TenSach);
CREATE INDEX IX_SACH_TheLoai        ON SACH (TheLoai);
CREATE INDEX IX_DIA_CHI_MaTK        ON DIA_CHI (MaTK);
-- CCCD không trùng nhưng được phép để trống (nhiều NULL)
CREATE UNIQUE INDEX UX_NGUOI_DUNG_CCCD ON NGUOI_DUNG (CCCD) WHERE CCCD IS NOT NULL;
CREATE INDEX IX_DON_HANG_MaTK       ON DON_HANG (MaTK, NgayDat DESC);
CREATE INDEX IX_DON_HANG_TrangThai  ON DON_HANG (TrangThai, NgayDat DESC);
CREATE INDEX IX_HOA_DON_NgayLap     ON HOA_DON (NgayLap);
CREATE INDEX IX_NHAT_KY_ThoiGian    ON NHAT_KY_HE_THONG (ThoiGian DESC);
CREATE INDEX IX_NHAT_KY_MaTK        ON NHAT_KY_HE_THONG (MaTK, ThoiGian DESC);
GO

-- =======================================================
-- 06. DỮ LIỆU MẪU
-- Mật khẩu của mọi tài khoản mẫu là: 123456 (băm BCrypt, cost 10)
-- =======================================================
USE SellingBookManagement;
GO

INSERT INTO NGUOI_DUNG (MaTK, TenDangNhap, MatKhau, VaiTro, TrangThaiTK, HoTen, SoDienThoai, Email) VALUES
('TK001', 'admin',   '$2a$10$hLJfcUXUsVcOTpf2ZhgEkOxs4fHkrCDSLUywfW8NSmtGHqr7L5T9C', N'Admin',              N'Hoạt động', N'Quản trị viên',   '0900000001', 'admin@sellingbook.vn'),
('TK002', 'nv01',    '$2a$10$hLJfcUXUsVcOTpf2ZhgEkOxs4fHkrCDSLUywfW8NSmtGHqr7L5T9C', N'Nhân viên bán hàng', N'Hoạt động', N'Trần Thu Hà',     '0900000002', 'nv01@sellingbook.vn'),
('TK003', 'khach01', '$2a$10$hLJfcUXUsVcOTpf2ZhgEkOxs4fHkrCDSLUywfW8NSmtGHqr7L5T9C', N'Người mua hàng',     N'Hoạt động', N'Nguyễn Văn An',   '0912345678', 'an.nguyen@gmail.com'),
('TK004', 'khach02', '$2a$10$hLJfcUXUsVcOTpf2ZhgEkOxs4fHkrCDSLUywfW8NSmtGHqr7L5T9C', N'Người mua hàng',     N'Hoạt động', N'Lê Thị Bình',     '0987654321', 'binh.le@gmail.com'),
('TK005', 'khach03', '$2a$10$hLJfcUXUsVcOTpf2ZhgEkOxs4fHkrCDSLUywfW8NSmtGHqr7L5T9C', N'Người mua hàng',     N'Đã khóa',   N'Phạm Minh Châu',  '0933333333', NULL);

INSERT INTO DIA_CHI (MaDC, MaTK, TenNguoiNhan, SoDienThoai, DiaChiCuThe, PhuongXa, TinhThanh, MacDinh) VALUES
('DC001', 'TK003', N'Nguyễn Văn An', '0912345678', N'273 An Dương Vương',    N'Phường Chợ Quán', N'TP. Hồ Chí Minh', 1),
('DC002', 'TK003', N'Nguyễn Văn An', '0912345678', N'12 Nguyễn Văn Bảo',     N'Phường Hạnh Thông', N'TP. Hồ Chí Minh', 0),
('DC003', 'TK004', N'Lê Thị Bình',   '0987654321', N'45 Trần Phú',           N'Phường Hải Châu', N'TP. Đà Nẵng', 1);

-- Ảnh bìa nằm ở frontend/public/covers (tải từ Open Library – covers.openlibrary.org)
INSERT INTO SACH (MaSach, TenSach, TheLoai, TacGia, NhaXuatBan, GiaBia, SoLuongTon, AnhBia) VALUES
('S001', N'Đắc Nhân Tâm', N'Kỹ năng sống', N'Dale Carnegie', N'NXB Tổng hợp TP.HCM', 86000, 50, '/covers/S001.jpg'),
('S002', N'Nhà Giả Kim', N'Tiểu thuyết', N'Paulo Coelho', N'NXB Hội Nhà văn', 79000, 40, '/covers/S002.jpg'),
('S003', N'Dế Mèn Phiêu Lưu Ký', N'Thiếu nhi', N'Tô Hoài', N'NXB Kim Đồng', 45000, 60, '/covers/S003.jpg'),
('S004', N'Cho Tôi Xin Một Vé Đi Tuổi Thơ', N'Văn học', N'Nguyễn Nhật Ánh', N'NXB Trẻ', 75000, 30, '/covers/S004.jpg'),
('S005', N'Sapiens: Lược Sử Loài Người', N'Lịch sử', N'Yuval Noah Harari', N'NXB Thế Giới', 189000, 25, '/covers/S005.jpg'),
('S006', N'Clean Code', N'Công nghệ thông tin', N'Robert C. Martin', N'Prentice Hall', 450000, 5, '/covers/S006.jpg'),
('S007', N'Tôi Thấy Hoa Vàng Trên Cỏ Xanh', N'Văn học', N'Nguyễn Nhật Ánh', N'NXB Trẻ', 125000, 35, '/covers/S007.jpg'),
('S008', N'Mắt Biếc', N'Văn học', N'Nguyễn Nhật Ánh', N'NXB Trẻ', 110000, 20, '/covers/S008.jpg'),
('S009', N'Harry Potter và Hòn Đá Phù Thủy', N'Tiểu thuyết', N'J.K. Rowling', N'NXB Trẻ', 150000, 15, '/covers/S009.jpg'),
('S010', N'Lược Sử Thời Gian', N'Khoa học', N'Stephen Hawking', N'NXB Trẻ', 115000, 12, '/covers/S010.jpg'),
('S011', N'Thám Tử Lừng Danh Conan - Tập 1', N'Thiếu nhi', N'Gosho Aoyama', N'NXB Kim Đồng', 25000, 100, '/covers/S011.jpg'),
('S012', N'The Pragmatic Programmer', N'Công nghệ thông tin', N'Andrew Hunt, David Thomas', N'Addison-Wesley', 520000, 3, '/covers/S012.jpg');

INSERT INTO KHUYEN_MAI (MaKM, PhanTramGiam, NgayHetHan) VALUES
('KM10', 10, '2026-12-31'),
('KM20', 20, '2026-06-30'),   -- mã đã hết hạn (dùng để demo báo lỗi)
('KM15', 15, '2027-03-31');

-- Đơn hàng ban đầu đều ở trạng thái Chờ duyệt
INSERT INTO DON_HANG (MaDon, MaTK, MaKM, PhanTramGiam, NgayDat, TrangThai, TenNguoiNhan, SdtNguoiNhan, DiaChiGiao, GhiChu, PhuongThucTT, TrangThaiTT) VALUES
('DH001', 'TK003', NULL,   0,  '2026-10-01 09:15', N'Chờ duyệt', N'Nguyễn Văn An', '0912345678', N'273 An Dương Vương, Phường Chợ Quán, TP. Hồ Chí Minh', NULL,                         N'Thanh toán khi nhận hàng', N'Chưa thanh toán'),
('DH002', 'TK003', 'KM10', 10, '2026-10-02 14:30', N'Chờ duyệt', N'Nguyễn Văn An', '0912345678', N'12 Nguyễn Văn Bảo, Phường Hạnh Thông, TP. Hồ Chí Minh', N'Giao giờ hành chính', N'Thanh toán khi nhận hàng', N'Chưa thanh toán'),
('DH003', 'TK004', NULL,   0,  '2026-10-03 10:05', N'Chờ duyệt', N'Lê Thị Bình',   '0987654321', N'45 Trần Phú, Phường Hải Châu, TP. Đà Nẵng',            NULL,                         N'Thanh toán khi nhận hàng', N'Chưa thanh toán'),
('DH004', 'TK004', NULL,   0,  '2026-10-04 16:45', N'Chờ duyệt', N'Lê Thị Bình',   '0987654321', N'45 Trần Phú, Phường Hải Châu, TP. Đà Nẵng',            NULL,                         N'Thanh toán khi nhận hàng', N'Chưa thanh toán'),
('DH005', 'TK004', NULL,   0,  '2026-10-05 20:10', N'Chờ duyệt', N'Lê Thị Bình',   '0987654321', N'45 Trần Phú, Phường Hải Châu, TP. Đà Nẵng',            NULL,                         N'Chuyển khoản',             N'Chưa thanh toán');

INSERT INTO CHI_TIET_DON_HANG (MaDon, MaSach, SoLuong, DonGiaBan) VALUES
('DH001', 'S001', 2, 86000),  ('DH001', 'S003', 1, 45000),
('DH002', 'S002', 1, 79000),  ('DH002', 'S005', 1, 189000),
('DH003', 'S006', 10, 450000),
('DH004', 'S004', 3, 75000),
('DH005', 'S008', 1, 110000);
GO

-- Duyệt DH001, DH002, DH004 -> trigger trừ kho
UPDATE DON_HANG SET TrangThai = N'Đã duyệt' WHERE MaDon IN ('DH001', 'DH002', 'DH004');
-- Hủy DH004 (đã duyệt) -> trigger hoàn kho
UPDATE DON_HANG SET TrangThai = N'Đã hủy', LyDoHuy = N'Khách yêu cầu hủy' WHERE MaDon = 'DH004';
-- DH003 giữ "Chờ duyệt" để demo lỗi "Không đủ hàng"
-- DH005 (chuyển khoản, chưa nhận tiền) để demo "Xác nhận đã nhận tiền" rồi mới duyệt
GO

-- DH001, DH002: bàn giao vận chuyển rồi giao thành công (không đổi kho)
UPDATE DON_HANG SET TrangThai = N'Đang giao' WHERE MaDon IN ('DH001', 'DH002');
GO

-- Giao thành công: lập hóa đơn, thu tiền COD, đơn hoàn thành (nhân viên nv01 = TK002 lập)
-- DH001: 2*86000 + 45000 = 217000 | DH002: (79000 + 189000) * 90% = 241200
INSERT INTO HOA_DON (MaHoaDon, MaDon, MaNV, TongTien, NgayLap) VALUES
('HD001', 'DH001', 'TK002', 217000, '2026-10-01 09:40'),
('HD002', 'DH002', 'TK002', 241200, '2026-10-02 15:00');
UPDATE DON_HANG SET TrangThai = N'Hoàn thành', TrangThaiTT = N'Đã thanh toán' WHERE MaDon IN ('DH001', 'DH002');
GO

