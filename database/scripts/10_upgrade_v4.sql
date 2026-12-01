-- =======================================================
-- 10. NÂNG CẤP v4: chuẩn hóa bán online (snapshot PhanTramGiam, hoàn tiền, HOA_DON.MaNV, bỏ TienKhachDua/TienThoi)
-- Dùng khi CSDL đã tạo trước bản này (đã chạy 08, 09 nếu là bản cũ). CSDL tạo mới thì KHÔNG cần chạy.
-- =======================================================
USE SellingBookManagement;
GO

-- 1. DON_HANG: thêm PhanTramGiam và backfill từ KHUYEN_MAI
IF COL_LENGTH('DON_HANG', 'PhanTramGiam') IS NULL
BEGIN
    ALTER TABLE DON_HANG
        ADD PhanTramGiam DECIMAL(5,2) NOT NULL CONSTRAINT DF_DON_HANG_PhanTramGiam DEFAULT 0;

    -- EXEC: cột vừa thêm trong cùng batch, viết thẳng UPDATE sẽ lỗi "Invalid column name" khi biên dịch
    EXEC(N'UPDATE dh
    SET dh.PhanTramGiam = COALESCE(km.PhanTramGiam, 0)
    FROM DON_HANG dh
    LEFT JOIN KHUYEN_MAI km ON km.MaKM = dh.MaKM;');
END
GO

IF OBJECT_ID('CK_DON_HANG_PhanTramGiam', 'C') IS NULL
    ALTER TABLE DON_HANG ADD CONSTRAINT CK_DON_HANG_PhanTramGiam CHECK (PhanTramGiam >= 0 AND PhanTramGiam <= 100);
GO

-- 2. DON_HANG.TrangThaiTT: mở rộng thêm Chờ hoàn tiền / Đã hoàn tiền
IF OBJECT_ID('CK_DON_HANG_TrangThaiTT', 'C') IS NOT NULL
    ALTER TABLE DON_HANG DROP CONSTRAINT CK_DON_HANG_TrangThaiTT;
ALTER TABLE DON_HANG
    ADD CONSTRAINT CK_DON_HANG_TrangThaiTT CHECK (TrangThaiTT IN (N'Chưa thanh toán', N'Đã thanh toán', N'Chờ hoàn tiền', N'Đã hoàn tiền'));
GO

-- 3. HOA_DON: thêm MaNV, bỏ TienKhachDua và TienThoi
IF COL_LENGTH('HOA_DON', 'MaNV') IS NULL
BEGIN
    ALTER TABLE HOA_DON ADD MaNV VARCHAR(10) NULL;
    ALTER TABLE HOA_DON ADD CONSTRAINT FK_HOA_DON_NHAN_VIEN FOREIGN KEY (MaNV) REFERENCES NGUOI_DUNG(MaTK);
END
GO

IF OBJECT_ID('CK_HOA_DON_TienKhachDua', 'C') IS NOT NULL
    ALTER TABLE HOA_DON DROP CONSTRAINT CK_HOA_DON_TienKhachDua;
IF OBJECT_ID('CK_HOA_DON_TienThoi', 'C') IS NOT NULL
    ALTER TABLE HOA_DON DROP CONSTRAINT CK_HOA_DON_TienThoi;
IF COL_LENGTH('HOA_DON', 'TienKhachDua') IS NOT NULL
    ALTER TABLE HOA_DON DROP COLUMN TienKhachDua;
IF COL_LENGTH('HOA_DON', 'TienThoi') IS NOT NULL
    ALTER TABLE HOA_DON DROP COLUMN TienThoi;
GO

PRINT N'Đã nâng cấp v4: bán online, hoàn tiền, PhanTramGiam và MaNV trên HOA_DON';
GO
