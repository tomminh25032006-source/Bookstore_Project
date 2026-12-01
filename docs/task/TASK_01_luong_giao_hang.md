# TASK_01 – Luồng giao hàng: Đang giao, Hoàn thành, Giao thất bại

**Trạng thái:** Chờ kiểm
**Nhánh:** `feat/giao-hang`
**Cần có trước:** không
**Tổng hợp & quyết định:** [README.md](README.md) (QĐ-1 → QĐ-7, QĐ-11)

## Mục tiêu

Đơn hàng đi trọn vòng `Chờ duyệt → Đã duyệt → Đang giao → Hoàn thành`, có nhánh `Giao thất bại` hoàn kho và hoàn tiền, và vá lỗ hổng "khách chuyển tiền rồi tự hủy".

## Được đọc

- `docs/task/README.md`
- `docs/01_kien_truc_he_thong.md`, `docs/02_nghiep_vu_va_luong_xu_ly.md`, `docs/03_thiet_ke_api.md`, `docs/04_thiet_ke_frontend.md`
- `database/scripts/`, `database/bookstore_db.sql`
- `backend/src/main/java/com/bookstore/**`
- `backend/src/test/**`
- `frontend/src/**`

## Được ghi

- `database/scripts/02_create_tables.sql`
- `database/scripts/04_create_trigger.sql`
- `database/scripts/06_seed_data.sql`
- `database/scripts/10_upgrade_v4.sql` (chỉ sửa lỗi `UPDATE` cùng batch với `ALTER`)
- `database/scripts/11_upgrade_v5.sql` (mới)
- `database/bookstore_db.sql`
- `backend/src/main/java/com/bookstore/common/enums/OrderStatus.java`
- `backend/src/main/java/com/bookstore/common/enums/AuditAction.java`
- `backend/src/main/java/com/bookstore/modules/order/**`
- `backend/src/main/java/com/bookstore/modules/invoice/service/InvoiceService.java`
- `backend/src/main/java/com/bookstore/modules/report/**`
- `backend/src/test/**`
- `frontend/src/types/index.ts`
- `frontend/src/constants/labels.ts`
- `frontend/src/api/order.api.ts`
- `frontend/src/features/order/**`
- `frontend/src/features/report/components/ReportWidgets.tsx`
- `frontend/src/pages/staff/OrderManagePage.tsx`, `OrderDetailPage.tsx`, `CreateInvoicePage.tsx`
- `frontend/src/pages/shop/MyOrdersPage.tsx`, `MyOrderDetailPage.tsx`
- `frontend/src/styles/global.css`
- `docs/02_nghiep_vu_va_luong_xu_ly.md`, `docs/03_thiet_ke_api.md`, `docs/04_thiet_ke_frontend.md`, `docs/01_kien_truc_he_thong.md`
- `README.md`
- `docs/task/TASK_01_luong_giao_hang.md`, `docs/task/README.md` (cập nhật trạng thái)

## Việc cần làm

### A. Database

1. `02_create_tables.sql`: `CK_DON_HANG_TrangThai` cho phép 5 giá trị `N'Chờ duyệt', N'Đã duyệt', N'Đang giao', N'Hoàn thành', N'Đã hủy'` (cột `NVARCHAR(20)` đủ dài).
2. `04_create_trigger.sql`: nhánh hoàn kho đổi điều kiện thành `d.TrangThai IN (N'Đã duyệt', N'Đang giao') AND i.TrangThai = N'Đã hủy'`. Sửa chú thích đầu file. Các chuyển `Đã duyệt → Đang giao → Hoàn thành` không đổi kho.
3. `06_seed_data.sql`: DH001, DH002 (đã có hóa đơn) sau khi duyệt thì cập nhật tiếp sang `N'Hoàn thành'` (qua `Đang giao` cho đúng luồng). DH004 giữ như cũ.
4. `11_upgrade_v5.sql` (mới, chạy lại nhiều lần vẫn an toàn):
   - Xóa và tạo lại `CK_DON_HANG_TrangThai` với 5 giá trị.
   - `ALTER TRIGGER trg_DonHang_CapNhatKho` theo bước 2 (đứng riêng một batch).
   - Chuyển dữ liệu cũ: đơn `Đã duyệt` đã có `HOA_DON` → `Hoàn thành`.
