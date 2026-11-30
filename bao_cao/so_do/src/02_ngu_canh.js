// SƠ ĐỒ NGỮ CẢNH (DFD mức 0)
// Quy tắc: 1 tiến trình duy nhất (số 0) = toàn hệ thống, chỉ có tác nhân ngoài,
// KHÔNG có kho dữ liệu. Mỗi mũi tên là 1 luồng dữ liệu (danh từ).
// Các luồng gộp (VD "Thông tin đặt hàng") được định nghĩa trong Từ điển luồng dữ liệu (báo cáo mục 2.4).
const W = 1180, H = 470;
const CX = 590, CY = 235, R = 215;

// làn mũi tên bên trái (Khách hàng ở trên, Quản trị viên ở dưới) và bên phải (Nhân viên)
const STEP = 34;
const D = CY - 330; // dời toàn bộ làn theo tâm đường tròn
const leftKH = [158, 192, 226, 260, 294, 328].map((y) => y + D);
const leftAD = [400, 434, 468, 502].map((y) => y + D);
const rightNV = [194, 228, 262, 296, 330, 364, 398, 432, 466].map((y) => y + D);

const KHX = 95, NVX = W - 95;
const nodes = [
  { id: 'HT', type: 'process', x: CX, y: CY, r: R, num: '0', nfs: 20, fs: 19, label: 'HỆ THỐNG QUẢN LÝ\nBÁN SÁCH\n\n(Selling_Book_Management)' },
  { id: 'KH', type: 'entity', x: KHX, y: (leftKH[0] + leftKH[5]) / 2, w: 150, h: leftKH[5] - leftKH[0] + 34, label: 'KHÁCH HÀNG\n(Người mua hàng)', fs: 14 },
  { id: 'AD', type: 'entity', x: KHX, y: (leftAD[0] + leftAD[3]) / 2, w: 150, h: leftAD[3] - leftAD[0] + 34, label: 'QUẢN TRỊ VIÊN\n(Admin)', fs: 14 },
  { id: 'NV', type: 'entity', x: NVX, y: (rightNV[0] + rightNV[8]) / 2, w: 150, h: rightNV[8] - rightNV[0] + 34, label: 'NHÂN VIÊN\nBÁN HÀNG', fs: 14 },
];

// mũi tên ngang: từ cạnh hộp tác nhân tới đường tròn
function lane(from, to, y, label) {
  const ent = from === 'HT' ? to : from;
  const ex = ent === 'NV' ? NVX : KHX;
  const dx = Math.sqrt(Math.max(0, R * R - (y - CY) ** 2));
  const cxEdge = ent === 'NV' ? CX + dx - 20 : CX - dx + 20; // điểm neo bên trong đường tròn
  const sa = from === 'HT' ? [cxEdge, y] : [ex, y];
  const ea = from === 'HT' ? [ex, y] : [cxEdge, y];
  const boxEdge = ent === 'NV' ? NVX - 75 : KHX + 75;
  const circEdge = ent === 'NV' ? CX + dx : CX - dx;
  return { from, to, sa, ea, label, lp: [(boxEdge + circEdge) / 2, y - 9] };
}

const edges = [
  lane('KH', 'HT', leftKH[0], 'Thông tin tài khoản cá nhân'),
  lane('HT', 'KH', leftKH[1], 'Kết quả xử lý tài khoản'),
  lane('KH', 'HT', leftKH[2], 'Tiêu chí tra cứu sách'),
  lane('HT', 'KH', leftKH[3], 'Thông tin sách'),
  lane('KH', 'HT', leftKH[4], 'Thông tin đặt hàng'),
  lane('HT', 'KH', leftKH[5], 'Thông tin đơn hàng'),

  lane('AD', 'HT', leftAD[0], 'Thông tin tài khoản cá nhân'),
  lane('HT', 'AD', leftAD[1], 'Kết quả xử lý tài khoản'),
  lane('AD', 'HT', leftAD[2], 'Thông tin quản trị hệ thống'),
  lane('HT', 'AD', leftAD[3], 'Kết quả quản trị hệ thống'),

  lane('NV', 'HT', rightNV[0], 'Thông tin tài khoản cá nhân'),
  lane('HT', 'NV', rightNV[1], 'Kết quả xử lý tài khoản'),
  lane('NV', 'HT', rightNV[2], 'Thông tin sách, khuyến mãi'),
  lane('NV', 'HT', rightNV[3], 'Thông tin xử lý đơn hàng'),
  lane('HT', 'NV', rightNV[4], 'Thông tin đơn hàng cần xử lý'),
  lane('NV', 'HT', rightNV[5], 'Thông tin lập, tra cứu hóa đơn'),
  lane('HT', 'NV', rightNV[6], 'Hóa đơn bán hàng'),
  lane('NV', 'HT', rightNV[7], 'Tiêu chí thống kê'),
  lane('HT', 'NV', rightNV[8], 'Báo cáo thống kê'),
];

module.exports = { title: 'Sơ đồ ngữ cảnh', width: W, height: H, nodes, edges };
