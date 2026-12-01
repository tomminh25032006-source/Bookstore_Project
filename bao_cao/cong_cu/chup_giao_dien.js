// =====================================================================
// CHỤP ẢNH GIAO DIỆN CHO BÁO CÁO
// Yêu cầu: backend chạy ở http://localhost:8080 (nên trỏ vào CSDL demo riêng),
//          frontend chạy ở http://localhost:5173 (npm run dev).
// Chạy:  node cong_cu/chup_giao_dien.js          -> tạo dữ liệu demo (1 lần) + chụp tất cả
//        node cong_cu/chup_giao_dien.js n04       -> chỉ chụp ảnh có tên bắt đầu bằng n04
// Ảnh lưu ở anh_giao_dien/<ten>.png
// =====================================================================
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const API = process.env.API || 'http://localhost:8080/api';
const WEB = process.env.WEB || 'http://localhost:5173';
const OUT = path.resolve(__dirname, '..', 'anh_giao_dien');
const MK = '123456';

async function call(method, url, body, token) {
  const res = await fetch(API + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, ...json };
}
async function login(u, p = MK) {
  const r = await call('POST', '/auth/login', { tenDangNhap: u, matKhau: p });
  return r.data; // { accessToken, user }
}

// ---------------------------------------------------------------- kịch bản demo
async function taoDuLieuDemo() {
  const nv = await login('nv01');
  const ds = await call('GET', '/staff/orders?size=50', null, nv.accessToken);
  const ma = (ds.data?.items || []).map((o) => o.maDon);
  if (ma.length > 5) { console.log('Dữ liệu demo đã có, bỏ qua bước tạo'); return; }

  const kh1 = await login('khach01');
  const kh2 = await login('khach02');
  const t1 = kh1.accessToken, t2 = kh2.accessToken, tn = nv.accessToken;

  // khach01: đơn COD dùng KM10, đơn chuyển khoản giao tới địa chỉ mới (lưu vào sổ)
  const d1 = await call('POST', '/orders', { items: [{ maSach: 'S002', soLuong: 1 }, { maSach: 'S005', soLuong: 1 }], maKM: 'KM10', maDC: 'DC001', ghiChu: 'Giao giờ hành chính', phuongThucTT: 'COD' }, t1);
  const d2 = await call('POST', '/orders', {
    items: [{ maSach: 'S007', soLuong: 2 }, { maSach: 'S010', soLuong: 1 }],
    giaoHang: { tenNguoiNhan: 'Nguyễn Văn An', soDienThoai: '0912345678', diaChiCuThe: '105 Bà Huyện Thanh Quan', phuongXa: 'Phường Xuân Hòa', tinhThanh: 'TP. Hồ Chí Minh' },
    luuDiaChi: true, phuongThucTT: 'BANK_TRANSFER',
  }, t1);
  // khach02: 1 đơn tự hủy, 1 đơn chờ duyệt
  const d3 = await call('POST', '/orders', { items: [{ maSach: 'S011', soLuong: 3 }], maDC: 'DC003', phuongThucTT: 'COD' }, t2);
  await call('PATCH', `/orders/my/${d3.data.maDon}/cancel`, null, t2);
  const d4 = await call('POST', '/orders', { items: [{ maSach: 'S004', soLuong: 1 }, { maSach: 'S009', soLuong: 1 }], maDC: 'DC003', phuongThucTT: 'COD' }, t2);
  // khach01: 1 đơn chuyển khoản chưa thanh toán (để chụp mã QR) + 1 đơn chuyển khoản hủy để chụp Chờ hoàn tiền
  const d5 = await call('POST', '/orders', { items: [{ maSach: 'S008', soLuong: 1 }, { maSach: 'S003', soLuong: 2 }], maDC: 'DC001', phuongThucTT: 'BANK_TRANSFER' }, t1);
  const d6 = await call('POST', '/orders', { items: [{ maSach: 'S001', soLuong: 1 }], maDC: 'DC001', phuongThucTT: 'BANK_TRANSFER' }, t1);

  // nhân viên: xác nhận tiền DH005 -> duyệt -> lập HĐ; duyệt đơn COD -> lập HĐ; xác nhận + duyệt đơn CK mới (chưa lập HĐ)
  await call('PATCH', '/staff/orders/DH005/confirm-payment', null, tn);
  await call('PATCH', '/staff/orders/DH005/approve', null, tn);
  await call('POST', '/staff/invoices', { maDon: 'DH005' }, tn);
  await call('PATCH', `/staff/orders/${d1.data.maDon}/approve`, null, tn);
  await call('POST', '/staff/invoices', { maDon: d1.data.maDon }, tn);
  await call('PATCH', `/staff/orders/${d2.data.maDon}/confirm-payment`, null, tn);
  await call('PATCH', `/staff/orders/${d2.data.maDon}/approve`, null, tn);
  await call('PATCH', `/staff/orders/${d6.data.maDon}/confirm-payment`, null, tn);
  await call('PATCH', `/staff/orders/${d6.data.maDon}/cancel`, null, tn);
  const thieu = await call('PATCH', '/staff/orders/DH003/approve', null, tn); // không đủ hàng
  console.log('Duyệt DH003 ->', thieu.code);

  // đăng nhập sai / tài khoản bị khóa (để nhật ký có bản ghi thất bại)
  await call('POST', '/auth/login', { tenDangNhap: 'nv01', matKhau: 'sai-mat-khau' });
  await call('POST', '/auth/login', { tenDangNhap: 'khach03', matKhau: MK });

  // admin: thêm nv02, phân quyền, khóa rồi mở khóa
  const ad = await login('admin');
  const nv2 = await call('POST', '/admin/users', { tenDangNhap: 'nv02', matKhau: MK, vaiTro: 'STAFF' }, ad.accessToken);
  if (nv2.data) {
    await call('PATCH', `/admin/users/${nv2.data.maTK}/lock`, null, ad.accessToken);
    await call('PATCH', `/admin/users/${nv2.data.maTK}/unlock`, null, ad.accessToken);
  }
  console.log('Đã tạo đơn', d1.data?.maDon, d2.data?.maDon, d3.data?.maDon, d4.data?.maDon, d5.data?.maDon);
}

