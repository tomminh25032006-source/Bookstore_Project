# TASK_04 – Gỡ Dev tool, trang Đơn hàng dạng Kanban + Danh sách, nút thông báo "Chờ hoàn tiền"

**Trạng thái:** Chờ kiểm
**Nhánh:** `feat/giao-hang`
**Cần có trước:** TASK_01, TASK_03 (Chờ kiểm)

## Mục tiêu

- Bỏ Dev tool vì trùng với các nút nhân viên (QĐ-12).
- Trang `/staff/orders` xem được cả luồng đơn trong một lượt (Kanban), vẫn giữ chế độ Danh sách để tra cứu lịch sử.
- "Chờ hoàn tiền" thành nút thông báo ở đầu trang, xử lý hoàn tiền ngay trong ô xổ xuống.

## Quyết định (ghi thêm vào `docs/task/README.md`)

| # | Quyết định | Lý do |
|---|---|---|
| QĐ-12 | **Gỡ Dev tool** (thay QĐ-8, 9, 10; TASK_02 → Hủy) | Nhà sách tự giao nên vai "giao hàng" trong Dev tool chính là nút của nhân viên; Kanban đã cho thấy cả luồng |
| QĐ-13 | **Nhân viên** xác nhận giao thành công / thất bại, khách không bấm "Đã nhận hàng" | Người giao là nhân viên nhà sách, thu tiền COD; chờ khách bấm thì đơn có thể kẹt mãi ở Đang giao; giao thất bại chỉ nhà sách biết |
| QĐ-14 | Trang Đơn hàng có 2 chế độ: **Bảng (Kanban)** mặc định để xử lý hằng ngày, **Danh sách** để tra cứu; nhớ chế độ đã chọn | Không phải nhảy tab qua lại |
| QĐ-15 | Kanban **dùng nút**, không kéo thả | Kéo thả dễ bỏ bước / kéo nhầm vào Đã hủy; Giao thành công vẫn phải mở trang lập hóa đơn |
| QĐ-16 | Cột **Hoàn thành**, **Đã hủy** hiện **20 đơn mới nhất** (theo ngày đặt) + link "Xem tất cả (N)" sang Danh sách | Đổi từ "7 ngày gần nhất" đã bàn: bộ lọc ngày của API tính theo **ngày đặt**, đơn đặt 10 ngày trước mà hôm nay mới giao xong sẽ không hiện – dễ hiểu nhầm |

## Được đọc

- `docs/task/README.md`, `docs/task/TASK_0*.md`
- `backend/**`, `frontend/src/**`

## Được ghi

**Gỡ Dev tool**
- Xóa: `backend/src/main/java/com/bookstore/modules/devtools/`, `backend/src/test/java/com/bookstore/modules/devtools/`, `frontend/src/features/devtools/`, `frontend/src/api/devtools.api.ts`
- `backend/pom.xml`, `backend/src/main/resources/application.yml`, `backend/src/main/java/com/bookstore/modules/audit/service/AuditLogService.java` (trả về như trước TASK_02)
- `frontend/src/layouts/DashboardLayout.tsx`, `frontend/src/constants/queryKeys.ts`

**Kanban + Danh sách + nút thông báo**
- `frontend/src/pages/staff/OrderManagePage.tsx`
- `frontend/src/features/order/components/OrderBoard.tsx` (mới)
- `frontend/src/features/order/components/OrderCard.tsx` (mới)
- `frontend/src/features/order/components/RefundNotice.tsx` (mới)
- `frontend/src/features/order/components/StaffOrderActions.tsx`
- `frontend/src/components/ui/StatusTabs.tsx` (bỏ prop `counts` thêm ở TASK_03 vì trang nhân viên không còn dùng tab)
- `frontend/src/styles/global.css`

**Tài liệu**
- `README.md`, `docs/01_kien_truc_he_thong.md`, `docs/03_thiet_ke_api.md`, `docs/04_thiet_ke_frontend.md`
- `docs/task/README.md`, `docs/task/TASK_02_dev_tool_mo_phong.md`, `docs/task/TASK_03_chinh_giao_dien_nhan_vien.md`, `docs/task/TASK_04_kanban_don_hang.md`

## Việc cần làm

### A. Gỡ Dev tool
1. Xóa các thư mục / file ở mục "Được ghi".
2. `pom.xml`: bỏ `<systemPropertyVariables>`. `application.yml`: bỏ khóa `app.dev-tools`. `AuditLogService`: bỏ import và đoạn thêm tiền tố `[Mô phỏng]`.
3. `DashboardLayout`: bỏ `DevToolsButton`. `queryKeys`: bỏ `devStatus`, `devOrders`, `devSnapshot`.
4. `global.css`: bỏ khối "Dev tool mô phỏng đơn hàng" và rule `.dash:has(.devtools-fab)`. Giữ `.count-dot` (dùng cho nút thông báo).
5. `README.md`: bỏ mục "Dev tool mô phỏng đơn hàng". `docs/01`: bỏ "QĐ-11 Dev tool". `docs/03`: bỏ §7.3.
6. Task: TASK_02 → **Hủy** (ghi lý do QĐ-12); README task ghi QĐ-12 → QĐ-16, gạch QĐ-8/9/10.
7. Giữ `OrderProgress.tsx` (trang khách đang dùng).

