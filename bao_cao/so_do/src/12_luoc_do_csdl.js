// LƯỢC ĐỒ QUAN HỆ CSDL SellingBookManagement (8 bảng) – khớp database/scripts/02_create_tables.sql
// PK = khóa chính (gạch chân), FK = khóa ngoại. Đường nối: đầu "1" ở bảng cha (PK), đầu "n" ở bảng con (FK).
const T = (id, x, y, label, cols, w = 230) => ({ id, type: 'table', x, y, w, label, cols });

const DX = 18; // dời toàn bộ sang phải chừa lề trái
const nodes = [
  T('ND', 135, 165, 'NGUOI_DUNG (D1)', [
    ['MaTK', 'varchar(10)', 'PK'], ['TenDangNhap', 'varchar(50)', ''], ['MatKhau', 'varchar(255)', ''],
    ['VaiTro', 'nvarchar(30)', ''], ['TrangThaiTK', 'nvarchar(20)', ''], ['HoTen', 'nvarchar(100)', ''],
    ['SoDienThoai', 'varchar(15)', ''], ['Email', 'varchar(100)', ''], ['GioiTinh', 'nvarchar(10)', ''],
    ['NgaySinh', 'date', ''], ['CCCD', 'varchar(12)', ''],
  ]),
  T('DC', 135, 470, 'DIA_CHI (D2)', [
    ['MaDC', 'varchar(10)', 'PK'], ['MaTK', 'varchar(10)', 'FK'], ['TenNguoiNhan', 'nvarchar(100)', ''],
    ['SoDienThoai', 'varchar(15)', ''], ['DiaChiCuThe', 'nvarchar(255)', ''], ['PhuongXa', 'nvarchar(100)', ''],
    ['TinhThanh', 'nvarchar(100)', ''], ['MacDinh', 'bit', ''],
  ]),
  T('NK', 135, 720, 'NHAT_KY_HE_THONG (D7)', [
    ['MaLog', 'bigint', 'PK'], ['MaTK', 'varchar(10)', 'FK'], ['TenDangNhap', 'varchar(50)', ''],
    ['HanhDong', 'varchar(40)', ''], ['DoiTuong', 'nvarchar(30)', ''], ['MaDoiTuong', 'varchar(20)', ''],
    ['NoiDung', 'nvarchar(500)', ''], ['DiaChiIP', 'varchar(45)', ''], ['ThoiGian', 'datetime', ''],
  ]),
  T('DH', 470, 300, 'DON_HANG (D5)', [
    ['MaDon', 'varchar(10)', 'PK'], ['MaTK', 'varchar(10)', 'FK'], ['MaKM', 'varchar(10)', 'FK'],
    ['PhanTramGiam', 'decimal(5,2)', ''], ['NgayDat', 'datetime', ''], ['TrangThai', 'nvarchar(20)', ''],
    ['TenNguoiNhan', 'nvarchar(100)', ''], ['SdtNguoiNhan', 'varchar(15)', ''], ['DiaChiGiao', 'nvarchar(500)', ''],
    ['GhiChu', 'nvarchar(255)', ''], ['PhuongThucTT', 'nvarchar(30)', ''], ['TrangThaiTT', 'nvarchar(20)', ''],
  ]),
  T('KM', 470, 62, 'KHUYEN_MAI (D4)', [
    ['MaKM', 'varchar(10)', 'PK'], ['PhanTramGiam', 'decimal(5,2)', ''], ['NgayHetHan', 'date', ''],
  ]),
  T('CT', 800, 300, 'CHI_TIET_DON_HANG (D5)', [
    ['MaDon', 'varchar(10)', 'PK,FK'], ['MaSach', 'varchar(10)', 'PK,FK'], ['SoLuong', 'int', ''], ['DonGiaBan', 'decimal(18,0)', ''],
  ]),
  T('SA', 800, 100, 'SACH (D3)', [
    ['MaSach', 'varchar(10)', 'PK'], ['TenSach', 'nvarchar(200)', ''], ['TheLoai', 'nvarchar(100)', ''],
    ['TacGia', 'nvarchar(100)', ''], ['NhaXuatBan', 'nvarchar(100)', ''], ['GiaBia', 'decimal(18,0)', ''],
    ['SoLuongTon', 'int', ''], ['AnhBia', 'nvarchar(500)', ''],
  ]),
  T('HD', 800, 560, 'HOA_DON (D6)', [
    ['MaHoaDon', 'varchar(10)', 'PK'], ['MaDon', 'varchar(10)', 'FK'], ['MaNV', 'varchar(10)', 'FK'],
    ['TongTien', 'decimal(18,0)', ''], ['NgayLap', 'datetime', ''],
  ]),
];

const R = (from, to, o) => ({ from, to, noArrow: true, sw: 1.5, ...o });
const edges = [
  // NGUOI_DUNG 1 - n DON_HANG
  R('ND', 'DH', { sa: [200, 225], ea: [470, 225], l1: '1', l2: 'n' }),
  // NGUOI_DUNG 1 - n DIA_CHI
  R('ND', 'DC', { sa: [135, 165], ea: [135, 470], l1: '1', l2: 'n', l1side: -1, l2side: 1 }),
  // NGUOI_DUNG 1 - n NHAT_KY (MaTK có thể NULL)
  R('ND', 'NK', { sa: [40, 165], pts: [[8, 165], [8, 720]], ea: [40, 720], l1: '1', l2: 'n' }),
  // KHUYEN_MAI 1 - n DON_HANG (MaKM có thể NULL)
  R('KM', 'DH', { sa: [470, 62], ea: [470, 300], l1: '1', l2: 'n', l1side: -1, l2side: 1 }),
  // DON_HANG 1 - n CHI_TIET
  R('DH', 'CT', { sa: [470, 300], ea: [800, 300], l1: '1', l2: 'n' }),
  // SACH 1 - n CHI_TIET
  R('SA', 'CT', { sa: [800, 100], ea: [800, 300], l1: '1', l2: 'n', l1side: -1, l2side: 1 }),
  // DON_HANG 1 - 1 HOA_DON (MaDon UNIQUE)
  R('DH', 'HD', { sa: [520, 300], pts: [[520, 540]], ea: [800, 540], l1: '1', l2: '1' }),
  // NGUOI_DUNG 1 - n HOA_DON (MaNV: nhân viên lập hóa đơn)
  R('ND', 'HD', { sa: [250, 272], pts: [[298, 272], [298, 595]], ea: [685, 595], l1: '1', l2: 'n' }),
];

for (const n of nodes) n.x += DX;
for (const e of edges) { for (const k of ['sa', 'ea']) if (e[k]) e[k] = [e[k][0] + DX, e[k][1]]; if (e.pts) e.pts = e.pts.map((p) => [p[0] + DX, p[1]]); }

module.exports = { title: 'Lược đồ CSDL', width: 950, height: 840, nodes, edges };
