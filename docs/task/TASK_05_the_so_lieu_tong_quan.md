# TASK_05 – Gọn thẻ số liệu ở Tổng quan / Thống kê

**Trạng thái:** Chờ kiểm
**Nhánh:** `feat/giao-hang` (cập nhật PR #2)
**Nguồn:** góp ý của người dùng: "để 4 cái thôi: doanh thu, số đơn, đơn hoàn thành, đơn đã hủy".

## Được đọc
- `frontend/src/features/report/components/ReportWidgets.tsx`, `frontend/src/pages/staff/DashboardPage.tsx`, `frontend/src/pages/staff/ReportPage.tsx`

## Được ghi
- `frontend/src/features/report/components/ReportWidgets.tsx`
- `frontend/src/styles/global.css`
- `docs/02_nghiep_vu_va_luong_xu_ly.md` (UC-11)
- `docs/task/TASK_05_the_so_lieu_tong_quan.md`, `docs/task/README.md`

## Việc cần làm
1. `KpiCards` chỉ còn 4 thẻ: **Doanh thu**, **Tổng số đơn** (= chờ duyệt + đã duyệt + đang giao + hoàn thành + đã hủy trong kỳ, tính ở frontend từ `SummaryDto`), **Đơn hoàn thành**, **Đơn đã hủy**. Dùng chung cho trang Tổng quan và Thống kê. Backend không đổi.
2. Số tiền trên thẻ không xuống dòng (chữ "đ" đang bị tách xuống dòng dưới).
3. `docs/02` UC-11: sửa mô tả thẻ KPI.

## Tiêu chí xong
- [x] `npm run typecheck`, `npm run build` không lỗi.
- [ ] Tổng quan và Thống kê hiện đúng 4 thẻ; Tổng số đơn = tổng 5 trạng thái của `GET /api/staff/reports/summary`. *(Công thức đã kiểm với API: hôm nay 0 + 1 + 0 + 5 + 8 = 14; chưa xem trên trình duyệt.)*

## Báo cáo khi xong
- typecheck, build: không lỗi. Backend không đổi.
- "Số đơn" hiểu là **tổng số đơn** đặt trong kỳ (mọi trạng thái); thẻ "Số hóa đơn" bị bỏ. Nếu ý là số hóa đơn thì chỉ cần đổi 1 dòng trong `KpiCards`.
- Chưa xem trên trình duyệt.
