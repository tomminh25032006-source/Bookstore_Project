// DFD DƯỚI ĐỈNH – TIẾN TRÌNH 2.0 QUẢN LÝ TÀI KHOẢN CÁ NHÂN
// Cân bằng với mức đỉnh:
//  KH/NV/QTV -> 2.0 "Thông tin tài khoản cá nhân" = thông tin đăng ký (chỉ KH) + thông tin đăng nhập
//                     + thông tin hồ sơ, mật khẩu + thông tin địa chỉ giao hàng (chỉ KH)
//  2.0 -> KH/NV/QTV "Kết quả xử lý tài khoản" = kết quả đăng ký + kết quả đăng nhập + sổ địa chỉ (chỉ KH)
//  D1 <-> 2.0, D2 <-> 2.0, 2.0 -> D7 giữ nguyên
// Luồng Quản trị viên -> 2.3 đi vòng bên phải hộp Nhân viên để không cắt nhau.
const { E, S, F, PAIR, LADDER } = require('./_chung');

const L = LADDER({
  ent: { id: 'KH', label: 'KHÁCH\nHÀNG', x0: 14, x1: 124 },
  px: 430, r: 48, y0: 70, step: 165,
  procs: [
    { id: 'P21', num: '2.1', label: 'Đăng ký\ntài khoản', inn: 'Thông tin đăng ký', out: 'Kết quả đăng ký' },
    { id: 'P22', num: '2.2', label: 'Đăng nhập\nhệ thống', inn: 'Thông tin đăng nhập', out: 'Kết quả đăng nhập' },
    { id: 'P23', num: '2.3', label: 'Cập nhật\nhồ sơ, đổi\nmật khẩu', inn: 'Thông tin hồ sơ, mật khẩu' },
    { id: 'P24', num: '2.4', label: 'Quản lý\nsổ địa chỉ', inn: 'Thông tin địa chỉ giao hàng', out: 'Sổ địa chỉ' },
  ],
});
const y = L.ys;
const band = (i) => (y[i] + y[i + 1]) / 2;

const nodes = [
  ...L.nodes,
  S('D1a', 680, y[0] + 18, 'D1', 'Tài khoản', { w: 140 }),
  E('AD', 700, y[1] - 28, 'QUẢN TRỊ\nVIÊN', { w: 130, h: 50 }),
  E('NV', 700, band(1) + 6, 'NHÂN VIÊN\nBÁN HÀNG', { w: 130, h: 50 }),
  S('D2', 690, y[3], 'D2', 'Sổ địa chỉ', { w: 140 }),
  // kho đặt xen giữa các hàng bên trái
  S('D7a', 262, band(0), 'D7', 'Nhật ký hệ thống', { w: 150 }),
  S('D7b', 262, band(1), 'D7', 'Nhật ký hệ thống', { w: 150, dup: true }),
  S('D1b', 262, band(2), 'D1', 'Tài khoản', { w: 130, dup: true }),
];

const edges = [
  ...L.edges,
  // 2.1
  ...PAIR('D1a', 'P21', 'Tên đăng nhập đã có', 'Tài khoản\nngười mua mới'),
  F('P21', 'D7a', 'Nhật ký thao tác', { lp: [262, band(0) - 27] }),
  // 2.2
  F('D1a', 'P22', 'Thông tin xác thực', { t: 0.45 }),
  F('P22', 'D7a', 'Nhật ký đăng nhập', { lp: [262, band(0) + 26] }),
  ...PAIR('AD', 'P22', 'Thông tin đăng nhập', 'Kết quả đăng nhập'),
  ...PAIR('NV', 'P22', 'Thông tin đăng nhập', 'Kết quả đăng nhập'),
  // 2.3
  F('NV', 'P23', 'Thông tin hồ sơ, mật khẩu'),
  { from: 'AD', to: 'P23', sa: [740, y[1] - 28], pts: [[785, y[1] - 28], [785, y[2] + 18]], ea: [430, y[2] + 18], label: 'Thông tin hồ sơ, mật khẩu', lp: [640, y[2] + 30] },
  F('P23', 'D7b', 'Nhật ký thao tác', { lp: [262, band(1) + 26] }),
  ...PAIR('D1b', 'P23', 'Hồ sơ, mật khẩu hiện tại', 'Hồ sơ, mật khẩu mới', { lpa: [300, band(2) + 30], lpb: [205, band(2) - 30] }),
  // 2.4
  ...PAIR('D2', 'P24', 'Địa chỉ đã lưu', 'Địa chỉ cập nhật'),
];

module.exports = { title: 'DFD dưới đỉnh 2.0', width: 800, height: Math.ceil(y[3] + 62), nodes, edges };