5. `10_upgrade_v4.sql`: bọc câu `UPDATE dh ... PhanTramGiam` trong `EXEC(N'...')` để không lỗi `Invalid column name` khi cột vừa được thêm cùng batch.
6. `bookstore_db.sql`: gộp lại từ `scripts/01..06`, sửa dòng chú thích đầu file thêm `11_upgrade_v5.sql`.

### B. Backend

1. `OrderStatus`: thêm `SHIPPING("Đang giao")`, `COMPLETED("Hoàn thành")`.
2. `AuditAction`: thêm `ORDER_SHIP`, `ORDER_DELIVERY_FAILED`.
3. `OrderRepository`:
   - ~~Thêm `updateCancelledPaymentToRefund(maDon)`~~ → **Điều chỉnh khi làm:** dùng lại `updateRefundStatus(maDon, CANCELLED, UNPAID, PENDING_REFUND)` có sẵn (cùng một câu UPDATE), không thêm hàm trùng.
   - Đổi `markPaidIfApproved` thành `completeIfShipping(maDon)`: `trangThai = COMPLETED, trangThaiTT = PAID` khi `trangThai = SHIPPING`.
4. `OrderService`:
   - `ship(maDon)`: chỉ từ `APPROVED` → `SHIPPING` bằng `changeStatus`. Nhật ký `ORDER_SHIP`, "Bàn giao vận chuyển".
   - `deliveryFailed(maDon, lyDo)`: chỉ từ `SHIPPING` → `CANCELLED`; `PAID` → `PENDING_REFUND`, còn lại giữ nguyên. Dùng `changeStatusAndPayment` (trigger hoàn kho). Nhật ký `ORDER_DELIVERY_FAILED`, "Giao thất bại: <lý do>, hoàn kho" + " – chuyển sang chờ hoàn tiền" nếu có.
   - `cancel`: chỉ cho `PENDING` hoặc `APPROVED`. Đơn `SHIPPING` báo `ORDER_STATUS_CONFLICT` "Đơn đang giao, hãy dùng Giao thất bại khi hàng đã về kho". Đơn `COMPLETED` báo `ORDER_STATUS_CONFLICT`.
   - `confirmPayment`: đơn CK đã hủy và `UNPAID` → `updateRefundStatus(..., UNPAID, PENDING_REFUND)`, nhật ký `PAYMENT_CONFIRM` "Nhận tiền của đơn đã hủy – chuyển sang chờ hoàn tiền". Đơn chưa hủy giữ như cũ.
   - `cancelMine` (QĐ-11): chỉ cần `PENDING`, bỏ chặn `isPaid()`. `PAID` → `PENDING_REFUND`, `UNPAID` giữ nguyên. Nhật ký `ORDER_CANCEL_BY_CUSTOMER` thêm " – chuyển sang chờ hoàn tiền" nếu có.
5. DTO: `DeliveryFailedRequest(@NotBlank @Size(max = 200) String lyDo)` trong `OrderDtos`.
6. `StaffOrderController`: `PATCH /api/staff/orders/{maDon}/ship`, `PATCH /api/staff/orders/{maDon}/delivery-failed` (body `DeliveryFailedRequest`).
7. `InvoiceService`:
   - `loadInvoiceableOrder`: yêu cầu `SHIPPING`, thông báo "Chỉ lập hóa đơn khi đơn đang giao (xác nhận giao thành công)".
   - `create`: dùng `completeIfShipping`. Nhật ký `INVOICE_CREATE` "Giao thành công, lập hóa đơn cho đơn …".
8. Báo cáo: `SummaryDto` thêm `donDangGiao`, `donHoanThanh` (giữ `donDaDuyet`). `ReportService.summary` điền theo `countOrdersByStatus`.
9. Test (`mvn test`):
   - Sửa các test đang dùng `APPROVED` + `markPaidIfApproved` cho hóa đơn sang `SHIPPING` + `completeIfShipping`.
   - Thêm: ship thành công / sai trạng thái; giao thất bại COD (giữ `UNPAID`) / CK (`PENDING_REFUND`); hủy đơn `SHIPPING` bị chặn; xác nhận tiền cho đơn CK đã hủy → `PENDING_REFUND`; lập hóa đơn cho đơn `APPROVED` bị chặn; khách tự hủy đơn `PENDING` đã `PAID` → `PENDING_REFUND`; khách hủy đơn `APPROVED` bị chặn.
   - `ApiSmokeTest`: luồng approve → ship → lập hóa đơn → `COMPLETED`.

