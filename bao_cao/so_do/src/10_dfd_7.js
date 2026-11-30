// DFD DƯỚI ĐỈNH – TIẾN TRÌNH 7.0 QUẢN LÝ HÓA ĐƠN
// Cân bằng với mức đỉnh:
//  NV -> 7.0 "Thông tin lập, tra cứu hóa đơn" = mã đơn, tiền khách đưa + mã hóa đơn cần in + khoảng thời gian, từ khóa
//  7.0 -> NV "Hóa đơn bán hàng" = hóa đơn (bản in) + danh sách hóa đơn
//  D5 -> 7.0 "Chi tiết đơn hàng"; 7.0 -> D5 "Trạng thái thanh toán"; D4 -> 7.0 "Phần trăm giảm"
//  D6 -> 7.0 "Thông tin hóa đơn" (gồm: hóa đơn đã lập của đơn, thông tin hóa đơn); 7.0 -> D6 "Hóa đơn mới"; 7.0 -> D7
const { S, F, PAIR, LADDER } = require('./_chung');

const L = LADDER({
  ent: { id: 'NV', label: 'NHÂN VIÊN\nBÁN HÀNG', x0: 14, x1: 124 },
  px: 440, r: 50, y0: 150, step: 180,
  procs: [
    { id: 'P71', num: '7.1', label: 'Lập\nhóa đơn', inn: 'Mã đơn, tiền khách đưa' },
    { id: 'P72', num: '7.2', label: 'In\nhóa đơn', inn: 'Mã hóa đơn cần in', out: 'Hóa đơn bán hàng (bản in)' },
    { id: 'P73', num: '7.3', label: 'Tra cứu\nhóa đơn', inn: 'Khoảng thời gian, từ khóa', out: 'Danh sách hóa đơn' },
  ],
});
const y = L.ys;
const b = (y[0] + y[1]) / 2;

const nodes = [
  ...L.nodes,
  S('D4', 440, 34, 'D4', 'Khuyến mãi', { w: 140 }),
  S('D7', 690, 60, 'D7', 'Nhật ký hệ thống', { w: 160 }),
  S('D5', 262, b + 4, 'D5', 'Đơn hàng', { w: 130 }),
  S('D6', 690, y[1] - 10, 'D6', 'Hóa đơn', { w: 130 }),
];

const edges = [
  ...L.edges,
  F('D4', 'P71', 'Phần trăm giảm', { lp: [452, 76], anchor: 'start' }),
  F('P71', 'D7', 'Nhật ký thao tác', { t: 0.55 }),
  ...PAIR('D5', 'P71', 'Chi tiết đơn hàng', 'Trạng thái thanh toán', { lpa: [262, b - 32], lpb: [292, b - 74] }),
  F('D5', 'P72', 'Chi tiết đơn hàng', { lp: [262, b + 34] }),
  ...PAIR('D6', 'P71', 'Hóa đơn đã lập', 'Hóa đơn mới'),
  F('D6', 'P72', 'Thông tin hóa đơn', { t: 0.5 }),
  F('D6', 'P73', 'Thông tin hóa đơn', { t: 0.5 }),
];

module.exports = { title: 'DFD dưới đỉnh 7.0', width: 790, height: Math.ceil(y[2] + 62), nodes, edges };
