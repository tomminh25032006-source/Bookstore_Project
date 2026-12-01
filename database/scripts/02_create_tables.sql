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
