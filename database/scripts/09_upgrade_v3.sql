-- =======================================================
-- 09. NÂNG CẤP: hồ sơ cá nhân thêm Giới tính, Ngày sinh, CCCD (không mất dữ liệu)
-- Dùng khi CSDL đã tạo trước bản này (đã chạy 08 nếu là bản rất cũ). CSDL tạo mới thì KHÔNG cần chạy.
-- Chạy lại nhiều lần vẫn an toàn.
-- =======================================================
USE SellingBookManagement;
SET QUOTED_IDENTIFIER ON;   -- bắt buộc với chỉ mục lọc UX_NGUOI_DUNG_CCCD (sqlcmd mặc định OFF)
GO

IF COL_LENGTH('NGUOI_DUNG', 'GioiTinh') IS NULL
    ALTER TABLE NGUOI_DUNG ADD GioiTinh NVARCHAR(10) NULL, NgaySinh DATE NULL, CCCD VARCHAR(12) NULL;
GO

IF OBJECT_ID('CK_NGUOI_DUNG_GioiTinh', 'C') IS NULL
    ALTER TABLE NGUOI_DUNG ADD CONSTRAINT CK_NGUOI_DUNG_GioiTinh CHECK (GioiTinh IN (N'Nam', N'Nữ', N'Khác'));
IF OBJECT_ID('CK_NGUOI_DUNG_CCCD', 'C') IS NULL
    ALTER TABLE NGUOI_DUNG ADD CONSTRAINT CK_NGUOI_DUNG_CCCD CHECK (CCCD NOT LIKE '%[^0-9]%' AND LEN(CCCD) = 12);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'UX_NGUOI_DUNG_CCCD')
    CREATE UNIQUE INDEX UX_NGUOI_DUNG_CCCD ON NGUOI_DUNG (CCCD) WHERE CCCD IS NOT NULL;
GO

PRINT N'Đã nâng cấp: Giới tính, Ngày sinh, CCCD';
GO
