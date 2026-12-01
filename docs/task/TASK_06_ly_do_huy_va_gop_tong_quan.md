# TASK_06 – Lý do hủy đơn, gộp Thống kê vào Tổng quan, gọn Tổng quan Admin

**Trạng thái:** Chờ kiểm
**Nhánh:** `feat/giao-hang` (cập nhật PR #2)
**Nguồn:** góp ý của người dùng kèm ảnh chụp (Tổng quan Admin, trang lập hóa đơn, trang Thống kê).

## Quyết định

| # | Quyết định | Lý do |
|---|---|---|
| QĐ-17 | **Mọi lần hủy đơn đều bắt buộc có lý do**: nhân viên hủy (Chờ duyệt / Đã duyệt), khách tự hủy, giao thất bại | Người dùng yêu cầu; khách và nhân viên đều biết vì sao đơn bị hủy |
| QĐ-18 | Lý do lưu vào **cột mới `DON_HANG.LyDoHuy`** (NVARCHAR(255), NULL) và vẫn ghi vào nhật ký | Chỉ ghi nhật ký thì khách không xem được (nhật ký chỉ Admin xem) |
| QĐ-19 | Gộp **Thống kê** vào **Tổng quan** của nhân viên, bỏ trang `/staff/reports` (đường dẫn cũ chuyển về Tổng quan) | Hai trang trùng số liệu |
| QĐ-20 | Tổng quan Admin chỉ còn 4 thẻ: Tổng tài khoản, Admin, Nhân viên bán hàng, Người mua hàng. Cảnh báo "≥ 5 lần đăng nhập thất bại hôm nay" vẫn giữ (chỉ hiện khi có) | Người dùng yêu cầu bỏ thẻ; cảnh báo là thông tin an toàn, không chiếm chỗ khi không có |

## Được đọc
- `database/**`, `backend/src/**`, `frontend/src/**`, `docs/**`

## Được ghi
- `database/scripts/02_create_tables.sql`, `database/scripts/06_seed_data.sql`, `database/scripts/11_upgrade_v5.sql`, `database/bookstore_db.sql`
- `backend/src/main/java/com/bookstore/modules/order/**`, `backend/src/test/**`
- `frontend/src/types/index.ts`, `frontend/src/constants/labels.ts`, `frontend/src/api/order.api.ts`, `frontend/src/features/order/**`
- `frontend/src/pages/shop/MyOrderDetailPage.tsx`, `frontend/src/pages/staff/{DashboardPage,ReportPage,CreateInvoicePage,OrderDetailPage}.tsx`, `frontend/src/pages/admin/AdminDashboardPage.tsx`, `frontend/src/app/router.tsx`
- `README.md`, `docs/01..05`, `docs/task/README.md`, file task này

## Việc cần làm

### A. Lý do hủy (DB + backend)
1. Cột `DON_HANG.LyDoHuy NVARCHAR(255) NULL`: thêm vào `02_create_tables.sql`, `bookstore_db.sql`; `11_upgrade_v5.sql` thêm `IF COL_LENGTH('DON_HANG','LyDoHuy') IS NULL ALTER TABLE ...` (PR #2 chưa merge nên gộp vào v5, chạy lại vẫn an toàn). Seed: DH004 có lý do "Khách yêu cầu hủy".
2. `Order.lyDoHuy`; `OrderDetailDto` và `OrderSummaryDto` thêm `lyDoHuy`.
3. `OrderRepository`: thay `updateStatusAndPayment` bằng `cancelOrder(maDon, fromStatus, fromPayment, toPayment, lyDo)` – một câu UPDATE đổi trạng thái, thanh toán và lý do cùng lúc.
4. DTO `CancelReasonRequest(@NotBlank @Size(max=200) lyDo)` thay `DeliveryFailedRequest`, dùng cho: `PATCH /api/orders/my/{maDon}/cancel`, `PATCH /api/staff/orders/{maDon}/cancel`, `PATCH /api/staff/orders/{maDon}/delivery-failed`. Thiếu lý do → 400.
5. `OrderService.cancelMine/cancel/deliveryFailed` nhận `lyDo`, lưu vào đơn và ghi vào nhật ký.
6. Test: sửa các test hủy theo API mới, thêm test thiếu lý do → 400 và lý do lưu vào đơn.

### B. Lý do hủy (frontend)
1. Một hộp thoại chọn lý do dùng chung (danh sách lý do có sẵn + "Lý do khác…" + ô nhập) cho: nhân viên Hủy, nhân viên Giao thất bại, khách tự hủy.
   - Nhân viên hủy: "Hết hàng / không đủ hàng", "Không liên lạc được với khách", "Khách yêu cầu hủy".
   - Giao thất bại: "Khách từ chối nhận hàng", "Không liên lạc được với khách".
   - Khách tự hủy: "Muốn thay đổi địa chỉ / sản phẩm", "Đặt nhầm, đặt trùng", "Không còn nhu cầu".
2. Hiện lý do ở: thông báo trạng thái đơn đã hủy (trang khách), trang chi tiết đơn của nhân viên, thẻ Kanban cột Đã hủy.

### C. Tổng quan nhân viên (gộp Thống kê)
1. `DashboardPage`: bộ chọn ngày + chip Tháng này / 30 ngày / Năm nay; 4 thẻ số liệu; biểu đồ doanh thu (ngày / tháng); Top 5 sách bán chạy; Sách sắp hết hàng; Đơn chờ duyệt (5 đơn cũ nhất).
2. Bỏ `ReportPage.tsx`, mục "Thống kê" trong menu; route `/staff/reports` chuyển hướng về `/staff/dashboard`.

### D. Tổng quan Admin
1. Còn 4 thẻ theo QĐ-20 (backend giữ nguyên `AdminOverview`).

### E. Lỗi khung màu xanh (trang lập hóa đơn)
1. `.alert` là flex nên đoạn chữ + `<strong>` bị chia thành 3 cột; bọc nội dung trong `<span>` (kiểm tra cả các `.alert` khác trong trang).

### F. Tài liệu
1. docs/02 (BR mới về lý do hủy, UC-08, UC-11, UC-14, kịch bản demo), docs/03 (body `{lyDo}` của 3 API, DTO), docs/04 (Tổng quan nhân viên / Admin, bỏ trang Thống kê), docs/01 (bảng ánh xạ cột nếu có), README nếu nhắc trang Thống kê.

## Tiêu chí xong
- [x] `mvn test` 0 lỗi; `npm run typecheck`, `npm run build` không lỗi.
- [x] `11_upgrade_v5.sql` chạy lại trên CSDL Docker exit 0, có cột `LyDoHuy`; `bookstore_db.sql` chạy sạch trên CSDL trống.
- [x] API: hủy không có lý do → 400; có lý do → đơn lưu `lyDoHuy`, nhật ký có lý do (khách tự hủy, NV hủy, giao thất bại).
- [ ] Trang khách / nhân viên hiện lý do của đơn đã hủy. *(API trả `lyDoHuy` đúng ở chi tiết đơn khách / nhân viên và danh sách; giao diện chưa xem trên trình duyệt.)*
- [ ] Tổng quan nhân viên có đủ phần của trang Thống kê cũ; menu không còn "Thống kê"; `/staff/reports` về Tổng quan. *(Code xong, chưa xem trên trình duyệt.)*
- [ ] Tổng quan Admin còn 4 thẻ. *(Code xong, chưa xem trên trình duyệt.)*
- [ ] Khung màu xanh trang lập hóa đơn hiển thị thành một đoạn liền. *(Đã bọc nội dung trong `<span>`; chưa xem trên trình duyệt.)*

## Báo cáo khi xong

**Ngày:** 2026-12-01 · **Nhánh:** `feat/giao-hang` (PR #2)

- `mvn test`: 47 test, 0 lỗi (test hủy dùng API mới; thêm kiểm tra thiếu lý do → 400, `lyDoHuy` được lưu khi tự hủy và giao thất bại).
- `npm run typecheck`, `npm run build`: không lỗi.
- SQL Server Docker: `11_upgrade_v5.sql` chạy 2 lần exit 0, có cột `LyDoHuy`; `bookstore_db.sql` trên CSDL tạm exit 0, DH004 có lý do "Khách yêu cầu hủy" (đã xóa CSDL tạm).
- API thật (script `kiem_ly_do_huy.py` trong scratchpad): **10/10 đạt** – khách hủy không body / lý do rỗng → 400, có lý do → lưu; NV hủy đơn đã duyệt thiếu lý do → 400, có lý do → lưu, hiện ở chi tiết + danh sách + nhật ký; giao thất bại lưu lý do, khách xem được.
- Điều chỉnh: lỗi "khung màu xanh" do `.alert` là flex, chữ + `<strong>` bị chia 3 cột → bọc trong `<span>` (cả khung xanh lá của đơn chuyển khoản). Các `.alert` khác đã có `<span>` sẵn.
- Script kiểm tra tạo thêm vài đơn thử trong CSDL Docker local.
- Chưa làm: chưa xem giao diện trên trình duyệt (các tiêu chí còn trống ở trên).
