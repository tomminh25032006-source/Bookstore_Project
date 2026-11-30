# Tổng kết

## Kết quả đạt được

Bảng: Đối chiếu kết quả với yêu cầu đồ án {#bang-doi-chieu}
<!-- cot: 34,66 -->
| Yêu cầu | Kết quả |
|---|---|
| Giới thiệu HTTT, mục tiêu, dữ liệu vào/ra, xử lý | Chương 1 |
| Sơ đồ chức năng, ngữ cảnh, luồng dữ liệu mức đỉnh, dưới đỉnh | Chương 2: BFD 8 nhóm chức năng, sơ đồ ngữ cảnh, DFD mức đỉnh, 8 DFD dưới đỉnh |
| Lược đồ CSDL dựa trên kho dữ liệu, mô tả bảng | Chương 3: 7 kho dữ liệu thành 8 bảng, mô tả thuộc tính, ràng buộc, trigger |
| Hình ảnh, giới thiệu chức năng phần mềm | Chương 3: ảnh chụp giao diện 3 vai trò |
| Phương án cài đặt, hướng dẫn sử dụng | Chương 4 |
| CSDL có dữ liệu demo, tài khoản test, giao dịch | 12 sách, 3 mã khuyến mãi, 5 tài khoản (1 bị khóa), 5 đơn hàng, 2 hóa đơn |
| Giao diện Admin tách biệt, quản lý user | Đăng nhập và giao diện riêng; thêm, sửa, phân quyền, đặt lại mật khẩu, khóa/mở khóa; nhật ký hệ thống |
| Người mua: xem hàng, tìm kiếm, lọc theo giá, tên; mua hàng | Có đủ, thêm giao hàng tận nơi, COD/chuyển khoản, mã khuyến mãi |
| Nhân viên: duyệt, hủy đơn (trừ/hoàn kho); in, lưu, xem hóa đơn theo thời gian; thống kê; thêm xóa sửa sản phẩm | Có đủ; trừ/hoàn kho bằng trigger |

## Ưu điểm

- Tồn kho được trừ/hoàn bằng trigger trong CSDL, và khi đổi trạng thái đơn có kiểm tra trạng thái cũ, nên không bị trừ kho hai lần khi hai nhân viên cùng thao tác.
- Đơn hàng lưu lại giá bán và địa chỉ giao lúc đặt, nên sửa giá sách hay sửa sổ địa chỉ sau này không làm thay đổi đơn và hóa đơn cũ.
- Phân quyền kiểm tra ở máy chủ, giao diện Admin tách riêng, có nhật ký để biết ai đã duyệt, hủy đơn.
- Có 33 ca kiểm thử tự động và dữ liệu demo cho các trường hợp như thiếu hàng, mã hết hạn, tài khoản bị khóa.

## Hạn chế

- Chưa kết nối cổng thanh toán thật, nhân viên phải tự kiểm tra tiền chuyển khoản.
- Chưa có phiếu nhập kho, nhập hàng bằng cách sửa số lượng tồn của sách.
- Chưa gửi email/SMS khi đơn đổi trạng thái.
- Chưa tính phí vận chuyển; hoàn tiền cho đơn chuyển khoản bị hủy vẫn làm tay.
- Khuyến mãi chỉ giảm theo phần trăm.

## Hướng phát triển

- Kết nối cổng thanh toán (VNPay, MoMo) để tự xác nhận tiền chuyển khoản.
- Làm thêm phần nhập – xuất kho, nhà cung cấp (hướng B).
- Gửi email khi đơn được duyệt hoặc hủy; cho khách đánh giá sách.
- Thêm các loại khuyến mãi khác: giảm số tiền cố định, giới hạn lượt dùng, đơn tối thiểu.
- Đưa hệ thống lên máy chủ thật để dùng thử.
