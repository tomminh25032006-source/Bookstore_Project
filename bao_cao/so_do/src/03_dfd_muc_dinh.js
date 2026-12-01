// DFD MỨC ĐỈNH (mức 1)
// Quy tắc đã kiểm:
//  - Mỗi tiến trình khớp 1 chức năng cấp 1 trong sơ đồ chức năng (BFD), cùng số hiệu 1.0 .. 8.0
//  - Luồng giữa tác nhân và tiến trình khớp 100% với sơ đồ ngữ cảnh (cân bằng mức)
//  - Không có luồng tác nhân -> kho, kho -> kho, tác nhân -> tác nhân
//  - Tiến trình nào cũng có luồng vào và luồng ra; kho nào cũng được ghi và được đọc
//  - Kho D3, D7 được vẽ lặp lại (có thêm vạch dọc ở đầu) để tránh đường cắt chéo – quy ước ký hiệu trùng lặp
//  - Chỗ hai luồng buộc phải cắt nhau có "cầu vượt" (nửa vòng tròn nhỏ)
const { E, P, S, F, PAIR } = require('./_chung');
const W = 1300, H = 1030;

const nodes = [
  E('AD', 500, 36, 'QUẢN TRỊ VIÊN', { w: 170, h: 44 }),
  E('KH', 120, 450, 'KHÁCH HÀNG', { w: 150, h: 50 }),
  E('NV', 1215, 800, 'NHÂN VIÊN\nBÁN HÀNG', { w: 150, h: 54 }),

  P('P1', 1000, 80, '1.0', 'Quản trị\nhệ thống', { r: 46 }),
  P('P2', 500, 205, '2.0', 'Quản lý tài\nkhoản cá nhân', { r: 54 }),
  P('P4', 120, 830, '4.0', 'Tra cứu\nsách', { r: 48 }),
  P('P5', 300, 650, '5.0', 'Đặt hàng', { r: 54 }),
  P('P6', 775, 395, '6.0', 'Xử lý\nđơn hàng', { r: 50 }),
  P('P8', 775, 670, '8.0', 'Thống kê,\nbáo cáo', { r: 48 }),
  P('P7', 760, 880, '7.0', 'Quản lý\nhóa đơn', { r: 48 }),
  P('P3', 1110, 915, '3.0', 'Quản lý sách\nvà khuyến mãi', { r: 54 }),

  S('D7a', 1205, 80, 'D7', 'Nhật ký hệ thống', { w: 170 }),
  S('D1', 760, 150, 'D1', 'Tài khoản', { w: 140 }),
  S('D2', 375, 440, 'D2', 'Sổ địa chỉ', { w: 140 }),
  S('D7c', 565, 482, 'D7', 'Nhật ký hệ thống', { w: 165, dup: true }),
  S('D3b', 760, 527, 'D3', 'Sách', { w: 100 }),
  S('D5', 540, 660, 'D5', 'Đơn hàng', { w: 140 }),
  S('D6b', 435, 738, 'D6', 'Hóa đơn', { w: 115, dup: true }),
  S('D1b', 575, 865, 'D1', 'Tài khoản', { w: 120, dup: true }),
  S('D6', 905, 790, 'D6', 'Hóa đơn', { w: 130 }),
  S('D7b', 935, 950, 'D7', 'Nhật ký hệ thống', { w: 150, dup: true }),
  S('D4', 520, 950, 'D4', 'Khuyến mãi', { w: 140 }),
  S('D3a', 300, 950, 'D3', 'Sách', { w: 120, dup: true }),
];

