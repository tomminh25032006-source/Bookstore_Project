// DFD DƯỚI ĐỈNH – TIẾN TRÌNH 3.0 QUẢN LÝ SÁCH VÀ KHUYẾN MÃI
// Cân bằng với mức đỉnh:
//  NV -> 3.0 "Thông tin sách, khuyến mãi" = TT sách mới + TT sách cần sửa + mã sách cần xóa
//                                          + TT mã KM mới + TT mã KM cần sửa + mã KM cần xóa
//  3.0 -> D3 "Sách cập nhật" = sách mới + TT sách đã sửa + sách bị xóa
//  3.0 -> D4 "Mã khuyến mãi cập nhật" = mã KM mới + mã KM đã sửa + mã KM bị xóa
//  3.0 -> D7 "Nhật ký thao tác"
const { S, F, LADDER } = require('./_chung');

const L = LADDER({
  ent: { id: 'NV', label: 'NHÂN VIÊN\nBÁN HÀNG', x0: 14, x1: 124 },
  px: 430, r: 47, y0: 62, step: 122,
  procs: [
    { id: 'P31', num: '3.1', label: 'Thêm sách', inn: 'Thông tin sách mới' },
    { id: 'P32', num: '3.2', label: 'Sửa thông tin\nsách', inn: 'Thông tin sách cần sửa' },
    { id: 'P33', num: '3.3', label: 'Xóa sách', inn: 'Mã sách cần xóa' },
    { id: 'P34', num: '3.4', label: 'Thêm mã\nkhuyến mãi', inn: 'Thông tin mã khuyến mãi mới' },
    { id: 'P35', num: '3.5', label: 'Sửa mã\nkhuyến mãi', inn: 'Thông tin mã KM cần sửa' },
    { id: 'P36', num: '3.6', label: 'Xóa mã\nkhuyến mãi', inn: 'Mã khuyến mãi cần xóa' },
  ],
});
const y = L.ys;
const band = (i) => (y[i] + y[i + 1]) / 2;
const up = (i) => [262, band(i) - 26];
const dn = (i) => [262, band(i) + 25];

const nodes = [
  ...L.nodes,
  S('D3', 670, y[1], 'D3', 'Sách', { w: 130 }),
  S('D4', 670, y[4], 'D4', 'Khuyến mãi', { w: 140 }),
  S('D7a', 262, band(0), 'D7', 'Nhật ký hệ thống', { w: 150 }),
  S('D7b', 262, band(2), 'D7', 'Nhật ký hệ thống', { w: 150, dup: true }),
  S('D7c', 262, band(4), 'D7', 'Nhật ký hệ thống', { w: 150, dup: true }),
];

const edges = [
  ...L.edges,
  F('P31', 'D3', 'Sách mới'),
  F('P32', 'D3', 'Thông tin sách đã sửa'),
  F('P33', 'D3', 'Sách bị xóa'),
  F('P34', 'D4', 'Mã khuyến mãi mới'),
  F('P35', 'D4', 'Mã KM đã sửa'),
  F('P36', 'D4', 'Mã khuyến mãi bị xóa'),
  F('P31', 'D7a', 'Nhật ký thao tác', { lp: up(0) }),
  F('P32', 'D7a', 'Nhật ký thao tác', { lp: dn(0) }),
  F('P33', 'D7b', 'Nhật ký thao tác', { lp: up(2) }),
  F('P34', 'D7b', 'Nhật ký thao tác', { lp: dn(2) }),
  F('P35', 'D7c', 'Nhật ký thao tác', { lp: up(4) }),
  F('P36', 'D7c', 'Nhật ký thao tác', { lp: dn(4) }),
];

module.exports = { title: 'DFD dưới đỉnh 3.0', width: 770, height: Math.ceil(y[5] + 60), nodes, edges };
