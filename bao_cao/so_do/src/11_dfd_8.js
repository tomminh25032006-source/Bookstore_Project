// DFD DƯỚI ĐỈNH – TIẾN TRÌNH 8.0 THỐNG KÊ, BÁO CÁO
// Cân bằng với mức đỉnh:
//  NV -> 8.0 "Tiêu chí thống kê" = khoảng thời gian, kiểu thống kê + khoảng thời gian, số lượng + ngưỡng tồn kho
//  8.0 -> NV "Báo cáo thống kê" = báo cáo doanh thu + danh sách sách bán chạy + danh sách sách sắp hết
//  D6 -> 8.0 "Doanh thu, hóa đơn đã lập"; D5 -> 8.0 "Số liệu đơn hàng"; D3 -> 8.0 "Thông tin sách, tồn kho"
const { S, F, LADDER } = require('./_chung');

const L = LADDER({
  ent: { id: 'NV', label: 'NHÂN VIÊN\nBÁN HÀNG', x0: 14, x1: 124 },
  px: 440, r: 50, y0: 66, step: 150,
  procs: [
    { id: 'P81', num: '8.1', label: 'Thống kê\ndoanh thu', inn: 'Khoảng thời gian, kiểu thống kê', out: 'Báo cáo doanh thu' },
    { id: 'P82', num: '8.2', label: 'Thống kê\nsách bán chạy', inn: 'Khoảng thời gian, số lượng', out: 'Danh sách sách bán chạy' },
    { id: 'P83', num: '8.3', label: 'Thống kê\nsách sắp\nhết hàng', inn: 'Ngưỡng tồn kho', out: 'Danh sách sách sắp hết' },
  ],
});
const y = L.ys;

const nodes = [
  ...L.nodes,
  S('D6', 690, y[0], 'D6', 'Hóa đơn', { w: 130 }),
  S('D6b', 262, (y[0] + y[1]) / 2, 'D6', 'Hóa đơn', { w: 130, dup: true }),
  S('D5', 690, y[1] - 28, 'D5', 'Đơn hàng', { w: 130 }),
  S('D3', 690, (y[1] + y[2]) / 2 + 18, 'D3', 'Sách', { w: 130 }),
];
const edges = [
  ...L.edges,
  F('D6', 'P81', 'Doanh thu'),
  F('D6b', 'P82', 'Hóa đơn đã lập', { lp: [262, (y[0] + y[1]) / 2 + 30] }),
  F('D5', 'P81', 'Số đơn theo trạng thái', { t: 0.5 }),
  F('D5', 'P82', 'Chi tiết đơn hàng'),
  F('D3', 'P82', 'Thông tin sách', { t: 0.55 }),
  F('D3', 'P83', 'Số lượng tồn', { t: 0.5 }),
];

module.exports = { title: 'DFD dưới đỉnh 8.0', width: 790, height: Math.ceil(y[2] + 62), nodes, edges };
