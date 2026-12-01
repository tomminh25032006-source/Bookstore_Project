-- =======================================================
-- 11. NÂNG CẤP v5: luồng giao hàng (Đang giao, Hoàn thành, giao thất bại hoàn kho) và lý do hủy đơn
-- Dùng khi CSDL đã tạo trước bản này (đã chạy 08, 09, 10 nếu là bản cũ). CSDL tạo mới thì KHÔNG cần chạy.
-- Chạy lại nhiều lần vẫn an toàn.
-- =======================================================
USE SellingBookManagement;
GO

-- 1. DON_HANG.TrangThai: thêm Đang giao, Hoàn thành
IF OBJECT_ID('CK_DON_HANG_TrangThai', 'C') IS NOT NULL
    ALTER TABLE DON_HANG DROP CONSTRAINT CK_DON_HANG_TrangThai;
ALTER TABLE DON_HANG
    ADD CONSTRAINT CK_DON_HANG_TrangThai CHECK (TrangThai IN (N'Chờ duyệt', N'Đã duyệt', N'Đang giao', N'Hoàn thành', N'Đã hủy'));
GO

-- 2. Trigger tồn kho: hủy từ Đã duyệt hoặc Đang giao (giao thất bại) đều hoàn kho
ALTER TRIGGER trg_DonHang_CapNhatKho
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

-- 3. DON_HANG.LyDoHuy: lý do hủy đơn (nhân viên hủy, khách tự hủy, giao thất bại)
IF COL_LENGTH('DON_HANG', 'LyDoHuy') IS NULL
    ALTER TABLE DON_HANG ADD LyDoHuy NVARCHAR(255) NULL;
GO

-- 4. Dữ liệu cũ: đơn đã duyệt và đã có hóa đơn (đã giao, thu tiền) -> Hoàn thành (không đổi kho)
UPDATE dh
SET dh.TrangThai = N'Hoàn thành'
FROM DON_HANG dh
WHERE dh.TrangThai = N'Đã duyệt'
  AND EXISTS (SELECT 1 FROM HOA_DON hd WHERE hd.MaDon = dh.MaDon);
GO

PRINT N'Đã nâng cấp v5: luồng giao hàng Đang giao / Hoàn thành, giao thất bại hoàn kho';
GO
