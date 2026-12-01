# TASK_03 – Chỉnh giao diện khu nhân viên (hóa đơn, đơn hàng)

**Trạng thái:** Chờ kiểm
**Nhánh:** `feat/giao-hang`
**Cần có trước:** TASK_01, TASK_02 (Chờ kiểm)
**Nguồn:** góp ý của người dùng sau khi xem màn hình "Tra cứu hóa đơn" và "Quản lý đơn hàng".

## Mục tiêu

Sửa các điểm gây khó chịu khi nhìn ở khu nhân viên, cho khớp luồng mới (hóa đơn lập khi giao thành công).

## Được đọc

- `frontend/src/**`

## Được ghi

- `frontend/src/pages/staff/InvoiceListPage.tsx`
- `frontend/src/pages/staff/OrderManagePage.tsx`
- `frontend/src/components/ui/StatusTabs.tsx` (thêm prop tùy chọn, không đổi cách dùng cũ)
- `frontend/src/styles/global.css`
- `docs/04_thiet_ke_frontend.md`
- `docs/task/TASK_03_chinh_giao_dien_nhan_vien.md`, `docs/task/README.md`

## Việc cần làm

### A. Trang hóa đơn (`/staff/invoices`)
1. Tiêu đề "Tra cứu hóa đơn" → **"Danh sách hóa đơn"**; mô tả: "Hóa đơn được lập khi đơn hàng giao thành công".
2. Bỏ nút "+ Lập hóa đơn" ở đầu trang: theo luồng mới hóa đơn chỉ lập qua nút "Giao thành công" của đơn đang giao, nút này dễ gây hiểu nhầm.
3. Mặc định **hiện tất cả thời gian** (ô ngày để trống). Nút "Xem tất cả thời gian" đổi thành "Bỏ lọc ngày", chỉ hiện khi đang lọc theo ngày.

### B. Trang đơn hàng (`/staff/orders`)
1. Vào trang mặc định ở tab **Tất cả** (sắp xếp mới nhất trước); tab "Chờ duyệt" vẫn sắp đơn cũ nhất trước.
2. Tab **Chờ duyệt** có **chấm tròn đỏ kèm số đơn** khi có đơn chờ duyệt; không có thì không hiện.
3. Chip **Chờ hoàn tiền** cũng hiện số đơn cần hoàn tiền (cùng kiểu chấm đỏ) vì cũng là việc nhân viên phải xử lý.
4. `StatusTabs`: thêm prop tùy chọn `counts?: Partial<Record<OrderStatus, number>>`; trang của khách không truyền nên không đổi.

### C. Dev tool
1. Nút nổi "Dev tool" đang che góc bảng: thu nhỏ nút và chừa khoảng trống phía dưới nội dung khu nhân viên để không che dữ liệu.

### D. Tài liệu
1. `docs/04`: cập nhật tên trang "Danh sách hóa đơn", tab mặc định "Tất cả" và chấm đếm đơn.

## Tiêu chí xong

- [x] `npm run typecheck` và `npm run build` không lỗi.
- [ ] `/staff/invoices`: tiêu đề "Danh sách hóa đơn", không còn nút "+ Lập hóa đơn", vào trang thấy hóa đơn mọi ngày. *(Code xong; API không lọc ngày trả 8 hóa đơn, lọc hôm nay 4. Chưa xem trên trình duyệt.)*
- [ ] `/staff/orders`: vào trang ở tab "Tất cả"; tab "Chờ duyệt" có chấm đỏ đúng số đơn chờ duyệt (so với `GET /api/staff/orders?trangThai=PENDING` → `totalItems`). *(Số đếm lấy đúng từ `totalItems`; hiện CSDL có 0 đơn chờ duyệt nên chưa thấy chấm, chip Chờ hoàn tiền = 2.)*
- [x] Trang "Đơn hàng của tôi" của khách hiển thị tab như cũ (không truyền `counts`, code không đổi).
- [ ] Nút Dev tool không che hàng cuối của bảng. *(Đã thu nhỏ nút và chừa 80px dưới nội dung; chưa xem trên trình duyệt.)*

## Báo cáo khi xong

**Ngày:** 2026-12-01 · **Nhánh:** `feat/giao-hang` (chưa commit)

- `npm run typecheck`, `npm run build`: không lỗi.
- API (backend đang chạy): đơn chờ duyệt = 0, đơn chờ hoàn tiền = 2, hóa đơn mọi ngày = 8, hóa đơn hôm nay = 4.
- Điều chỉnh khi làm: khi bấm chip "Chờ hoàn tiền", tab "Đã hủy" sáng theo (trước đây tab "Tất cả" sáng dù đang lọc đơn hủy); bấm chip lần nữa quay về "Tất cả" thay vì "Chờ duyệt".
- Chưa làm: chưa xem trên trình duyệt. Muốn thấy chấm đỏ ở "Chờ duyệt" cần có đơn chờ duyệt (khách đặt đơn, hoặc Dev tool → "+ Đơn mẫu").
- **Ghi chú sau TASK_04:** mục B (tab mặc định "Tất cả", chấm đỏ trên tab / chip) và C (nút Dev tool) được thay bằng Kanban, nút thông báo "Chờ hoàn tiền" và việc gỡ Dev tool. Mục A (trang hóa đơn) giữ nguyên.
