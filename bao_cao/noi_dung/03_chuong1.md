# Giới thiệu hệ thống

## Giới thiệu đề tài

Đề tài của nhóm là hệ thống quản lý bán sách cho một nhà sách bán hàng qua website, đặt tên là Selling_Book_Management. Khách hàng xem sách, đặt hàng và theo dõi đơn ngay trên website; nhân viên bán hàng nhận đơn, duyệt đơn, lập hóa đơn và quản lý sách trên cùng hệ thống đó.

Việc bán sách có mấy điểm dễ sai nếu ghi chép bằng sổ hoặc bảng tính: một đơn thường có nhiều đầu sách, giá bìa hay mức giảm giá khuyến mãi thay đổi theo thời điểm nhưng đơn cũ phải giữ đúng giá và % giảm lúc đặt, số lượng tồn thay đổi liên tục, và cần theo dõi rõ hoàn tiền nếu đơn chuyển khoản bị hủy. Hệ thống tự tính tiền và chiết khấu, trừ kho khi duyệt đơn, hoàn kho khi hủy đơn, lưu hóa đơn (kèm nhân viên lập) để tra cứu và thống kê doanh thu.

Hệ thống có ba nhóm người dùng: quản trị viên (Admin), người mua hàng và nhân viên bán hàng. Admin chỉ quản lý tài khoản người dùng và có giao diện riêng.

Đồ án tập trung vào khâu bán hàng trực tuyến (hướng A – Mua hàng). Các phần không làm: bán hàng trực tiếp tại quầy (POS), nhập – xuất kho với nhà cung cấp, kết nối cổng thanh toán thật (mã QR chuyển khoản dùng tài khoản minh họa), quản lý vận chuyển bên thứ ba và gửi email/SMS.

## Mô tả bài toán

Nhà sách bán sách cho khách qua website và giao tận nơi. Công việc của từng người dùng như sau.

**Quản trị viên** quản lý tài khoản: xem danh sách, thêm tài khoản, sửa tên đăng nhập, đổi vai trò (phân quyền), đặt lại mật khẩu, khóa hoặc mở khóa tài khoản. Khi nhân viên nghỉ việc thì khóa tài khoản chứ không xóa, để hóa đơn cũ (có lưu nhân viên lập) và nhật ký xử lý vẫn còn đầy đủ thông tin người thực hiện. Admin xem được nhật ký hệ thống (ai làm gì, lúc nào, các lần đăng nhập sai). Admin không tham gia bán hàng.

**Người mua hàng** xem sách theo thể loại, tìm theo tên, mã sách hoặc tác giả, lọc theo khoảng giá và xem số lượng còn. Muốn đặt hàng thì phải đăng ký, đăng nhập. Khách cho sách vào giỏ, chọn địa chỉ giao (trong sổ địa chỉ hoặc nhập mới), chọn thanh toán khi nhận hàng (COD) hoặc chuyển khoản, có thể nhập mã khuyến mãi, rồi đặt hàng. Đơn mới ở trạng thái "Chờ duyệt". Đơn chuyển khoản sẽ hiện mã QR với nội dung chuyển khoản là mã đơn. Khách xem lại trạng thái đơn, xem/in hóa đơn của đơn đã lập hóa đơn, theo dõi tình trạng hoàn tiền nếu đơn chuyển khoản bị hủy và được tự hủy khi đơn còn chờ duyệt và chưa thanh toán.

**Nhân viên bán hàng** xem các đơn chờ duyệt. Với đơn chuyển khoản, nhân viên kiểm tra tài khoản ngân hàng, thấy tiền về thì bấm xác nhận đã nhận tiền rồi mới duyệt đơn, sau đó lập và in hóa đơn gửi kèm theo gói sách. Với đơn COD, nhân viên duyệt đơn để xuất sách giao đi; nếu giao thành công và thu đủ tiền thì lập hóa đơn chốt doanh thu (còn nếu khách từ chối nhận thì hủy đơn để hoàn kho). Khi duyệt đơn, nếu đủ hàng thì đơn chuyển sang "Đã duyệt" và số lượng tồn bị trừ; nếu thiếu thì hệ thống báo không đủ hàng. Nếu hủy đơn chuyển khoản đã nhận tiền, đơn tự động chuyển sang trạng thái "Chờ hoàn tiền" để nhân viên chuyển trả lại tiền cho khách rồi bấm "Xác nhận đã hoàn tiền". Ngoài ra nhân viên thêm, sửa, xóa sách và mã khuyến mãi, tra cứu hóa đơn theo khoảng thời gian, xem thống kê doanh thu, sách bán chạy (đồng bộ theo các đơn đã lập hóa đơn) và sách sắp hết.

Theo đề bài, khi duyệt đơn thì số lượng sách trong kho giảm, khi hủy đơn thì số lượng được trả lại. Nhóm cài đặt quy tắc này bằng trigger trong CSDL.

## Mục tiêu của hệ thống

- Tính tiền, chiết khấu tự động và chụp cứng giá bán, phần trăm giảm giá tại thời điểm đặt hàng, tránh nhảy giá đơn cũ.
- Số lượng tồn kho cập nhật ngay khi duyệt hoặc hủy đơn, không duyệt được đơn khi thiếu hàng.
- Khách tự tra cứu, biết sách còn hay hết, đặt hàng trực tuyến, theo dõi trạng thái hoàn tiền và xem/in lại hóa đơn của mình.
- Lưu hóa đơn (kèm người lập) để tra cứu, in lại và làm thống kê doanh thu, sách bán chạy đồng nhất số liệu.
- Phân quyền theo vai trò và ghi lại nhật ký các thao tác quan trọng.