### B. Chế độ xem
1. `OrderManagePage`: tiêu đề "Quản lý đơn hàng"; bên phải tiêu đề: **nút thông báo "Chờ hoàn tiền"** (mục D) và **nút chuyển "Bảng | Danh sách"** dùng kiểu `.segmented` có sẵn.
2. Lưu chế độ trong `localStorage` khóa `staffOrders.view` (bọc try/catch, lỗi thì mặc định "Bảng").
3. Ô tìm "Mã đơn / khách hàng" dùng chung cho cả hai chế độ.

### C. Kanban (`OrderBoard`, `OrderCard`)
1. 5 cột theo thứ tự: Chờ duyệt · Đã duyệt · Đang giao · Hoàn thành · Đã hủy. Mỗi cột 1 truy vấn `useStaffOrders({ trangThai, keyword })`:
   - Chờ duyệt, Đã duyệt, Đang giao: `size 50`, đơn **cũ nhất trước** (xử lý trước). Còn nhiều hơn 50 thì cuối cột ghi "Còn N đơn – xem ở Danh sách".
   - Hoàn thành, Đã hủy: `size 20`, mới nhất trước; cuối cột link **"Xem tất cả (N)"** → chuyển sang Danh sách với trạng thái đó.
2. Đầu cột: tên trạng thái + **số đơn** (`totalItems`). Cột Chờ duyệt có số > 0 thì số hiện bằng chấm đỏ `.count-dot`.
3. Thẻ đơn (`OrderCard`): mã đơn (bấm → `/staff/orders/{maDon}`), khách, thời gian đặt, tổng tiền, badge phương thức/trạng thái thanh toán; cảnh báo nhỏ: "Chưa nhận tiền" (CK chưa thanh toán, chưa hủy), "Chờ hoàn tiền", mã hóa đơn nếu có.
4. Nút trên thẻ: dùng lại `StaffOrderActions` với prop mới `layout="card"`:
   - **Một nút chính** theo bước tiếp: Xác nhận đã nhận tiền → Duyệt → Bàn giao vận chuyển → Giao thành công → Xác nhận đã hoàn tiền.
   - Nút **"⋯"** mở menu nhỏ: Hủy (Chờ duyệt / Đã duyệt), Giao thất bại (Đang giao), Xem hóa đơn (nếu có).
   - Hộp thoại xác nhận, lý do giao thất bại, thông báo… dùng chung với bản `layout="inline"` hiện tại (không viết lại logic).
   - Thẻ trong cột Hoàn thành / Đã hủy (không còn việc) không có nút.
5. Không kéo thả (QĐ-15). Màn hình hẹp: các cột cuộn ngang, mỗi cột rộng tối thiểu 260px; cột cao theo nội dung, tối đa ~70vh rồi cuộn trong cột.

### D. Nút thông báo "Chờ hoàn tiền" (`RefundNotice`)
1. Nút ở đầu trang: icon ví + "Chờ hoàn tiền" + chấm đỏ số đơn (`trangThai=CANCELLED&trangThaiTT=PENDING_REFUND`). 0 đơn: nút mờ, không chấm, bấm vẫn mở và ghi "Không có đơn nào cần hoàn tiền".
2. Bấm → ô xổ xuống ngay dưới nút (đóng khi bấm ra ngoài / Esc), tối đa 10 đơn cũ nhất trước: mã đơn (link chi tiết), khách, số tiền, nút **"Đã hoàn tiền"** (hộp thoại xác nhận như hiện tại, gọi `useConfirmRefund`). Hơn 10 đơn: link "Xem tất cả" → Danh sách lọc Đã hủy + Chờ hoàn tiền.

### E. Danh sách (tra cứu)
1. Bỏ thanh tab và chip cũ. Thanh lọc: **ô chọn trạng thái** (Tất cả + 5 trạng thái), **ô chọn thanh toán** (Tất cả / Chưa thanh toán / Đã thanh toán / Chờ hoàn tiền / Đã hoàn tiền), từ ngày, đến ngày, nút "Bỏ lọc" khi có lọc.
2. Bảng giữ như hiện tại (cột thanh toán, `StaffOrderActions layout="inline"`), mặc định mới nhất trước; chọn "Chờ duyệt" thì cũ nhất trước. Phân trang 10.

