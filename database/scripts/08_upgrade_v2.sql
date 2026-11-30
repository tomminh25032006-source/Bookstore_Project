-- =======================================================
-- 08. NÂNG CẤP CSDL ĐÃ TẠO BẰNG BẢN CŨ (không mất dữ liệu)
-- Dùng khi máy đã chạy bookstore_db.sql bản trước. CSDL tạo mới thì KHÔNG cần chạy file này.
-- Bổ sung: ảnh bìa, hồ sơ người dùng, sổ địa chỉ, giao hàng + thanh toán, nhật ký hệ thống.
-- Chạy lại nhiều lần vẫn an toàn.
-- =======================================================
USE SellingBookManagement;
GO

-- ---------- Cột mới ----------
IF COL_LENGTH('SACH', 'AnhBia') IS NULL
    ALTER TABLE SACH ADD AnhBia NVARCHAR(500) NULL;
IF COL_LENGTH('NGUOI_DUNG', 'HoTen') IS NULL
    ALTER TABLE NGUOI_DUNG ADD HoTen NVARCHAR(100) NULL, SoDienThoai VARCHAR(15) NULL, Email VARCHAR(100) NULL;
IF COL_LENGTH('DON_HANG', 'TenNguoiNhan') IS NULL
    ALTER TABLE DON_HANG ADD
        TenNguoiNhan  NVARCHAR(100) NULL,
        SdtNguoiNhan  VARCHAR(15)   NULL,
        DiaChiGiao    NVARCHAR(500) NULL,
        GhiChu        NVARCHAR(255) NULL,
        PhuongThucTT  NVARCHAR(30)  NOT NULL CONSTRAINT DF_DON_HANG_PhuongThucTT DEFAULT N'Thanh toán khi nhận hàng',
        TrangThaiTT   NVARCHAR(20)  NOT NULL CONSTRAINT DF_DON_HANG_TrangThaiTT DEFAULT N'Chưa thanh toán';
GO

IF OBJECT_ID('CK_DON_HANG_PhuongThucTT') IS NULL
    ALTER TABLE DON_HANG ADD CONSTRAINT CK_DON_HANG_PhuongThucTT
        CHECK (PhuongThucTT IN (N'Thanh toán khi nhận hàng', N'Chuyển khoản'));
IF OBJECT_ID('CK_DON_HANG_TrangThaiTT') IS NULL
    ALTER TABLE DON_HANG ADD CONSTRAINT CK_DON_HANG_TrangThaiTT
        CHECK (TrangThaiTT IN (N'Chưa thanh toán', N'Đã thanh toán'));
GO

-- ---------- Bảng mới ----------
IF OBJECT_ID('DIA_CHI') IS NULL
BEGIN
    CREATE TABLE DIA_CHI (
        MaDC          VARCHAR(10)   NOT NULL,
        MaTK          VARCHAR(10)   NOT NULL,
        TenNguoiNhan  NVARCHAR(100) NOT NULL,
        SoDienThoai   VARCHAR(15)   NOT NULL,
        DiaChiCuThe   NVARCHAR(255) NOT NULL,
        PhuongXa      NVARCHAR(100) NOT NULL,
        TinhThanh     NVARCHAR(100) NOT NULL,
        MacDinh       BIT           NOT NULL CONSTRAINT DF_DIA_CHI_MacDinh DEFAULT 0,
        CONSTRAINT PK_DIA_CHI PRIMARY KEY (MaDC),
        CONSTRAINT FK_DIA_CHI_NGUOI_DUNG FOREIGN KEY (MaTK) REFERENCES NGUOI_DUNG(MaTK) ON DELETE CASCADE
    );
    CREATE INDEX IX_DIA_CHI_MaTK ON DIA_CHI (MaTK);
END

