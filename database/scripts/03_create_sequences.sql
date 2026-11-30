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