// ---------------------------------------------------------------- chụp
function findChrome() {
  return ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const only = process.argv[2];
  fs.mkdirSync(OUT, { recursive: true });
  await taoDuLieuDemo();

  const sessions = {};
  for (const u of ['khach01', 'nv01', 'admin']) sessions[u] = await login(u);
  const tn = sessions.nv01.accessToken;
  const orders = (await call('GET', '/staff/orders?size=50&sort=ngayDat,desc', null, tn)).data.items;
  const ck = orders.find((o) => o.phuongThucTT === 'BANK_TRANSFER' && o.trangThaiTT === 'UNPAID' && o.trangThai === 'PENDING' && o.tenDangNhap === 'khach01');
  const canHD = orders.find((o) => o.trangThai === 'APPROVED' && !o.maHoaDon);
  const invoices = (await call('GET', '/staff/invoices?size=20', null, tn)).data.items;
  const hd = invoices[0];
  const sach = async (m) => (await call('GET', '/books/' + m)).data;
  const cart = { state: { items: [{ book: await sach('S001'), soLuong: 1 }, { book: await sach('S009'), soLuong: 2 }] }, version: 0 };

  const shots = [
    // ---- người mua hàng
    { name: 's01_trang_chu', user: 'khach01', url: '/', full: 1500 },
    { name: 's02_danh_sach_sach', user: 'khach01', url: '/books?minPrice=50000&maxPrice=200000&sort=giaBia,asc', full: 1300 },
    { name: 's03_chi_tiet_sach', user: 'khach01', url: '/books/S005' },
    { name: 's04_gio_hang', user: 'khach01', url: '/cart', cart: true },
    { name: 's05_thanh_toan', user: 'khach01', url: '/checkout', cart: true, full: 1300 },
    { name: 's06_don_hang_cua_toi', user: 'khach01', url: '/my-orders' },
    { name: 's07_don_chuyen_khoan_qr', user: 'khach01', url: '/my-orders/' + (ck ? ck.maDon : 'DH001'), full: 1400 },
    { name: 's08_so_dia_chi', user: 'khach01', url: '/account?tab=addresses' },
    { name: 's09_dang_nhap', user: null, url: '/login' },
    { name: 's10_dang_ky', user: null, url: '/register' },
    // ---- nhân viên bán hàng
    { name: 'n01_tong_quan_nhan_vien', user: 'nv01', url: '/staff/dashboard', full: 1200 },
    { name: 'n02_quan_ly_sach', user: 'nv01', url: '/staff/books' },
    { name: 'n03_them_sach', user: 'nv01', url: '/staff/books', click: '+ Thêm sách' },
    { name: 'n04_quan_ly_don_hang', user: 'nv01', url: '/staff/orders' },
    { name: 'n05_chi_tiet_don_thieu_hang', user: 'nv01', url: '/staff/orders/DH003' },
    { name: 'n06_lap_hoa_don', user: 'nv01', url: '/staff/invoices/new?maDon=' + (canHD ? canHD.maDon : 'DH002') },
    { name: 'n07_tra_cuu_hoa_don', user: 'nv01', url: '/staff/invoices' },
    { name: 'n08_xem_in_hoa_don', user: 'nv01', url: '/staff/invoices/' + (hd ? hd.maHoaDon : 'HD001'), full: 1300 },
    { name: 'n09_khuyen_mai', user: 'nv01', url: '/staff/promotions' },
    { name: 'n10_bao_cao_thong_ke', user: 'nv01', url: '/staff/reports', full: 1500 },
    // ---- quản trị viên
    { name: 'a01_dang_nhap_admin', user: null, url: '/admin/login' },
    { name: 'a02_tong_quan_admin', user: 'admin', url: '/admin/dashboard', full: 1200 },
    { name: 'a03_quan_ly_tai_khoan', user: 'admin', url: '/admin/users' },
    { name: 'a04_nhat_ky_he_thong', user: 'admin', url: '/admin/logs', full: 1200 },
  ].filter((s) => !only || s.name.startsWith(only));

  const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ['--no-sandbox', '--lang=vi-VN'], env: { ...process.env, LANG: 'vi_VN.UTF-8' } });
  for (const s of shots) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 860, deviceScaleFactor: 1.25 });
    const sess = s.user ? sessions[s.user] : null;
    await page.evaluateOnNewDocument((auth, cartState) => {
      localStorage.clear();
      if (auth) localStorage.setItem('bookstore-auth', JSON.stringify({ state: { token: auth.accessToken, user: auth.user }, version: 0 }));
      if (cartState) localStorage.setItem('bookstore-cart', JSON.stringify(cartState));
    }, sess, s.cart ? cart : null);
    await page.goto(WEB + s.url, { waitUntil: 'networkidle2', timeout: 30000 });
    await sleep(1200);
    if (s.click) {
      const clicked = await page.evaluate((txt) => {
        const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === txt);
        if (b) { b.click(); return true; }
        return false;
      }, s.click);
      if (!clicked) console.log('  (không thấy nút', s.click, ')');
      await sleep(800);
    }
    const file = path.join(OUT, s.name + '.png');
    if (s.full) {
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.setViewport({ width: 1440, height: Math.min(h, s.full), deviceScaleFactor: 1.25 });
      await sleep(400);
    }
    await page.screenshot({ path: file });
    console.log('Đã chụp', s.name);
    await page.close();
  }
  await browser.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
