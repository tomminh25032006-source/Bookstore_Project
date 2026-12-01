// SƠ ĐỒ PHÂN RÃ CHỨC NĂNG (BFD)
// Quy tắc đã kiểm:
//  - Phân rã theo CHỨC NĂNG, không theo người dùng (không có ô "Admin", "Nhân viên" trong cây)
//  - Tên chức năng = động từ + bổ ngữ; mỗi chức năng cha có >= 2 chức năng con
//  - Số hiệu trùng với số hiệu tiến trình trong DFD mức đỉnh (1.0..8.0) và DFD dưới đỉnh (x.1, x.2 ...)
// Muốn đổi tên / thêm chức năng: chỉ sửa mảng CAY bên dưới rồi chạy lại "npm run so-do".
const CAY = [
  ['Quản trị\nhệ thống', ['Tra cứu tài khoản', 'Thêm tài khoản', 'Sửa thông tin tài khoản', 'Phân quyền tài khoản', 'Đặt lại mật khẩu', 'Khóa, mở khóa tài khoản', 'Theo dõi nhật ký hệ thống']],
  ['Quản lý tài khoản\ncá nhân', ['Đăng ký tài khoản', 'Đăng nhập hệ thống', 'Cập nhật hồ sơ, đổi mật khẩu', 'Quản lý sổ địa chỉ']],
  ['Quản lý sách\nvà khuyến mãi', ['Thêm sách', 'Sửa thông tin sách', 'Xóa sách', 'Thêm mã khuyến mãi', 'Sửa mã khuyến mãi', 'Xóa mã khuyến mãi']],
  ['Tra cứu sách', ['Xem danh sách sách', 'Tìm kiếm sách', 'Lọc, sắp xếp sách', 'Xem chi tiết sách']],
  ['Đặt hàng', ['Quản lý giỏ hàng', 'Xác định địa chỉ giao hàng', 'Kiểm tra mã khuyến mãi', 'Lập đơn đặt hàng', 'Theo dõi đơn, xem hóa đơn', 'Tự hủy đơn hàng']],
  ['Xử lý đơn hàng', ['Tra cứu đơn hàng', 'Xác nhận thanh toán chuyển khoản', 'Duyệt đơn hàng', 'Hủy đơn hàng', 'Xác nhận hoàn tiền']],
  ['Quản lý hóa đơn', ['Lập hóa đơn', 'In hóa đơn', 'Tra cứu hóa đơn']],
  ['Thống kê,\nbáo cáo', ['Thống kê doanh thu', 'Thống kê sách bán chạy', 'Thống kê sách sắp hết hàng']],
];

const COLW = 152;           // bề rộng 1 cột
const GW = 140, LW = 126;   // bề rộng ô cấp 1, ô lá
const FS_G = 13, FS_L = 12.5;
const MARGIN = 16;
const W = MARGIN * 2 + COLW * CAY.length;

// ngắt dòng gần đúng theo bề rộng chữ Arial
function wrap(text, maxW, fs) {
  if (text.includes('\n')) return text; // đã tự ngắt dòng
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  const width = (s) => s.length * fs * 0.53;
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (width(t) <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines.join('\n');
}

const nodes = [];
const lines = [];
const ROOT_Y = 34, ROOT_H = 52;
const BUS_Y = ROOT_Y + ROOT_H / 2 + 22;
const G_Y = BUS_Y + 22 + 30; // tâm ô cấp 1
const G_H = 52;

nodes.push({ id: 'root', type: 'box', x: W / 2, y: ROOT_Y, w: 420, h: ROOT_H, bold: true, fs: 15, fill: '#dbe7f7', sw: 1.8,
  label: 'HỆ THỐNG QUẢN LÝ BÁN SÁCH\n(Selling_Book_Management)' });
lines.push({ pts: [[W / 2, ROOT_Y + ROOT_H / 2], [W / 2, BUS_Y]] });

let maxBottom = 0;
CAY.forEach(([ten, cons], i) => {
  const cx = MARGIN + COLW * i + COLW / 2;
  const so = i + 1;
  nodes.push({ id: `g${so}`, type: 'box', x: cx, y: G_Y, w: GW, h: G_H, bold: true, fs: FS_G, fill: '#eef3fb', sw: 1.6,
    label: wrap(`${so}. ${ten}`, GW - 12, FS_G) });
  lines.push({ pts: [[cx, BUS_Y], [cx, G_Y - G_H / 2]] });
  // cột lá: trục dọc bên trái, ô lá lệch phải
  const spineX = cx - GW / 2 + 10;
  const leafX = spineX + 10 + LW / 2;
  let y = G_Y + G_H / 2 + 16;
  let lastMid = y;
  cons.forEach((c, j) => {
    const label = wrap(`${so}.${j + 1} ${c}`, LW - 12, FS_L);
    const n = label.split('\n').length;
    const h = n * FS_L * 1.22 + 14;
    const cy = y + h / 2;
    nodes.push({ id: `l${so}_${j + 1}`, type: 'box', x: leafX, y: cy, w: LW, h, fs: FS_L, anchor: 'start', tdx: -LW / 2 + 7, label });
    lines.push({ pts: [[spineX, cy], [leafX - LW / 2, cy]] });
    lastMid = cy;
    y += h + 10;
  });
  lines.push({ pts: [[spineX, G_Y + G_H / 2], [spineX, lastMid]] });
  maxBottom = Math.max(maxBottom, y);
});
// thanh ngang nối các nhánh cấp 1
const x1 = MARGIN + COLW / 2, x8 = MARGIN + COLW * (CAY.length - 1) + COLW / 2;
lines.push({ pts: [[x1, BUS_Y], [x8, BUS_Y]] });

module.exports = { title: 'Sơ đồ phân rã chức năng', width: W, height: Math.ceil(maxBottom + 6), nodes, lines, edges: [] };
