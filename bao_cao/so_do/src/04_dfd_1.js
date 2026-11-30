// DFD DƯỚI ĐỈNH – TIẾN TRÌNH 1.0 QUẢN TRỊ HỆ THỐNG
// Cân bằng với mức đỉnh:
//  QTV -> 1.0 "Thông tin quản trị hệ thống" = điều kiện tra cứu + TT tài khoản mới + TT cần sửa + vai trò mới
//                                              + mật khẩu mới + tài khoản cần khóa/mở khóa + điều kiện lọc nhật ký
//  1.0 -> QTV "Kết quả quản trị hệ thống" = danh sách tài khoản + nhật ký, số liệu tổng quan
//  D1 <-> 1.0, D7 <-> 1.0 giữ nguyên; các luồng con là thành phần của luồng mức đỉnh
const { S, F, PAIR, LADDER } = require('./_chung');

const L = LADDER({
  ent: { id: 'AD', label: 'QUẢN TRỊ\nVIÊN', x0: 14, x1: 124 },
  px: 420, r: 47, y0: 62, step: 128,
  procs: [
    { id: 'P11', num: '1.1', label: 'Tra cứu\ntài khoản', inn: 'Điều kiện tra cứu tài khoản', out: 'Danh sách tài khoản' },
    { id: 'P12', num: '1.2', label: 'Thêm\ntài khoản', inn: 'Thông tin tài khoản mới' },
    { id: 'P13', num: '1.3', label: 'Sửa thông tin\ntài khoản', inn: 'Thông tin tài khoản cần sửa' },
    { id: 'P14', num: '1.4', label: 'Phân quyền\ntài khoản', inn: 'Vai trò mới' },
    { id: 'P15', num: '1.5', label: 'Đặt lại\nmật khẩu', inn: 'Mật khẩu mới' },
    { id: 'P16', num: '1.6', label: 'Khóa,\nmở khóa\ntài khoản', inn: 'Tài khoản cần khóa, mở khóa' },
    { id: 'P17', num: '1.7', label: 'Theo dõi\nnhật ký\nhệ thống', inn: 'Điều kiện lọc nhật ký', out: 'Nhật ký, số liệu tổng quan' },
  ],
});
const y = L.ys;
const band = (i) => (y[i] + y[i + 1]) / 2;

const nodes = [
  ...L.nodes,
  // kho nhật ký đặt xen giữa các hàng (bên trái) – vẽ lặp
  S('D7a', 262, band(1), 'D7', 'Nhật ký hệ thống', { w: 150 }),
  S('D7b', 262, band(3), 'D7', 'Nhật ký hệ thống', { w: 150, dup: true }),
  S('D7c', 262, band(5), 'D7', 'Nhật ký hệ thống', { w: 150, dup: true }),
  // kho tài khoản bên phải – vẽ lặp 2 lần cho đỡ dồn đường
  S('D1a', 680, y[2], 'D1', 'Tài khoản', { w: 130 }),
  S('D1b', 665, band(4), 'D1', 'Tài khoản', { w: 140, dup: true }),
];

const lbl = (i, up) => [262, up ? band(i) - 28 : band(i) + 25];
const edges = [
  ...L.edges,
  F('P12', 'D7a', 'Nhật ký thao tác', { lp: lbl(1, true) }),
  F('P13', 'D7a', 'Nhật ký thao tác', { lp: lbl(1, false) }),
  F('P14', 'D7b', 'Nhật ký thao tác', { lp: lbl(3, true) }),
  F('P15', 'D7b', 'Nhật ký thao tác', { lp: lbl(3, false) }),
  F('P16', 'D7c', 'Nhật ký thao tác', { lp: lbl(5, true) }),
  F('D7c', 'P17', 'Bản ghi nhật ký', { lp: lbl(5, false) }),

  F('D1a', 'P11', 'Thông tin tài khoản', { t: 0.55 }),
  ...PAIR('D1a', 'P12', 'Tên đăng nhập\nđã có', 'Tài khoản mới', { ta: 0.62, tb: 0.38 }),
  ...PAIR('D1a', 'P13', 'Tên đăng nhập đã có', 'Tài khoản đã sửa'),
  ...PAIR('D1a', 'P14', 'Số Admin đang\nhoạt động', 'Vai trò đã\ncập nhật', { ta: 0.68, tb: 0.32 }),
  F('P15', 'D1b', 'Mật khẩu đã mã hóa', { t: 0.45 }),
  ...PAIR('D1b', 'P16', 'Số Admin đang\nhoạt động', 'Trạng thái\ntài khoản'),
  F('D1b', 'P17', 'Số liệu tài khoản', { t: 0.5 }),
];

module.exports = { title: 'DFD dưới đỉnh 1.0', width: 770, height: Math.ceil(y[6] + 60), nodes, edges };