IF OBJECT_ID('NHAT_KY_HE_THONG') IS NULL
BEGIN
    CREATE TABLE NHAT_KY_HE_THONG (
        MaLog        BIGINT IDENTITY(1,1) NOT NULL,
        MaTK         VARCHAR(10)   NULL,
        TenDangNhap  VARCHAR(50)   NULL,
        HanhDong     VARCHAR(40)   NOT NULL,
        DoiTuong     NVARCHAR(30)  NULL,
        MaDoiTuong   VARCHAR(20)   NULL,
        NoiDung      NVARCHAR(500) NULL,
        DiaChiIP     VARCHAR(45)   NULL,
        ThoiGian     DATETIME      NOT NULL CONSTRAINT DF_NHAT_KY_ThoiGian DEFAULT GETDATE(),
        CONSTRAINT PK_NHAT_KY_HE_THONG PRIMARY KEY (MaLog),
        CONSTRAINT FK_NHAT_KY_NGUOI_DUNG FOREIGN KEY (MaTK) REFERENCES NGUOI_DUNG(MaTK)
    );
    CREATE INDEX IX_NHAT_KY_ThoiGian ON NHAT_KY_HE_THONG (ThoiGian DESC);
    CREATE INDEX IX_NHAT_KY_MaTK ON NHAT_KY_HE_THONG (MaTK, ThoiGian DESC);
END

IF OBJECT_ID('seq_DiaChi') IS NULL
    CREATE SEQUENCE seq_DiaChi AS INT START WITH 4 INCREMENT BY 1;
GO

-- ---------- Bổ sung dữ liệu mẫu cho các bản ghi cũ ----------
UPDATE SACH SET AnhBia = '/covers/' + MaSach + '.jpg'
WHERE AnhBia IS NULL AND MaSach BETWEEN 'S001' AND 'S012';

UPDATE NGUOI_DUNG SET HoTen = v.HoTen, SoDienThoai = v.Sdt, Email = v.Email
FROM NGUOI_DUNG n
JOIN (VALUES
    ('TK001', N'Quản trị viên',  '0900000001', 'admin@sellingbook.vn'),
    ('TK002', N'Trần Thu Hà',    '0900000002', 'nv01@sellingbook.vn'),
    ('TK003', N'Nguyễn Văn An',  '0912345678', 'an.nguyen@gmail.com'),
    ('TK004', N'Lê Thị Bình',    '0987654321', 'binh.le@gmail.com'),
    ('TK005', N'Phạm Minh Châu', '0933333333', NULL)
) v(MaTK, HoTen, Sdt, Email) ON v.MaTK = n.MaTK
WHERE n.HoTen IS NULL;

IF NOT EXISTS (SELECT 1 FROM DIA_CHI)
    INSERT INTO DIA_CHI (MaDC, MaTK, TenNguoiNhan, SoDienThoai, DiaChiCuThe, PhuongXa, TinhThanh, MacDinh)
    SELECT v.* FROM (VALUES
        ('DC001', 'TK003', N'Nguyễn Văn An', '0912345678', N'273 An Dương Vương', N'Phường Chợ Quán',   N'TP. Hồ Chí Minh', 1),
        ('DC002', 'TK003', N'Nguyễn Văn An', '0912345678', N'12 Nguyễn Văn Bảo',  N'Phường Hạnh Thông', N'TP. Hồ Chí Minh', 0),
        ('DC003', 'TK004', N'Lê Thị Bình',   '0987654321', N'45 Trần Phú',        N'Phường Hải Châu',   N'TP. Đà Nẵng',     1)
    ) v(MaDC, MaTK, Ten, Sdt, DiaChi, Phuong, Tinh, MacDinh)
    WHERE EXISTS (SELECT 1 FROM NGUOI_DUNG n WHERE n.MaTK = v.MaTK);

-- Đơn cũ chưa có địa chỉ giao: lấy địa chỉ mặc định của người đặt
UPDATE d SET TenNguoiNhan = a.TenNguoiNhan, SdtNguoiNhan = a.SoDienThoai,
             DiaChiGiao = a.DiaChiCuThe + N', ' + a.PhuongXa + N', ' + a.TinhThanh
FROM DON_HANG d JOIN DIA_CHI a ON a.MaTK = d.MaTK AND a.MacDinh = 1
WHERE d.DiaChiGiao IS NULL;

-- Đơn đã có hóa đơn coi như đã thanh toán
UPDATE DON_HANG SET TrangThaiTT = N'Đã thanh toán'
WHERE MaDon IN (SELECT MaDon FROM HOA_DON) AND TrangThaiTT = N'Chưa thanh toán';
GO

PRINT N'Nâng cấp CSDL hoàn tất';
GO
