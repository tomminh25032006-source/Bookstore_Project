// DFD DƯỚI ĐỈNH – TIẾN TRÌNH 5.0 ĐẶT HÀNG
// Cân bằng với mức đỉnh:
//  KH -> 5.0 "Thông tin đặt hàng" = sách chọn mua, số lượng + địa chỉ chọn/nhập mới + mã khuyến mãi
//                                 + thông tin đơn đặt hàng (sách, SL, mã KM, địa chỉ, PT thanh toán, ghi chú)
//                                 + mã đơn cần xem + đơn hàng cần hủy
//  5.0 -> KH "Thông tin đơn hàng" = giỏ hàng + địa chỉ giao hàng + kết quả kiểm tra mã
//                                 + đơn hàng đã đặt, thông tin chuyển khoản + trạng thái đơn, hóa đơn
//  D2 <-> 5.0 ("Địa chỉ đã lưu" / "Địa chỉ mới"), D3 -> 5.0, D4 -> 5.0, D5 <-> 5.0, D6 -> 5.0, 5.0 -> D7: giữ nguyên tên
const { S, F, PAIR, LADDER } = require('./_chung');

const L = LADDER({
  ent: { id: 'KH', label: 'KHÁCH\nHÀNG', x0: 14, x1: 124 },
  px: 430, r: 48, y0: 62, step: 142,
  procs: [
    { id: 'P51', num: '5.1', label: 'Quản lý\ngiỏ hàng', inn: 'Sách chọn mua, số lượng', out: 'Giỏ hàng' },
    { id: 'P52', num: '5.2', label: 'Xác định\nđịa chỉ\ngiao hàng', inn: 'Địa chỉ chọn hoặc nhập mới', out: 'Địa chỉ giao hàng' },
    { id: 'P53', num: '5.3', label: 'Kiểm tra mã\nkhuyến mãi', inn: 'Mã khuyến mãi', out: 'Kết quả kiểm tra mã' },
    { id: 'P54', num: '5.4', label: 'Lập đơn\nđặt hàng', inn: 'Thông tin đơn đặt hàng', out: 'Đơn hàng đã đặt,\nthông tin chuyển khoản' },
    { id: 'P55', num: '5.5', label: 'Theo dõi đơn,\nxem hóa đơn', inn: 'Mã đơn cần xem', out: 'Trạng thái đơn,\nhóa đơn bán hàng' },
    { id: 'P56', num: '5.6', label: 'Tự hủy\nđơn hàng', inn: 'Đơn hàng cần hủy' },
  ],
});
const y = L.ys;
const band = (i) => (y[i] + y[i + 1]) / 2;

const nodes = [
  ...L.nodes,
  // bên phải: Sách – Địa chỉ – Nhật ký – Hóa đơn – Đơn hàng
  S('D3', 680, y[0] + 10, 'D3', 'Sách', { w: 120 }),
  S('D2b', 690, y[2] - 6, 'D2', 'Sổ địa chỉ', { w: 140, dup: true }),
  S('D7a', 690, y[3] + 10, 'D7', 'Nhật ký hệ thống', { w: 160 }),
  S('D6', 680, y[4] - 18, 'D6', 'Hóa đơn', { w: 130 }),
  S('D5', 680, y[5] - 12, 'D5', 'Đơn hàng', { w: 130 }),
  // bên trái, xen giữa các hàng
  S('D2', 262, band(1), 'D2', 'Sổ địa chỉ', { w: 140 }),
  S('D4', 262, band(2), 'D4', 'Khuyến mãi', { w: 140 }),
  S('D7b', 262, y[5] + 52, 'D7', 'Nhật ký hệ thống', { w: 150, dup: true }),
];

const edges = [
  ...L.edges,
  // 5.1
  F('D3', 'P51', 'Giá bìa, số lượng tồn', { t: 0.5 }),
  // 5.2
  F('D2', 'P52', 'Địa chỉ đã lưu', { lp: [262, band(1) - 30] }),
  // 5.3
  F('D4', 'P53', 'Thông tin mã khuyến mãi', { lp: [240, band(2) - 30] }),
  // 5.4
  F('D4', 'P54', 'Thông tin mã khuyến mãi', { lp: [240, band(2) + 30] }),
  F('D3', 'P54', 'Giá bìa, số lượng tồn', { t: 0.62 }),
  ...PAIR('D2b', 'P54', 'Địa chỉ đã lưu', 'Địa chỉ mới'),
  F('P54', 'D7a', 'Nhật ký thao tác'),
  { from: 'P54', to: 'D5', sa: [472, y[3] + 22], pts: [[575, y[3] + 22], [575, y[5] - 28]], ea: [615, y[5] - 28], label: 'Đơn hàng mới', lp: [548, y[4] + 28] },
  // 5.5
  F('D6', 'P55', 'Hóa đơn của đơn hàng', { t: 0.48 }),
  F('D5', 'P55', 'Đơn hàng của khách', { t: 0.45 }),
  // 5.6
  ...PAIR('D5', 'P56', 'Đơn hàng của khách', 'Đơn đã hủy'),
  F('P56', 'D7b', 'Nhật ký thao tác', { lp: [262, y[5] + 82] }),
];

module.exports = { title: 'DFD dưới đỉnh 5.0', width: 790, height: Math.ceil(y[5] + 96), nodes, edges };
