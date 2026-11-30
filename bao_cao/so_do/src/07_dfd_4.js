// DFD DƯỚI ĐỈNH – TIẾN TRÌNH 4.0 TRA CỨU SÁCH
// Cân bằng với mức đỉnh:
//  KH -> 4.0 "Tiêu chí tra cứu sách" = trang danh mục cần xem + từ khóa + thể loại, khoảng giá, cách sắp xếp + mã sách
//  4.0 -> KH "Thông tin sách" = danh sách sách + kết quả tìm kiếm + danh sách đã lọc + chi tiết sách
//  D3 -> 4.0 "Thông tin sách"
const { S, F, LADDER } = require('./_chung');

const L = LADDER({
  ent: { id: 'KH', label: 'KHÁCH\nHÀNG', x0: 14, x1: 124 },
  px: 440, r: 47, y0: 62, step: 125,
  procs: [
    { id: 'P41', num: '4.1', label: 'Xem danh\nsách sách', inn: 'Trang danh mục cần xem', out: 'Danh sách sách' },
    { id: 'P42', num: '4.2', label: 'Tìm kiếm\nsách', inn: 'Từ khóa tìm kiếm', out: 'Kết quả tìm kiếm' },
    { id: 'P43', num: '4.3', label: 'Lọc, sắp xếp\nsách', inn: 'Thể loại, khoảng giá, cách sắp xếp', out: 'Danh sách sách đã lọc' },
    { id: 'P44', num: '4.4', label: 'Xem chi tiết\nsách', inn: 'Mã sách', out: 'Chi tiết sách, số lượng tồn' },
  ],
});
const y = L.ys;

const nodes = [
  ...L.nodes,
  S('D3', 680, (y[1] + y[2]) / 2, 'D3', 'Sách', { w: 130 }),
];
const edges = [
  ...L.edges,
  F('D3', 'P41', 'Thông tin sách', { t: 0.55 }),
  F('D3', 'P42', 'Thông tin sách', { t: 0.55 }),
  F('D3', 'P43', 'Thông tin sách', { t: 0.55 }),
  F('D3', 'P44', 'Chi tiết sách', { t: 0.55 }),
];

module.exports = { title: 'DFD dưới đỉnh 4.0', width: 770, height: Math.ceil(y[3] + 60), nodes, edges };
