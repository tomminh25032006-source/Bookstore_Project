# TASK_02 – Dev tool mô phỏng đơn hàng trong khu nhân viên

**Trạng thái:** Hủy
**Lý do hủy:** QĐ-12 – Dev tool trùng với các nút của nhân viên (nhà sách tự giao); đã gỡ toàn bộ code ở TASK_04.
**Nhánh:** `feat/giao-hang`
**Cần có trước:** TASK_01 ở trạng thái Chờ kiểm hoặc Xong
**Tổng hợp & quyết định:** [README.md](README.md) (QĐ-8 → QĐ-10)

## Mục tiêu

Trong khu nhân viên có nút **🛠 Dev tool**. Bấm vào mở bảng bên phải: chọn đơn (hoặc tạo đơn mẫu), bấm các trường hợp hợp lệ ở trạng thái hiện tại và xem ngay trạng thái đơn, thanh toán, tồn kho, hóa đơn thay đổi ra sao. Có sẵn kịch bản chạy từng bước. Mọi thao tác gọi đúng service nghiệp vụ thật.

## Giao diện chốt

```
┌─ 🛠 Mô phỏng đơn hàng ──────── Chế độ mô phỏng ─┐
│ Đơn: [DH007 – COD – Đang giao     ▼] [+ Tạo đơn mẫu ▼]│
│ Đặt ✔ ── Duyệt ✔ ── Đang giao ● ── Hoàn thành ○  │
│ Thanh toán: Chưa thanh toán                      │
│ Trường hợp có thể xảy ra lúc này:                │
│  [Giao thành công] [Khách từ chối nhận]          │
│  [Không liên lạc được]                           │
│ Thay đổi sau lần bấm gần nhất:                   │
│  Trạng thái  Đã duyệt → Đang giao                │
│  Thanh toán  Chưa TT  → Chưa TT                  │
│  Tồn "Clean Code"  5  → 5                        │
│  Hóa đơn     –        → –                        │
│ [Kịch bản ▼] [Bước tiếp ▶]                       │
└──────────────────────────────────────────────────┘
```

## Được đọc

- `docs/task/README.md`, `docs/task/TASK_01_luong_giao_hang.md`
- `backend/src/main/java/com/bookstore/**`
- `backend/src/main/resources/application.yml`, `backend/pom.xml`
- `frontend/src/**`

## Được ghi

- `backend/src/main/resources/application.yml` (thêm 1 khóa cấu hình)
- `backend/pom.xml` (chỉ phần `configuration` của `spring-boot-maven-plugin`)
- `backend/src/main/java/com/bookstore/modules/devtools/**` (mới)
- `backend/src/main/java/com/bookstore/modules/audit/service/AuditLogService.java` (chỉ thêm tiền tố "[Mô phỏng]")
- `backend/src/test/java/com/bookstore/modules/devtools/**` (mới)
- `frontend/src/features/devtools/**` (mới)
- `frontend/src/api/devtools.api.ts` (mới)
- `frontend/src/constants/queryKeys.ts`
- `frontend/src/layouts/DashboardLayout.tsx` (chỉ gắn nút khi `variant === 'staff'`)
- `frontend/src/styles/global.css`
- `README.md`, `docs/01_kien_truc_he_thong.md`, `docs/03_thiet_ke_api.md`
- `docs/task/TASK_02_dev_tool_mo_phong.md`, `docs/task/README.md` (cập nhật trạng thái)

## Việc cần làm

### A. Bật / tắt (QĐ-8)

1. `application.yml`: `app.dev-tools.enabled: ${DEV_TOOLS:false}`.
2. `pom.xml`: `spring-boot-maven-plugin` thêm `<systemPropertyVariables><app.dev-tools.enabled>true</app.dev-tools.enabled></systemPropertyVariables>` → `mvn spring-boot:run` tự bật; `java -jar` mặc định tắt, bật bằng `DEV_TOOLS=true`.
3. Mọi bean của dev tool gắn `@ConditionalOnProperty(name = "app.dev-tools.enabled", havingValue = "true")`. Tắt thì các API dev trả 404.

### B. Backend – gói `modules/devtools`

1. `DevToolsContext`: `ThreadLocal<Boolean>` + `run(Supplier)` để đánh dấu đang mô phỏng.
2. `AuditLogService.build`: đang trong `DevToolsContext` thì thêm tiền tố `"[Mô phỏng] "` vào `noiDung`.
3. DTO:
   - `DevSnapshot(maDon, tenKhach, phuongThucTT, trangThai, trangThaiTT, maHoaDon, tongTien, List<StockLine> tonKho, List<DevAction> thaoTacHopLe)`; `StockLine(maSach, tenSach, soLuongDat, soLuongTon)`.
   - `DevActionResult(DevAction thaoTac, DevSnapshot truoc, DevSnapshot sau)`.
   - `CreateSampleRequest(PaymentMethod phuongThucTT)`.
