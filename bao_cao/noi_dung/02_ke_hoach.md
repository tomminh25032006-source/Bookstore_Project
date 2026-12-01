#* Kế hoạch làm việc và phân công nhiệm vụ

## Thông tin nhóm và chức năng phụ trách

Bảng: Danh sách thành viên và nhóm chức năng phụ trách {#bang-thanh-vien}
<!-- cot: 6,14,20,40,20 -->
| STT | MSSV | Họ và tên | Nhóm chức năng phụ trách | Mã chức năng (BFD) |
|---|---|---|---|---|
| 1 | 3124560055 | Lê Đặng Hoàng Minh | Quản trị hệ thống; Thống kê, báo cáo; chủ trì tổng hợp sơ đồ mức đỉnh và báo cáo | 1.1 – 1.7; 8.1 – 8.3 |
| 2 | 3124560063 | Huỳnh Thành Nhân | Quản lý tài khoản cá nhân (đăng ký, đăng nhập, hồ sơ, sổ địa chỉ); Tra cứu sách | 2.1 – 2.4; 4.1 – 4.4 |
| 3 | 3124560070 | Trương Đại Phát | Quản lý sách và khuyến mãi; Quản lý hóa đơn | 3.1 – 3.6; 7.1 – 7.3 |
| 4 | 3124560073 | Lê Ngọc Quý | Đặt hàng (giỏ hàng, địa chỉ giao, mã khuyến mãi, lập đơn, thanh toán, theo dõi – xem hóa đơn, tự hủy) | 5.1 – 5.6 |
| 5 | 3124560086 | Nguyễn Thanh Thiện | Xử lý đơn hàng (tra cứu, xác nhận chuyển khoản, duyệt – trừ kho, hủy – hoàn kho, xác nhận hoàn tiền) | 6.1 – 6.5 |

## Phân công chi tiết theo chức năng

Bảng: Phân công chi tiết từng thành viên theo chức năng {#bang-phan-cong}
<!-- cot: 15,21,24,21,19 -->
| Thành viên | Phân tích | Thiết kế CSDL và giao diện | Cài đặt (backend + frontend) | Kiểm thử, báo cáo |
|---|---|---|---|---|
| **Lê Đặng Hoàng Minh** | DFD dưới đỉnh 1.0, 8.0; chủ trì sơ đồ ngữ cảnh, DFD mức đỉnh, kiểm tra cân bằng giữa các mức | Bảng NGUOI_DUNG (phần quản trị), NHAT_KY_HE_THONG; giao diện Admin (đăng nhập riêng, tổng quan, tài khoản, nhật ký), trang thống kê | Module quản trị tài khoản, nhật ký hệ thống, thống kê; layout khu vực Admin | Kiểm thử tích hợp API (7 ca), kiểm thử phân quyền; viết Chương 2 (phần chung), Chương 5; ghép và định dạng báo cáo |
| **Huỳnh Thành Nhân** | DFD dưới đỉnh 2.0, 4.0 | Bảng NGUOI_DUNG (hồ sơ), DIA_CHI; trang đăng nhập, đăng ký, tài khoản – sổ địa chỉ, trang chủ, danh sách và chi tiết sách | Đăng nhập JWT, băm mật khẩu BCrypt, hồ sơ, sổ địa chỉ; tra cứu – lọc – sắp xếp sách | Kiểm thử hồ sơ, sổ địa chỉ (4 ca); viết mô tả DFD 2.0, 4.0 và giao diện tương ứng |
| **Trương Đại Phát** | DFD dưới đỉnh 3.0, 7.0 | Bảng SACH, KHUYEN_MAI, HOA_DON; trang quản lý sách, khuyến mãi, lập – tra cứu – in hóa đơn | Thêm/sửa/xóa sách, mã khuyến mãi; lập hóa đơn (lưu nhân viên lập), mẫu in hóa đơn | Kiểm thử hóa đơn (7 ca); viết mô tả DFD 3.0, 7.0, mô tả bảng CSDL |
| **Lê Ngọc Quý** | DFD dưới đỉnh 5.0; quy tắc tính tiền, khuyến mãi | Bảng DON_HANG, CHI_TIET_DON_HANG (phần đặt hàng); trang giỏ hàng, thanh toán 3 bước, đơn hàng của tôi, khung chuyển khoản QR, xem hóa đơn | Giỏ hàng, đặt hàng (chép giá, % giảm và địa chỉ vào đơn), tính tiền, tự hủy đơn, khách xem hóa đơn | Kiểm thử tính tiền (4 ca); viết Chương 1, mô tả DFD 5.0 |
| **Nguyễn Thanh Thiện** | DFD dưới đỉnh 6.0; vòng đời đơn hàng, trạng thái thanh toán | Trigger trừ/hoàn kho, sequence, chỉ mục, dữ liệu mẫu; trang quản lý đơn, chi tiết đơn, tổng quan nhân viên | Xác nhận đã nhận tiền, duyệt đơn, hủy đơn, xác nhận hoàn tiền (UPDATE nguyên tử chống xung đột) | Kiểm thử nghiệp vụ đơn hàng (16 ca); kịch bản demo; viết Chương 4 (cài đặt) |

## Kế hoạch thực hiện theo tuần

Bảng: Kế hoạch thực hiện đồ án theo tuần {#bang-ke-hoach}
<!-- cot: 8,44,24,24 -->
| Tuần | Nội dung công việc | Người thực hiện | Kết quả |
|---|---|---|---|
| 1 | Lập nhóm, chọn đề tài, chọn hướng A – Mua hàng; thống nhất công cụ | Cả nhóm | Đề tài, kho mã nguồn |
| 2 – 3 | Tìm hiểu nghiệp vụ bán sách, xác định yêu cầu, quy tắc nghiệp vụ; vẽ sơ đồ phân rã chức năng; chia việc theo chức năng | Cả nhóm | BFD, danh sách yêu cầu |
| 4 | Vẽ sơ đồ ngữ cảnh, DFD mức đỉnh; mỗi thành viên vẽ DFD dưới đỉnh của chức năng mình | Mỗi người phần mình; Minh kiểm tra cân bằng | Bộ sơ đồ luồng dữ liệu |
| 5 | Thiết kế CSDL từ các kho dữ liệu; viết script SQL, trigger, dữ liệu mẫu | Thiện (chủ trì), mỗi người bảng của mình | Script SQL chạy được |
| 6 | Báo cáo giữa kỳ, vấn đáp; sửa sơ đồ theo góp ý của giảng viên | Cả nhóm | Bản báo cáo giữa kỳ đã chỉnh sửa |
| 7 | Dựng khung backend (Spring Boot, JWT) và frontend (React); mỗi người làm API cho chức năng của mình | Nhân (khung bảo mật), cả nhóm | API chạy được, có tài liệu Swagger |
| 8 | Làm giao diện theo chức năng; ghép luồng đặt hàng – duyệt – lập hóa đơn | Cả nhóm | Giao diện đủ 3 vai trò |
| 9 | Kiểm thử đơn vị, kiểm thử tích hợp, sửa lỗi; chuẩn bị dữ liệu và kịch bản demo | Mỗi người phần mình; Thiện (kịch bản demo) | 38/38 ca kiểm thử đạt |
| 10 | Hoàn thiện báo cáo, hướng dẫn cài đặt – sử dụng; đóng gói sản phẩm nộp | Minh (tổng hợp), cả nhóm | Báo cáo, mã nguồn, script SQL |
| 11 | Trình bày, demo đồ án | Cả nhóm | – |

## Tự đánh giá mức độ đóng góp

Nhóm thống nhất mức độ đóng góp của các thành viên như sau:

Bảng: Tự đánh giá mức độ đóng góp của các thành viên {#bang-danh-gia}
<!-- cot: 7,15,25,18,35 -->
| STT | MSSV | Họ và tên | Khối lượng công việc (%) | Ký xác nhận |
|---|---|---|---|---|
| 1 | 3124560055 | Lê Đặng Hoàng Minh | 100% | |
| 2 | 3124560063 | Huỳnh Thành Nhân | 100% | |
| 3 | 3124560070 | Trương Đại Phát | 100% | |
| 4 | 3124560073 | Lê Ngọc Quý | 100% | |
| 5 | 3124560086 | Nguyễn Thanh Thiện | 100% | |
