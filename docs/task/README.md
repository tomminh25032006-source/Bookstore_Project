# Bổ sung luồng giao hàng và công cụ mô phỏng

Tổng hợp những gì cần bổ sung sau PR #1 (`feat/online-business-flow`). Chia làm 2 task, làm theo thứ tự:

| Task | Nội dung | Trạng thái |
|---|---|---|
| [TASK_01](TASK_01_luong_giao_hang.md) | Thêm trạng thái **Đang giao**, **Hoàn thành**, thao tác **Giao thất bại**, sửa lỗ hổng "chuyển tiền rồi tự hủy" | Chờ kiểm |
| [TASK_02](TASK_02_dev_tool_mo_phong.md) | ~~Công cụ **Dev tool** mô phỏng giao hàng trong khu nhân viên~~ | **Hủy** (QĐ-12, đã gỡ ở TASK_04) |
| [TASK_03](TASK_03_chinh_giao_dien_nhan_vien.md) | Chỉnh giao diện nhân viên: "Danh sách hóa đơn", trang đơn hàng mặc định "Tất cả" + chấm đỏ đếm đơn chờ duyệt | Chờ kiểm |
| [TASK_04](TASK_04_kanban_don_hang.md) | Gỡ Dev tool; trang Đơn hàng dạng Kanban + Danh sách; nút thông báo "Chờ hoàn tiền" | Chờ kiểm |
| [TASK_05](TASK_05_the_so_lieu_tong_quan.md) | Thẻ số liệu Tổng quan / Thống kê còn 4: doanh thu, tổng số đơn, hoàn thành, đã hủy | Chờ kiểm |
| [TASK_06](TASK_06_ly_do_huy_va_gop_tong_quan.md) | Lý do hủy bắt buộc (cột `LyDoHuy`), gộp Thống kê vào Tổng quan, Tổng quan Admin 4 thẻ, sửa khung xanh trang lập hóa đơn | Chờ kiểm |