4. `DevAction` (enum) → service thật được gọi:

   | Mã | Vai | Gọi | Hợp lệ khi |
   |---|---|---|---|
   | `CONFIRM_PAYMENT` | NV | `OrderService.confirmPayment` | CK, `UNPAID` |
   | `APPROVE` | NV | `OrderService.approve` | `PENDING`, (CK thì `PAID`) |
   | `CUSTOMER_CANCEL` | Khách | `OrderService.cancelMine(chủ đơn, maDon)` | `PENDING`, chưa `PAID` |
   | `STAFF_CANCEL` | NV | `OrderService.cancel` | `PENDING` / `APPROVED` |
   | `SHIP` | NV giao hàng | `OrderService.ship` | `APPROVED` |
   | `DELIVERED` | NV giao hàng | `InvoiceService.create(NV đang đăng nhập, maDon)` | `SHIPPING` |
   | `REFUSED` | NV giao hàng | `OrderService.deliveryFailed(maDon, "Khách từ chối nhận")` | `SHIPPING` |
   | `UNREACHABLE` | NV giao hàng | `OrderService.deliveryFailed(maDon, "Không liên lạc được")` | `SHIPPING` |
   | `CONFIRM_REFUND` | NV | `OrderService.confirmRefund` | `CANCELLED` + `PENDING_REFUND` |

   Danh sách "hợp lệ khi" tính ở backend (`thaoTacHopLe`), frontend chỉ hiển thị. Service thật vẫn tự kiểm tra lần nữa.
5. `DevToolsService`:
   - `snapshot(maDon)`.
   - `perform(maDon, action)`: chụp trước → `DevToolsContext.run(...)` gọi service → chụp sau.
   - `createSample(phuongThucTT)`: đóng vai `khach01` (không có thì người mua đầu tiên), 1 cuốn sách còn tồn nhiều nhất, số lượng 1, địa chỉ đầu tiên trong sổ địa chỉ (không có thì địa chỉ nhập cố định), gọi `OrderService.create`.
   - `recentOrders()`: 20 đơn mới nhất (mã, khách, phương thức, trạng thái) cho ô chọn đơn.
6. `DevToolsController` – `/api/staff/dev` (đã nằm dưới quyền `STAFF`):
   - `GET /status` → `{ enabled: true }`
   - `GET /orders` → `recentOrders`
   - `POST /orders` → `createSample`
   - `GET /orders/{maDon}` → `snapshot`
   - `POST /orders/{maDon}/actions/{action}` → `perform`
7. Test:
   - Bật (`app.dev-tools.enabled=true`): tạo đơn mẫu COD → `SHIP` khi đang `PENDING` trả 409; chạy `APPROVE → SHIP → DELIVERED` → `COMPLETED`, có `maHoaDon`; `thaoTacHopLe` đúng từng bước; nhật ký có "[Mô phỏng]".
   - Tắt (mặc định): `GET /api/staff/dev/status` trả 404.

### C. Frontend – `features/devtools`

1. `devtools.api.ts` + hook: `useDevToolsStatus` (404 → coi như tắt, `retry: false`), `useDevOrders`, `useDevSnapshot`, `useCreateSample`, `usePerformAction` (xong thì làm mới `orders`, `books`, `reports` như `useInvalidateOrderData`).
2. `DevToolsButton`: nút nổi góc phải dưới, chỉ hiện khi status bật. Gắn trong `DashboardLayout` khi `variant === 'staff'`.
3. `DevToolsPanel` (ngăn kéo bên phải, đóng bằng Esc / nút X):
   - Nhãn "Chế độ mô phỏng".
   - Ô chọn đơn + nút "Tạo đơn mẫu" (COD / Chuyển khoản).
   - Thanh tiến trình trạng thái, trạng thái thanh toán.
   - Nút cho từng `thaoTacHopLe`, có nhãn tiếng Việt và vai (Khách / NV / Giao hàng).
   - Bảng "Thay đổi sau lần bấm gần nhất": trạng thái, thanh toán, tồn từng sách, hóa đơn (trước → sau, dòng thay đổi tô đậm).
   - Lỗi từ API hiện bằng toast như các trang khác.
4. Kịch bản (chạy từng bước bằng "Bước tiếp", mỗi bước hiện bảng thay đổi):
   - COD giao thành công: tạo mẫu COD → `APPROVE` → `SHIP` → `DELIVERED`.
   - COD bom hàng: tạo mẫu COD → `APPROVE` → `SHIP` → `REFUSED`.
   - CK giao thất bại, hoàn tiền: tạo mẫu CK → `CONFIRM_PAYMENT` → `APPROVE` → `SHIP` → `UNREACHABLE` → `CONFIRM_REFUND`.
   - CK chuyển tiền rồi tự hủy: tạo mẫu CK → `CUSTOMER_CANCEL` → `CONFIRM_PAYMENT` → `CONFIRM_REFUND`.
5. `global.css`: kiểu cho nút nổi, ngăn kéo, bảng thay đổi; dùng biến màu sẵn có.

### D. Tài liệu