### C. Frontend

1. `types/index.ts`: `OrderStatus` thêm `'SHIPPING' | 'COMPLETED'`; `AuditAction` thêm 2 mã; `ReportSummary` thêm `donDangGiao`, `donHoanThanh`.
2. `labels.ts`: nhãn `Đang giao`, `Hoàn thành`; thông điệp cho khách: `APPROVED` "đang được đóng gói", `SHIPPING` "đang được giao đến bạn", `COMPLETED` "đã giao thành công"; nhãn nhật ký "Bàn giao vận chuyển", "Giao thất bại".
3. `order.api.ts` + `useOrders.ts`: `ship(maDon)`, `deliveryFailed(maDon, lyDo)` và hook tương ứng.
4. `StaffOrderActions.tsx`:
   - `APPROVED`: nút "Bàn giao vận chuyển" + "Hủy". Bỏ nút "Lập hóa đơn" ở trạng thái này.
   - `SHIPPING`: nút "Giao thành công" (dẫn tới `/staff/invoices/new?maDon=`) + "Giao thất bại" (hộp thoại chọn lý do: "Khách từ chối nhận" / "Không liên lạc được" / "Khác" + ô nhập).
   - Đơn CK đã hủy, `UNPAID`: hiện "Xác nhận đã nhận tiền" (hộp thoại nói rõ sẽ chuyển sang chờ hoàn tiền).
5. `CreateInvoicePage.tsx`: lọc đơn `SHIPPING`, tiêu đề/nút đổi thành "Xác nhận giao thành công & lập hóa đơn".
6. `OrderManagePage.tsx`: thêm tab lọc `Đang giao`, `Hoàn thành`.
7. Khách: `MyOrderDetailPage.tsx` thêm thanh tiến trình `Đặt hàng → Đã duyệt → Đang giao → Đã giao` (đơn hủy hiện trạng thái hủy + hoàn tiền); `MyOrdersPage.tsx` hiện nhãn mới. Nút "Hủy đơn" hiện với mọi đơn `PENDING` (QĐ-11). Hộp thoại: đơn CK chưa xác nhận tiền thêm câu "Nếu bạn đã chuyển khoản, nhà sách sẽ hoàn lại sau khi đối chiếu."; đơn đã thanh toán thêm câu "Nhà sách sẽ hoàn lại {tổng tiền} vào tài khoản bạn đã chuyển."
8. `ReportWidgets.tsx`: thêm ô "Đơn đang giao", "Đơn hoàn thành".
9. `global.css`: `.status-banner--SHIPPING`, `.status-banner--COMPLETED` và màu badge.

### D. Tài liệu

1. `docs/02`: bảng chuyển trạng thái, bảng COD/CK, business rule mới (giao hàng, giao thất bại, xác nhận tiền đơn đã hủy). Bỏ câu "in kẹp theo gói hàng".
2. `docs/03`: 2 API mới, thay đổi điều kiện lập hóa đơn, `SummaryDto`.
3. `docs/04`: nút thao tác theo trạng thái, thanh tiến trình của khách.
4. `README.md`: chú thích nâng cấp thêm `11_upgrade_v5.sql`; mục chức năng thêm "bàn giao vận chuyển, xác nhận giao thành công / thất bại".

## Tiêu chí xong

