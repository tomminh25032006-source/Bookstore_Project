// DFD DƯỚI ĐỈNH – TIẾN TRÌNH 6.0 XỬ LÝ ĐƠN HÀNG
// Cân bằng với mức đỉnh:
//  NV -> 6.0 "Thông tin xử lý đơn hàng" = điều kiện lọc đơn + mã đơn đã nhận tiền + mã đơn cần duyệt + mã đơn cần hủy + mã đơn đã hoàn tiền
//  6.0 -> NV "Thông tin đơn hàng cần xử lý" = danh sách đơn hàng + thông báo không đủ hàng
//  D5 -> 6.0 "Thông tin đơn hàng"; 6.0 -> D5 "Trạng thái đơn, thanh toán"
//  D3 -> 6.0 "Số lượng tồn"; 6.0 -> D3 "Số lượng tồn mới"; D6 -> 6.0 "Hóa đơn của đơn hàng"; 6.0 -> D7
const { S, F, PAIR, LADDER } = require('./_chung');

const L = LADDER({
  ent: { id: 'NV', label: 'NHÂN VIÊN\nBÁN HÀNG', x0: 14, x1: 124 },
  px: 430, r: 50, y0: 66, step: 155,
  procs: [
    { id: 'P61', num: '6.1', label: 'Tra cứu\nđơn hàng', inn: 'Điều kiện lọc đơn hàng', out: 'Danh sách đơn hàng' },
    { id: 'P62', num: '6.2', label: 'Xác nhận\nthanh toán\nchuyển khoản', inn: 'Mã đơn đã nhận tiền' },
    { id: 'P63', num: '6.3', label: 'Duyệt\nđơn hàng', inn: 'Mã đơn cần duyệt', out: 'Thông báo không đủ hàng' },
    { id: 'P64', num: '6.4', label: 'Hủy\nđơn hàng', inn: 'Mã đơn cần hủy' },
    { id: 'P65', num: '6.5', label: 'Xác nhận\nhoàn tiền', inn: 'Mã đơn đã hoàn tiền' },
  ],
});
const y = L.ys;
const band = (i) => (y[i] + y[i + 1]) / 2;

const nodes = [
  ...L.nodes,
  S('D5', 690, y[2], 'D5', 'Đơn hàng', { w: 130 }),
  S('D7a', 262, band(1), 'D7', 'Nhật ký hệ thống', { w: 150 }),
  S('D3', 262, band(2) - 10, 'D3', 'Sách', { w: 120 }),
  S('D6', 262, y[3] + 46, 'D6', 'Hóa đơn', { w: 120 }),
  S('D7b', 262, y[4] + 44, 'D7', 'Nhật ký hệ thống', { w: 150, dup: true }),
];

const edges = [
  ...L.edges,
  // D5 bên phải
  F('D5', 'P61', 'Thông tin đơn hàng', { t: 0.5 }),
  ...PAIR('D5', 'P62', 'Trạng thái thanh toán', 'Trạng thái thanh toán mới', { ta: 0.62, tb: 0.38 }),
  ...PAIR('D5', 'P63', 'Chi tiết đơn, trạng thái', 'Trạng thái đơn mới', { ta: 0.6, tb: 0.4 }),
  ...PAIR('D5', 'P64', 'Chi tiết đơn,\ntrạng thái', 'Trạng thái đơn,\nchờ hoàn tiền', { ta: 0.55, tb: 0.45 }),
  ...PAIR('D5', 'P65', 'Trạng thái\nchờ hoàn tiền', 'Trạng thái\nđã hoàn tiền', { ta: 0.52, tb: 0.48 }),
  // bên trái
  F('P62', 'D7a', 'Nhật ký thao tác', { lp: [262, band(1) - 27] }),
  F('P63', 'D7a', 'Nhật ký thao tác', { lp: [262, band(1) + 26] }),
  ...PAIR('D3', 'P63', 'Số lượng tồn', 'Số lượng tồn mới (trừ kho)', { lpa: [372, band(2) - 16], anca: 'start', lpb: [212, band(2) - 34] }),
  F('P64', 'D3', 'Số lượng tồn mới (hoàn kho)', { lp: [230, band(2) + 22] }),
  F('D6', 'P64', 'Hóa đơn của đơn hàng', { lp: [262, y[3] + 75] }),
  F('P64', 'D7b', 'Nhật ký thao tác', { lp: [340, y[4] - 42], anchor: 'end' }),
  F('P65', 'D7b', 'Nhật ký thao tác', { lp: [365, y[4] + 66], anchor: 'start' }),
];

module.exports = { title: 'DFD dưới đỉnh 6.0', width: 790, height: Math.ceil(y[4] + 82), nodes, edges };