### F. Tài liệu
1. `docs/04`: dòng "Quản lý đơn" mô tả 2 chế độ, nút thông báo Chờ hoàn tiền.
2. Ghi chú vào mục "Việc làm sau" của README task: chụp lại ảnh trang Đơn hàng cho báo cáo.

## Tiêu chí xong

- [x] `mvn test` 0 lỗi (còn 47 test sau khi bỏ test Dev tool).
- [x] `npm run typecheck`, `npm run build` không lỗi.
- [x] `grep -ri "devtools\|DEV_TOOLS\|dev-tools"` trong `backend/src`, `backend/pom.xml`, `frontend/src`, `README.md`, `docs/0*.md` không còn kết quả. *(Chỉ còn 1 dòng có sẵn ở docs/01 nói về DevTools của trình duyệt – không liên quan.)*
- [x] Chạy app: `GET /api/staff/dev/status` → 404; khu nhân viên không còn nút Dev tool. *(404 đã kiểm; nút đã gỡ khỏi code `DashboardLayout`.)*
- [ ] `/staff/orders` mở ở chế độ Bảng, đủ 5 cột, số đầu cột khớp `totalItems` của API từng trạng thái; F5 vẫn giữ chế độ đã chọn.
- [ ] Trên thẻ: đi trọn một đơn COD Chờ duyệt → Duyệt → Bàn giao → Giao thành công chỉ bằng nút chính, thẻ chuyển cột tương ứng; "⋯" → Giao thất bại hoạt động.
- [ ] Nút "Chờ hoàn tiền" hiện đúng số đơn; bấm "Đã hoàn tiền" trong ô xổ xuống thì số giảm 1.
- [ ] Chế độ Danh sách lọc được theo trạng thái + thanh toán + ngày + từ khóa.
- [x] Trang "Đơn hàng của tôi" của khách không đổi. *(`StatusTabs` trả về đúng bản gốc, trang khách không sửa.)*

## Báo cáo khi xong

**Ngày:** 2026-12-01 · **Nhánh:** `feat/giao-hang` (chưa commit)

**Kết quả kiểm tra**
- `mvn clean test`: **47 test, 0 lỗi** (`clean` để xóa file .class cũ của Dev tool trong `target/`).
- `npm run typecheck`, `npm run build`: không lỗi.
- `pom.xml`, `application.yml`, `AuditLogService`, `DashboardLayout`, `queryKeys` không còn khác bản trước TASK_02 (`git diff` trống).
- App đang chạy: `GET /api/staff/dev/status` → 404. Số đơn từng cột lấy từ API: Chờ duyệt 0 · Đã duyệt 3 · Đang giao 0 · Hoàn thành 9 · Đã hủy 10; chờ hoàn tiền 2.

**Ghi chú khi làm**
- Hook `chan-lenh.mjs` chặn `git checkout <file>` khi mình định khôi phục `application.yml`; không lách, thay bằng sửa tay dòng trống còn thiếu.
- Trên thẻ Kanban, đơn chuyển khoản **đã hủy** mà chưa xác nhận tiền không hiện nút "Xác nhận đã nhận tiền" (để cột Đã hủy không đầy nút); việc đối chiếu này làm ở trang chi tiết đơn / chế độ Danh sách như trước.
- Ô xổ xuống "Chờ hoàn tiền" dùng lại `StaffOrderActions layout="card"` nên hộp thoại xác nhận giống hệt chỗ khác.
- Sửa sau góp ý (ảnh chụp): bỏ cuộn ngang (5 cột chia đều; ≤1100px 3 cột, ≤700px 1 cột); cột **cao bằng nhau, giới hạn theo khung màn hình** (`max(420px, 100vh − 300px)`), đơn nhiều thì cuộn trong cột, trang không kéo dài; thẻ gọn hơn (khách · số cuốn một dòng, thanh toán nằm ngang, tự xuống dòng, số tiền không bị tách chữ "đ"); nút "⋯" (Hủy đơn, Giao thất bại) chuyển lên **góc trên bên phải thẻ**, nút chính chiếm trọn chiều ngang. Đổi so với mục C5 (cuộn ngang, cột 260px, cuộn trong cột).

**Chưa làm / cần người kiểm xem trên trình duyệt** (http://localhost:5173, đăng nhập `nv01`)
- Các tiêu chí còn để trống ở trên: Kanban đủ 5 cột và nhớ chế độ sau F5, đi một đơn COD qua các cột bằng nút trên thẻ, menu "⋯", ô "Chờ hoàn tiền", lọc ở chế độ Danh sách. Mới kiểm bằng typecheck/build và API.
- Hiện không có đơn Chờ duyệt / Đang giao; muốn thử trọn luồng cần đăng nhập `khach01` đặt một đơn COD.