- [x] `cd backend && mvn test` chạy hết, 0 test lỗi (ghi số test thực tế).
- [x] `cd frontend && npm run typecheck` và `npm run build` không lỗi.
- [x] `11_upgrade_v5.sql` chạy 2 lần liên tiếp trên CSDL đang dùng (Docker `bookstore-sqlserver`) đều exit 0; sau đó DH001, DH002 ở `Hoàn thành`.
- [x] `bookstore_db.sql` chạy trên CSDL trống (tạo DB tạm) không lỗi.
- [x] Kiểm tay trên app (ghi kết quả vào báo cáo task):
  - COD: đặt → duyệt (tồn giảm) → bàn giao → giao thành công → `Hoàn thành`, `Đã thanh toán`, có hóa đơn, khách xem được hóa đơn.
  - CK: đặt → xác nhận tiền → duyệt → bàn giao → giao thất bại → `Đã hủy`, tồn tăng lại, `Chờ hoàn tiền` → xác nhận hoàn tiền → `Đã hoàn tiền`.
  - CK: đặt → khách tự hủy → NV xác nhận đã nhận tiền → `Chờ hoàn tiền`.
  - CK: đặt → NV xác nhận tiền → khách tự hủy → `Đã hủy`, `Chờ hoàn tiền`.
  - Đơn `Đang giao`: không có nút Hủy; gọi API cancel trả 409.
- [x] Nhật ký hệ thống có dòng "Bàn giao vận chuyển", "Giao thất bại".
- [x] `docs/02`, `docs/03`, `docs/04` không còn mô tả "lập hóa đơn cho đơn đã duyệt".

## Báo cáo khi xong

**Ngày:** 2026-12-01 · **Nhánh:** `feat/giao-hang` (chưa commit)

**Kết quả kiểm tra**
- `mvn test`: **47 test, 0 lỗi** (trước task: 38). Thêm test: bàn giao, giao thất bại COD/CK, hủy đơn đang giao/hoàn thành bị chặn, xác nhận tiền đơn CK đã hủy, khách tự hủy đơn đã trả tiền, lập hóa đơn cho đơn chưa bàn giao bị chặn; `ApiSmokeTest` chạy trọn luồng mới.
- `npm run typecheck`, `npm run build`: không lỗi.
- `11_upgrade_v5.sql` trên CSDL Docker: lần 1 exit 0 (5 đơn đã có hóa đơn → Hoàn thành), lần 2 exit 0 (0 dòng đổi).
- `bookstore_db.sql` chạy trên CSDL tạm `BookstoreKiemThuTmp`: exit 0, DH001/DH002 ở Hoàn thành; đã xóa CSDL tạm.
- Kiểm qua API thật (SQL Server + trigger thật), script `kiem_luong_giao_hang.ps1` trong scratchpad: **5 kịch bản, 0 lỗi** – COD giao thành công (tồn giảm 1 khi duyệt, giữ nguyên khi hoàn thành, khách xem được HĐ); CK giao thất bại (tồn hoàn lại, Chờ hoàn tiền → Đã hoàn tiền, có nhật ký ORDER_SHIP / ORDER_DELIVERY_FAILED); CK khách hủy trước rồi NV xác nhận tiền → Chờ hoàn tiền; CK NV xác nhận rồi khách hủy → Chờ hoàn tiền; khách hủy đơn đã duyệt → 409. Đơn đang giao gọi cancel → 409.

**Điều chỉnh so với task (đã ghi ở trên)**
- B3: không thêm `updateCancelledPaymentToRefund`, dùng lại `updateRefundStatus` có sẵn (cùng câu UPDATE).
- Màu: `Đã duyệt` đổi từ xanh lá sang xanh dương, để `Hoàn thành` dùng xanh lá; `Đang giao` dùng màu nhấn.
- `OrderDetailPage` (nhân viên) thêm 2 thông báo: đơn đang giao, đơn CK đã hủy cần đối chiếu tiền.
- `docs/02`: sửa luôn dòng "Top bán chạy … DON_HANG (Đã duyệt)" còn sót từ PR #1 thành theo `HOA_DON`; DFD 5.0 thêm tiến trình 5.6 Giao hàng.

**Chưa làm / cần người kiểm xem**
- Chưa bấm thử giao diện trên trình duyệt (nút theo trạng thái, hộp thoại giao thất bại, thanh tiến trình của khách). Mới kiểm bằng typecheck/build và API.
- Script kiểm tra đã tạo thêm vài đơn thử (DH0xx) trong CSDL Docker local.
- Báo cáo `bao_cao/` chưa cập nhật (việc sau, xem README §5).
