-- =======================================================
-- 06. DỮ LIỆU MẪU
-- Mật khẩu của mọi tài khoản mẫu là: 123456 (băm BCrypt, cost 10)
-- =======================================================
USE SellingBookManagement;
SET QUOTED_IDENTIFIER ON;   -- bắt buộc với chỉ mục lọc UX_NGUOI_DUNG_CCCD (sqlcmd mặc định OFF)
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