Làm trên nhánh mới `feat/giao-hang`, mỗi task tách commit theo lớp: db → backend → frontend → docs (giống PR #1).

## 1. Vấn đề hiện tại

- Đơn chỉ có 3 trạng thái `Chờ duyệt`, `Đã duyệt`, `Đã hủy`. Sau khi duyệt, khách không biết hàng đã gửi chưa, đã giao chưa. Đơn nằm ở `Đã duyệt` mãi.
- Nút "Lập hóa đơn" đang mang hai nghĩa: với COD là "đã giao và thu tiền", với chuyển khoản lại là "in kẹp theo gói hàng".
- Không có cách ghi nhận giao thất bại (khách từ chối nhận, không liên lạc được) nên hàng không được hoàn kho.
- Lỗ hổng: khách chuyển khoản xong nhưng nhân viên chưa xác nhận, khách tự hủy → đơn vẫn `Chưa thanh toán`, không vào `Chờ hoàn tiền`, nhân viên cũng không xác nhận được nữa vì đơn đã hủy. Tiền của khách bị treo.

## 2. Các quyết định đã chốt

| # | Quyết định | Lý do |
|---|---|---|
| QĐ-1 | **Nhà sách tự giao hàng** (nhân viên giao hàng của nhà sách), COD thu tiền mặt khi giao | Vận chuyển bên thứ ba ngoài phạm vi (chương 1). Thu tiền COD ngay khi giao, không cần bước đối soát |
| QĐ-2 | **Lập hóa đơn = xác nhận giao thành công**, áp dụng cho cả COD và chuyển khoản | NĐ 123/2020: thời điểm lập hóa đơn bán hàng là lúc chuyển giao quyền sở hữu hàng cho người mua. Giữ được quy tắc của PR #1 "có hóa đơn thì không hủy" |
| QĐ-3 | Đơn **Hoàn thành** ngay khi giao thành công | Không làm đổi trả sau giao (ngoài phạm vi) |
| QĐ-4 | **Không làm** nút "Yêu cầu hủy" khi đang giao. Chính sách: muốn hủy thì từ chối nhận hàng | Gọn, không thêm cột/trạng thái |
| QĐ-5 | Giao thất bại → `Đã hủy` + hoàn kho. Đơn đã trả tiền → `Chờ hoàn tiền`. Lý do ghi vào nhật ký | Dùng lại luồng hoàn tiền của PR #1 |
| QĐ-6 | Nhân viên được **xác nhận đã nhận tiền cho đơn chuyển khoản đã hủy** → chuyển thẳng `Chờ hoàn tiền` | Vá lỗ hổng tiền treo |
| QĐ-7 | Hoàn tiền 100%, chuyển trả về đúng tài khoản khách đã chuyển (xem sao kê) | Không có phí vận chuyển |
| ~~QĐ-8~~ | ~~Dev tool: có trong cả bản dev lẫn bản đóng gói, **mặc định tắt**, bật bằng `DEV_TOOLS=true`. Chạy `mvn spring-boot:run` thì tự bật~~ | Bỏ theo QĐ-12 |
| ~~QĐ-9~~ | ~~Dev tool đóng vai **cả khách và nhân viên giao hàng**, gọi lại đúng service nghiệp vụ thật~~ | Bỏ theo QĐ-12 |
| ~~QĐ-10~~ | ~~Dev tool **không đưa vào báo cáo**~~ | Bỏ theo QĐ-12 |
| QĐ-11 | Khách **tự hủy được mọi đơn `Chờ duyệt`**, kể cả đã xác nhận thanh toán (khi đó → `Chờ hoàn tiền`). Từ `Đã duyệt` trở đi phải liên hệ nhà sách / từ chối nhận hàng | Giống Shopee, Tiki: shop chưa xử lý thì khách tự hủy, tiền tự vào hàng hoàn |
| QĐ-12 | **Gỡ Dev tool** (thay QĐ-8, 9, 10) | Nhà sách tự giao nên vai "giao hàng" của Dev tool trùng nút nhân viên; Kanban đã cho thấy cả luồng |
| QĐ-13 | **Nhân viên** xác nhận giao thành công / thất bại, khách không bấm "Đã nhận hàng" | Người giao là nhân viên nhà sách, thu tiền COD; chờ khách bấm thì đơn có thể kẹt; giao thất bại chỉ nhà sách biết |
| QĐ-14 | Trang Đơn hàng 2 chế độ: **Bảng (Kanban)** mặc định, **Danh sách** để tra cứu | Xem cả luồng một lượt, không nhảy tab |
| QĐ-15 | Kanban dùng **nút**, không kéo thả | Tránh kéo nhầm / bỏ bước |
| QĐ-16 | Cột Hoàn thành / Đã hủy hiện **20 đơn mới nhất** + "Xem tất cả" | Lọc ngày của API tính theo ngày đặt, "7 ngày gần nhất" dễ hiểu nhầm |
| QĐ-17 | **Mọi lần hủy đơn bắt buộc có lý do** (NV hủy, khách tự hủy, giao thất bại) | Khách và nhân viên đều biết vì sao đơn bị hủy |
| QĐ-18 | Lý do lưu ở cột `DON_HANG.LyDoHuy` (và nhật ký) | Nhật ký chỉ Admin xem, khách cần thấy lý do |
| QĐ-19 | Gộp **Thống kê** vào **Tổng quan** nhân viên, bỏ trang `/staff/reports` | Hai trang trùng số liệu |
| QĐ-20 | Tổng quan Admin còn 4 thẻ số tài khoản, giữ cảnh báo ≥ 5 lần đăng nhập thất bại | Gọn, cảnh báo chỉ hiện khi cần |

## 3. Luồng sau khi bổ sung

```
                 (CK: phải xác nhận đã nhận tiền trước)
Đặt hàng ──► Chờ duyệt ──duyệt (trừ kho)──► Đã duyệt ──bàn giao──► Đang giao ──giao thành công + lập HĐ──► Hoàn thành
                │                             │                      │
                │ khách / NV hủy              │ NV hủy (hoàn kho)    │ giao thất bại (hoàn kho)
                ▼                             ▼                      ▼
              Đã hủy ◄────────────────────────┴──────────────────────┘
                │
                └─ nếu đã thanh toán → Chờ hoàn tiền ──NV xác nhận──► Đã hoàn tiền
```

### Bảng thao tác

| # | Thao tác | Ai | Điều kiện | Kết quả |
|---|---|---|---|---|
| 1 | Đặt hàng | Khách | Giỏ hàng có sách | `Chờ duyệt`, `Chưa thanh toán` |
| 2 | Xác nhận đã nhận tiền | NV | Đơn CK, `Chưa thanh toán` | Chưa hủy → `Đã thanh toán`. **Đã hủy → `Chờ hoàn tiền` (mới)** |
| 3 | Duyệt | NV | `Chờ duyệt`, đủ kho, CK phải `Đã thanh toán` | `Đã duyệt`, trigger trừ kho |
| 4 | **Bàn giao vận chuyển (mới)** | NV | `Đã duyệt` | `Đang giao` |
| 5 | **Giao thành công (lập hóa đơn)** | NV | **`Đang giao`** | `Hoàn thành`, tạo HOA_DON (kèm MaNV), `Đã thanh toán` |
| 6 | **Giao thất bại (mới)** | NV | `Đang giao`, hàng đã về kho | `Đã hủy`, trigger hoàn kho, `Đã thanh toán` → `Chờ hoàn tiền` |
| 7 | Khách tự hủy | Khách | `Chờ duyệt` | `Đã hủy`, `Đã thanh toán` → `Chờ hoàn tiền` **(nới ra, QĐ-11)** |
| 8 | NV hủy | NV | `Chờ duyệt` hoặc `Đã duyệt` | `Đã hủy` (đã duyệt thì hoàn kho), `Đã thanh toán` → `Chờ hoàn tiền` |
| 9 | Xác nhận hoàn tiền | NV | `Đã hủy` + `Chờ hoàn tiền` | `Đã hoàn tiền` |

### COD và chuyển khoản

| Bước | COD | Chuyển khoản trước |
|---|---|---|
| Đặt | `Chờ duyệt`, `Chưa thanh toán` | Như COD, hiện mã QR |
| Trả tiền | Chưa trả | Khách chuyển → NV đối chiếu → `Đã thanh toán` |
| Duyệt | Duyệt ngay | Phải `Đã thanh toán` |
| Giao thành công | Thu tiền mặt → `Đã thanh toán`, lập HĐ → `Hoàn thành` | Lập HĐ → `Hoàn thành` |
| Giao thất bại | `Đã hủy`, hoàn kho, không hoàn tiền | `Đã hủy`, hoàn kho → `Chờ hoàn tiền` |

## 4. Ngoài phạm vi

- Đổi trả / hoàn tiền sau khi đã nhận hàng.
- Đơn vị vận chuyển bên thứ ba, đối soát tiền COD.
- Phí vận chuyển.

## 5. Việc làm sau các task này

Cập nhật báo cáo (`bao_cao/`): BFD, các DFD liên quan đơn hàng, chương 1 (thêm "nhà sách tự giao", "đổi trả ngoài phạm vi"), chương 3, chụp lại ảnh giao diện, rồi `npm run build` trong `bao_cao/`. Không nằm trong TASK_01/02. Chụp lại ảnh trang **Đơn hàng** (Kanban + Danh sách) và **Danh sách hóa đơn**.