1. `README.md`: mục "Dev tool mô phỏng": `mvn spring-boot:run` tự bật; bản đóng gói bật bằng `DEV_TOOLS=true java -jar target/bookstore.jar` (PowerShell: `$env:DEV_TOOLS="true"`).
2. `docs/01`: một đoạn về dev tool, ghi rõ là công cụ kiểm thử, không thuộc nghiệp vụ.
3. `docs/03`: liệt kê API `/api/staff/dev/*`, ghi chú chỉ có khi bật.

## Tiêu chí xong

- [x] `cd backend && mvn test` 0 test lỗi, có test cho cả trường hợp bật và tắt.
- [x] `cd frontend && npm run typecheck` và `npm run build` không lỗi.
- [ ] Chạy `mvn spring-boot:run`: đăng nhập `nv01` thấy nút Dev tool; đăng nhập `admin` và `khach01` không thấy. *(Đã kiểm ở mức API, chưa xem trên trình duyệt – xem báo cáo.)*
- [ ] Đóng gói và chạy `java -jar target/bookstore.jar` không đặt biến: không thấy nút, `GET /api/staff/dev/status` trả 404. Đặt `DEV_TOOLS=true`: thấy nút. *(404 / 200 đã kiểm; phần "thấy nút" chưa kiểm vì jar chưa kèm frontend.)*
- [x] Chạy đủ 4 kịch bản trên app, kết quả cuối khớp README (ghi kết quả vào báo cáo task).
- [x] Nhật ký hệ thống: các dòng do dev tool tạo đều bắt đầu bằng "[Mô phỏng]".

## Báo cáo khi xong

**Ngày:** 2026-12-01 · **Nhánh:** `feat/giao-hang` (chưa commit)

**Kết quả kiểm tra**
- `mvn test`: **51 test, 0 lỗi**. Thêm `DevToolsApiTest` (bật, H2 riêng `devtools`): COD đi `APPROVE → SHIP → DELIVERED` kèm `thaoTacHopLe` đúng từng bước, `SHIP` khi chờ duyệt trả 409, nhật ký đều có `[Mô phỏng]`; CK `CUSTOMER_CANCEL → CONFIRM_PAYMENT → CONFIRM_REFUND`; người mua gọi API dev trả 403. Thêm `DevToolsDisabledTest` (mặc định): không có bean `DevToolsController` / `DevToolsService`.
- `npm run typecheck`, `npm run build`: không lỗi.
- `mvn spring-boot:run` (SQL Server Docker): `GET /api/staff/dev/status` – `nv01` 200 `enabled=true`, `khach01` 403, `admin` 403.
- `mvn package -DskipTests` + `java -jar` cổng 8081: không đặt biến → **404**; `DEV_TOOLS=true` → **200, enabled=true**.
- 4 kịch bản qua API trên SQL Server thật (script `kiem_dev_tool.ps1` trong scratchpad):
  | Kịch bản | Diễn biến | Kết quả cuối |
  |---|---|---|
  | COD giao thành công (DH063) | tồn 100 → 99 khi duyệt, giữ 99 | Hoàn thành, Đã thanh toán, HD105 |
  | COD bom hàng (DH064) | tồn 99 → 98 khi duyệt → 99 khi khách từ chối | Đã hủy, Chưa thanh toán |
  | CK giao thất bại (DH065) | Đã TT → duyệt 99 → 98 → không liên lạc được 98 → 99 | Đã hủy, Đã hoàn tiền |
  | CK chuyển tiền rồi tự hủy (DH066) | Đã hủy/Chưa TT → Chờ hoàn tiền | Đã hủy, Đã hoàn tiền |
- Nhật ký: đếm bằng SQL, 18/18 dòng của DH063–DH066 và HD105 có tiền tố `[Mô phỏng]`. (Bước so chuỗi trong script báo sai do PowerShell 5.1 đọc file .ps1 không BOM sai chữ "ô"; dữ liệu đúng.)

**Điều chỉnh so với task**
- Kiểu dữ liệu Dev tool để trong `features/devtools/types.ts` thay vì `types/index.ts` (file dùng chung không nằm trong "Được ghi").
- Tạo đơn mẫu: nếu không có `khach01` đang hoạt động thì lấy người mua đang hoạt động đầu tiên (dùng `findAll`, không thêm hàm vào `UserRepository`).
- Nút nổi dùng icon `truck` có sẵn (không sửa `Icon.tsx`).

**Chưa làm / cần người kiểm xem**
- Chưa bấm thử giao diện trên trình duyệt (nút Dev tool, ngăn kéo, bảng trước → sau, chạy kịch bản từng bước). Backend `mvn spring-boot:run` đang chạy và frontend `npm run dev` ở http://localhost:5173 – đăng nhập `nv01` để xem.
- Bản đóng gói chưa kèm frontend (`dist` chưa copy vào `static/`) nên chưa kiểm "thấy / không thấy nút" trên jar; logic hiện nút dựa vào chính API status đã kiểm 404 / 200.
- Script kiểm tra tạo thêm đơn DH063–DH066 trong CSDL Docker local.
