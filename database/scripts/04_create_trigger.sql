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
