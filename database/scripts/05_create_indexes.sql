-- =======================================================
-- 05. INDEX PHỤC VỤ TÌM KIẾM / TRA CỨU / THỐNG KÊ
-- =======================================================
USE SellingBookManagement;
SET QUOTED_IDENTIFIER ON;   -- bắt buộc với chỉ mục lọc UX_NGUOI_DUNG_CCCD (sqlcmd mặc định OFF)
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