## Dữ liệu đầu vào, xử lý và đầu ra

Bảng: Dữ liệu đầu vào, xử lý và đầu ra của hệ thống {#bang-vao-ra}
<!-- cot: 14,30,30,26 -->
| Nhóm | Dữ liệu đầu vào | Xử lý | Dữ liệu đầu ra |
|---|---|---|---|
| Tài khoản | Tên đăng nhập, mật khẩu, vai trò, họ tên, giới tính, ngày sinh, CCCD, số điện thoại, email; địa chỉ giao hàng | Kiểm tra trùng tên đăng nhập, CCCD; mã hóa mật khẩu; kiểm tra đăng nhập, tài khoản bị khóa; ghi nhật ký | Kết quả đăng nhập, hồ sơ, sổ địa chỉ, danh sách tài khoản |
| Sách, khuyến mãi | Mã sách, tên, thể loại, tác giả, NXB, giá bìa, số lượng tồn, ảnh bìa; mã khuyến mãi, % giảm, ngày hết hạn | Kiểm tra trùng mã, giá và tồn không âm, % giảm từ 0 đến 100; không xóa sách, mã đã có trong đơn | Danh sách sách, mã khuyến mãi |
| Tra cứu | Từ khóa, thể loại, khoảng giá, cách sắp xếp | Lọc theo điều kiện, phân trang | Danh sách sách, chi tiết sách, còn/hết hàng |
| Đặt hàng | Sách và số lượng, mã khuyến mãi, địa chỉ giao, phương thức thanh toán, ghi chú | Kiểm tra tồn kho, hạn mã; lưu giá bìa, % giảm giá và địa chỉ vào đơn; tính tổng tiền | Đơn hàng "Chờ duyệt", thông tin chuyển khoản, hóa đơn của đơn |
| Xử lý đơn | Mã đơn cần xác nhận tiền, duyệt, hủy, xác nhận hoàn tiền | Kiểm tra trạng thái, đủ hàng, đã nhận tiền; trừ/hoàn kho; chuyển chờ/đã hoàn tiền; ghi nhật ký | Trạng thái đơn và thanh toán, thông báo không đủ hàng |
| Hóa đơn | Mã đơn đã duyệt (đã thu tiền / giao COD thành công), khoảng thời gian tra cứu | Tổng tiền = Σ(số lượng × đơn giá) × (1 − %KM); lưu nhân viên lập hóa đơn | Hóa đơn in, danh sách hóa đơn |
| Thống kê | Khoảng thời gian, kiểu nhóm (ngày/tháng), ngưỡng tồn | Cộng doanh thu và đếm sách bán từ các đơn đã lập hóa đơn | Doanh thu, sách bán chạy, sách sắp hết |

## Yêu cầu chức năng và phi chức năng

### Yêu cầu chức năng

Bảng: Yêu cầu chức năng theo vai trò {#bang-yeu-cau-chuc-nang}
<!-- cot: 20,58,22 -->
| Vai trò | Yêu cầu chức năng | Chức năng (BFD) |
|---|---|---|
| Quản trị viên | Tra cứu, thêm, sửa, phân quyền, đặt lại mật khẩu, khóa/mở khóa tài khoản; xem tổng quan, nhật ký hệ thống; giao diện tách riêng | 1.1 – 1.7 |
| Mọi người dùng | Đăng nhập, đăng xuất; sửa hồ sơ, đổi mật khẩu | 2.2, 2.3 |
| Người mua hàng | Đăng ký; sổ địa chỉ; xem, tìm kiếm, lọc, sắp xếp, xem chi tiết sách; giỏ hàng; chọn địa chỉ giao, kiểm tra mã khuyến mãi, đặt hàng COD hoặc chuyển khoản; theo dõi đơn, xem/in hóa đơn, tự hủy đơn | 2.1, 2.4, 4.1 – 4.4, 5.1 – 5.6 |
| Nhân viên bán hàng | Thêm, sửa, xóa sách và mã khuyến mãi; xem đơn, xác nhận tiền chuyển khoản, duyệt đơn (trừ kho), hủy đơn (hoàn kho), xác nhận hoàn tiền; lập, in, tra cứu hóa đơn; thống kê | 3.1 – 3.6, 6.1 – 6.5, 7.1 – 7.3, 8.1 – 8.3 |

### Yêu cầu phi chức năng

Bảng: Yêu cầu phi chức năng {#bang-phi-chuc-nang}
<!-- cot: 18,82 -->
| Nhóm | Yêu cầu |
|---|---|
| Bảo mật | Mật khẩu lưu dạng mã hóa BCrypt; đăng nhập dùng JWT; kiểm tra quyền ở phía máy chủ; không trả mật khẩu ra giao diện |
| Toàn vẹn dữ liệu | Có khóa chính, khóa ngoại, ràng buộc CHECK; trừ/hoàn kho do trigger thực hiện; khi đổi trạng thái đơn có kiểm tra trạng thái cũ để hai nhân viên không duyệt trùng một đơn |
| Hiệu năng | Các danh sách đều phân trang; tạo chỉ mục cho các cột hay tìm kiếm |
| Dễ dùng | Giao diện tiếng Việt, báo lỗi rõ ràng, dùng được trên điện thoại |
| Nhật ký | Nhật ký chỉ thêm mới, không sửa, không xóa |