const edges = [
  // ---- Quản trị viên
  ...PAIR('AD', 'P1', 'Thông tin quản trị hệ thống', 'Kết quả quản trị hệ thống', { ta: 0.4, tb: 0.6 }),
  ...PAIR('AD', 'P2', 'Thông tin tài khoản cá nhân', 'Kết quả xử lý tài khoản'),
  // ---- Khách hàng
  ...PAIR('KH', 'P2', 'Thông tin tài khoản cá nhân', 'Kết quả xử lý tài khoản', { ta: 0.3, tb: 0.7 }),
  ...PAIR('KH', 'P4', 'Tiêu chí\ntra cứu sách', 'Thông tin sách'),
  ...PAIR('KH', 'P5', 'Thông tin\nđặt hàng', 'Thông tin đơn hàng', { ta: 0.62, tb: 0.38 }),
  // ---- Nhân viên (luồng tới 2.0 đi vòng phía trên cho khỏi cắt)
  { from: 'NV', to: 'P2', sa: [1222, 790], pts: [[1222, 236]], ea: [500, 236], label: 'Thông tin tài khoản cá nhân', lp: [880, 226] },
  { from: 'P2', to: 'NV', sa: [500, 254], pts: [[1204, 254]], ea: [1204, 790], label: 'Kết quả xử lý tài khoản', lp: [880, 266] },
  ...PAIR('NV', 'P6', 'Thông tin xử lý đơn hàng', 'Thông tin đơn hàng cần xử lý'),
  ...PAIR('NV', 'P8', 'Tiêu chí thống kê', 'Báo cáo thống kê'),
  { from: 'NV', to: 'P7', sa: [1145, 808], ea: [760, 880], label: 'Thông tin lập, tra cứu hóa đơn', lp: [1045, 815] },
  { from: 'P7', to: 'NV', sa: [760, 898], ea: [1145, 826], label: 'Hóa đơn bán hàng', lp: [990, 868] },
  F('NV', 'P3', 'Thông tin sách,\nkhuyến mãi', { lp: [1192, 858], anchor: 'start' }),

  // ---- 1.0
  ...PAIR('D1', 'P1', 'Thông tin tài khoản', 'Tài khoản cập nhật'),
  ...PAIR('D7a', 'P1', 'Bản ghi\nnhật ký', 'Nhật ký\nthao tác'),
  // ---- 2.0
  ...PAIR('D1', 'P2', 'Thông tin\nxác thực, hồ sơ', 'Tài khoản,\nhồ sơ cập nhật'),
  ...PAIR('D2', 'P2', 'Địa chỉ đã lưu', 'Địa chỉ cập nhật'),
  F('P2', 'D7c', 'Nhật ký thao tác'),
  // ---- 3.0
  { from: 'P3', to: 'D4', sa: [1080, 915], pts: [[1080, 990], [545, 990]], ea: [545, 950], label: 'Mã khuyến mãi cập nhật', lp: [700, 980] },
  { from: 'P3', to: 'D3a', sa: [1100, 915], pts: [[1100, 1010], [300, 1010]], ea: [300, 950], label: 'Sách cập nhật', lp: [700, 1021] },
  F('P3', 'D7b', 'Nhật ký\nthao tác', { lp: [1030, 912] }),
  // ---- 4.0
  F('D3a', 'P4', 'Thông tin sách'),
  // ---- 5.0
  ...PAIR('D2', 'P5', 'Địa chỉ đã lưu', 'Địa chỉ mới', { ta: 0.3, tb: 0.7 }),
  F('D3a', 'P5', 'Giá bìa,\nsố lượng tồn', { t: 0.3 }),
  F('D4', 'P5', 'Thông tin\nmã khuyến mãi', { t: 0.62 }),
  ...PAIR('D5', 'P5', 'Đơn hàng\ncủa khách', 'Đơn hàng mới,\nđơn đã hủy'),
  F('D6b', 'P5', 'Hóa đơn của\nđơn hàng', { lp: [340, 725], anchor: 'end' }),
  F('P5', 'D7c', 'Nhật ký thao tác'),
  // ---- 6.0
  ...PAIR('D5', 'P6', 'Thông tin đơn hàng', 'Trạng thái đơn,\nthanh toán', { lpa: [622, 612], anca: 'start', lpb: [655, 560], ancb: 'end' }),
  ...PAIR('D3b', 'P6', 'Số lượng tồn', 'Số lượng\ntồn mới', { lpa: [790, 478], anca: 'start', lpb: [760, 478], ancb: 'end' }),
  F('D6', 'P6', 'Hóa đơn\ncủa đơn hàng', { t: 0.33 }),
  F('P6', 'D7c', 'Nhật ký thao tác'),
  // ---- 7.0
  ...PAIR('D5', 'P7', 'Chi tiết đơn hàng', 'Trạng thái thanh toán'),
  F('D1b', 'P7', 'Tên nhân viên'),
  ...PAIR('D6', 'P7', 'Thông tin hóa đơn', 'Hóa đơn mới'),
  F('P7', 'D7b', 'Nhật ký\nthao tác', { sa: [772, 905], lp: [810, 955] }),
  // ---- 8.0
  F('D6', 'P8', 'Doanh thu,\nhóa đơn đã lập'),
  F('D5', 'P8', 'Số liệu\nđơn hàng'),
  F('D3b', 'P8', 'Thông tin sách, tồn kho'),
];

// chữ to hơn mặc định vì sơ đồ này thu nhỏ nhiều khi in
module.exports = { title: 'DFD mức đỉnh', width: W, height: H, nodes, edges, edgeFs: 13.5, nodeFs: 14 };
