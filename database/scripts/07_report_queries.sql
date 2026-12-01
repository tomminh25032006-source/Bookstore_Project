-- =======================================================
-- 07. TRUY VẤN KIỂM THỬ & THỐNG KÊ (chụp hình cho báo cáo mục 7.4, 7.5)
-- =======================================================
USE SellingBookManagement;
GO

-- Tồn kho hiện tại
SELECT MaSach, TenSach, SoLuongTon FROM SACH;

-- Thử duyệt DH003 (đặt 10 cuốn, tồn chỉ có 5) -> báo lỗi 'Không đủ hàng'
-- UPDATE DON_HANG SET TrangThai = N'Đã duyệt' WHERE MaDon = 'DH003';

-- Doanh thu theo ngày
SELECT CAST(NgayLap AS DATE) AS Ngay, SUM(TongTien) AS DoanhThu
FROM HOA_DON
GROUP BY CAST(NgayLap AS DATE)
ORDER BY Ngay;

-- Doanh thu theo tháng
SELECT CONVERT(CHAR(7), NgayLap, 126) AS Thang, SUM(TongTien) AS DoanhThu, COUNT(*) AS SoHoaDon
FROM HOA_DON
GROUP BY CONVERT(CHAR(7), NgayLap, 126)
ORDER BY Thang;

-- Top 5 sách bán chạy (tính trên các đơn đã lập hóa đơn)
SELECT TOP 5 s.MaSach, s.TenSach, SUM(ct.SoLuong) AS DaBan,
       SUM(ct.SoLuong * ct.DonGiaBan) AS GiaTriBanTruocCK
FROM CHI_TIET_DON_HANG ct
JOIN DON_HANG dh ON dh.MaDon = ct.MaDon
JOIN HOA_DON hd ON hd.MaDon = dh.MaDon
JOIN SACH s ON s.MaSach = ct.MaSach
GROUP BY s.MaSach, s.TenSach
ORDER BY DaBan DESC, s.MaSach;

-- Sách sắp hết hàng
SELECT MaSach, TenSach, SoLuongTon FROM SACH WHERE SoLuongTon <= 5 ORDER BY SoLuongTon;
GO
