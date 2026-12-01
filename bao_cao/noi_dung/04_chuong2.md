# Phân tích hệ thống

## Sơ đồ phân rã chức năng

Sơ đồ phân rã chức năng (BFD) chia hệ thống thành 8 nhóm chức năng. Bản giữa kỳ nhóm chia theo người dùng, bản này sửa lại chia theo chức năng; vai trò nào dùng chức năng nào xem ở [[bang-yeu-cau-chuc-nang]]. Số hiệu 1 – 8 trùng với tiến trình 1.0 – 8.0 ở DFD mức đỉnh, số hiệu x.y trùng với tiến trình ở DFD dưới đỉnh.

![Sơ đồ phân rã chức năng của hệ thống Selling_Book_Management](so_do/png/01_bfd.png){#hinh-bfd ngang}

## Sơ đồ ngữ cảnh

Sơ đồ ngữ cảnh (DFD mức 0) xem cả hệ thống là một tiến trình duy nhất và chỉ thể hiện dữ liệu trao đổi với ba tác nhân ngoài. Theo đúng quy tắc, sơ đồ không có kho dữ liệu. Sơ đồ ở [[hinh-ngu-canh]], cuối mục này.

Bảng: Các tác nhân ngoài của hệ thống {#bang-tac-nhan}
<!-- cot: 22,78 -->
| Tác nhân | Vai trò đối với hệ thống |
|---|---|
| KHÁCH HÀNG (Người mua hàng) | Gửi thông tin tài khoản, tiêu chí tra cứu, thông tin đặt hàng; nhận thông tin sách, thông tin đơn hàng. Khách chưa đăng nhập chỉ được tra cứu sách. |
| NHÂN VIÊN BÁN HÀNG | Gửi thông tin sách, khuyến mãi, thông tin xử lý đơn, lập và tra cứu hóa đơn, tiêu chí thống kê; nhận danh sách đơn cần xử lý, hóa đơn, báo cáo. |
| QUẢN TRỊ VIÊN (Admin) | Gửi thông tin quản trị tài khoản và điều kiện lọc nhật ký; nhận danh sách tài khoản, nhật ký, số liệu tổng quan. |

Bảng: Các luồng dữ liệu trên sơ đồ ngữ cảnh {#bang-luong-ngu-canh}
<!-- cot: 30,22,48 -->
| Luồng dữ liệu | Nguồn → Đích | Nội dung chính |
|---|---|---|
| Thông tin tài khoản cá nhân | KH, NV, QTV → Hệ thống | Thông tin đăng ký (chỉ KH), đăng nhập, hồ sơ, mật khẩu, địa chỉ giao hàng (chỉ KH) |
| Kết quả xử lý tài khoản | Hệ thống → KH, NV, QTV | Kết quả đăng ký, kết quả đăng nhập, sổ địa chỉ |
| Tiêu chí tra cứu sách | KH → Hệ thống | Từ khóa, thể loại, khoảng giá, cách sắp xếp, mã sách |
| Thông tin sách | Hệ thống → KH | Danh sách sách, chi tiết sách, số lượng còn |
| Thông tin đặt hàng | KH → Hệ thống | Sách và số lượng, địa chỉ giao, mã khuyến mãi, phương thức thanh toán, ghi chú; mã đơn cần xem, đơn cần hủy |
| Thông tin đơn hàng | Hệ thống → KH | Giỏ hàng, kết quả kiểm tra mã, đơn đã đặt và thông tin chuyển khoản, trạng thái đơn, hóa đơn bán hàng |
| Thông tin quản trị hệ thống | QTV → Hệ thống | Điều kiện tra cứu, thông tin tài khoản mới/cần sửa, vai trò mới, mật khẩu mới, tài khoản cần khóa/mở khóa, điều kiện lọc nhật ký |
| Kết quả quản trị hệ thống | Hệ thống → QTV | Danh sách tài khoản, nhật ký và số liệu tổng quan |
| Thông tin sách, khuyến mãi | NV → Hệ thống | Thông tin sách và mã khuyến mãi cần thêm, sửa, xóa |
| Thông tin xử lý đơn hàng | NV → Hệ thống | Điều kiện lọc đơn, mã đơn đã nhận tiền, cần duyệt, cần hủy, đã hoàn tiền |
| Thông tin đơn hàng cần xử lý | Hệ thống → NV | Danh sách đơn hàng, thông báo không đủ hàng |
| Thông tin lập, tra cứu hóa đơn | NV → Hệ thống | Mã đơn cần lập hóa đơn, mã hóa đơn cần in, khoảng thời gian tra cứu |
| Hóa đơn bán hàng | Hệ thống → NV | Hóa đơn bản in, danh sách hóa đơn |
| Tiêu chí thống kê | NV → Hệ thống | Khoảng thời gian, kiểu thống kê, ngưỡng tồn kho |
| Báo cáo thống kê | Hệ thống → NV | Báo cáo doanh thu, sách bán chạy, sách sắp hết hàng |

![Sơ đồ ngữ cảnh của hệ thống](so_do/png/02_ngu_canh.png){#hinh-ngu-canh ngang}

## Sơ đồ luồng dữ liệu mức đỉnh

DFD mức đỉnh phân rã tiến trình 0 thành 8 tiến trình, mỗi tiến trình ứng với một nhóm chức năng trong sơ đồ phân rã chức năng, và đưa vào 7 kho dữ liệu. Toàn bộ luồng giữa tác nhân và tiến trình giữ **đúng tên** như ở sơ đồ ngữ cảnh, bảo đảm cân bằng giữa hai mức. Sơ đồ ở [[hinh-dfd-dinh]], cuối mục này.

Một số điểm cần lưu ý khi đọc sơ đồ:

- Kho **D7 Nhật ký hệ thống** được hầu hết tiến trình ghi vào nên được vẽ lặp ở ba vị trí; kho **D3 Sách**, **D6 Hóa đơn** và **D1 Tài khoản** được vẽ lặp khi phục vụ nhiều nhóm tiến trình ở hai phía sơ đồ. Bản vẽ lặp có thêm vạch dọc trong ô số hiệu.
- Các tiến trình không trao đổi dữ liệu trực tiếp với nhau mà thông qua kho, vì chúng xảy ra vào những thời điểm khác nhau: khách đặt hàng (5.0) ghi đơn vào D5, sau đó nhân viên mới đọc D5 để duyệt (6.0), rồi lập hóa đơn (7.0).
- Do cấu trúc liên kết giữa các tiến trình 6.0, 7.0, 8.0 với hai kho D5, D6 và tác nhân Nhân viên, không thể vẽ mà không có chỗ cắt; chỗ cắt duy nhất (luồng "Hóa đơn của đơn hàng" đi qua cặp luồng thống kê) được đánh dấu bằng cầu vượt.

Bảng: Các tiến trình của DFD mức đỉnh {#bang-tien-trinh-dinh}
<!-- cot: 9,24,45,22 -->
| Số hiệu | Tiến trình | Chức năng | Tác nhân liên quan |
|---|---|---|---|
| 1.0 | Quản trị hệ thống | Quản lý tài khoản, phân quyền, khóa/mở khóa, theo dõi nhật ký | Quản trị viên |
| 2.0 | Quản lý tài khoản cá nhân | Đăng ký, đăng nhập, hồ sơ, mật khẩu, sổ địa chỉ | Khách hàng, Nhân viên, Quản trị viên |
| 3.0 | Quản lý sách và khuyến mãi | Thêm, sửa, xóa sách và mã khuyến mãi | Nhân viên |
| 4.0 | Tra cứu sách | Xem, tìm kiếm, lọc, sắp xếp, xem chi tiết sách | Khách hàng |
| 5.0 | Đặt hàng | Giỏ hàng, địa chỉ giao, mã khuyến mãi, lập đơn, theo dõi, xem hóa đơn, tự hủy | Khách hàng |
| 6.0 | Xử lý đơn hàng | Tra cứu, xác nhận chuyển khoản, duyệt (trừ kho), hủy (hoàn kho), xác nhận hoàn tiền | Nhân viên |
| 7.0 | Quản lý hóa đơn | Lập, in, tra cứu hóa đơn | Nhân viên |
| 8.0 | Thống kê, báo cáo | Doanh thu, sách bán chạy, sách sắp hết | Nhân viên |

![Sơ đồ luồng dữ liệu mức đỉnh](so_do/png/03_dfd_muc_dinh.png){#hinh-dfd-dinh ngang}

## Sơ đồ luồng dữ liệu mức dưới đỉnh

Mỗi tiến trình ở mức đỉnh được phân rã thành một sơ đồ con, tiến trình con đánh số x.1, x.2, … trùng với chức năng trong sơ đồ phân rã chức năng.

### DFD dưới đỉnh tiến trình 1.0 – Quản trị hệ thống

![DFD dưới đỉnh tiến trình 1.0 – Quản trị hệ thống](so_do/png/04_dfd_1.png){#hinh-dfd-1}

- **1.1 Tra cứu tài khoản**: nhận điều kiện tra cứu, đọc D1, trả danh sách tài khoản cho Quản trị viên.
- **1.2 Thêm tài khoản**: đọc D1 để kiểm tra tên đăng nhập đã có; hợp lệ thì ghi tài khoản mới vào D1 với mật khẩu đã băm.
- **1.3 Sửa thông tin tài khoản**: sửa tên đăng nhập (và vai trò) của tài khoản; đọc D1 để kiểm tra tên mới không trùng tài khoản khác, rồi ghi lại vào D1.
- **1.4 Phân quyền tài khoản**: ghi vai trò mới vào D1. Trước khi đổi, đọc số Admin đang hoạt động để hệ thống luôn còn ít nhất một Admin, và không cho Admin tự đổi vai trò của mình.
- **1.5 Đặt lại mật khẩu**: ghi mật khẩu mới (đã mã hóa) vào D1.
- **1.6 Khóa, mở khóa tài khoản**: thay cho thao tác xóa; cũng kiểm tra số Admin đang hoạt động trước khi khóa.
- **1.7 Theo dõi nhật ký hệ thống**: đọc D7 và số liệu tài khoản trong D1 để trả nhật ký và số liệu tổng quan.
- Các tiến trình 1.2 – 1.6 đều ghi một bản ghi "Nhật ký thao tác" vào D7, nội dung ghi rõ giá trị cũ và mới.

**Cân bằng với mức đỉnh**: luồng "Thông tin quản trị hệ thống" được tách thành 7 luồng vào của 1.1 – 1.7; luồng "Kết quả quản trị hệ thống" gồm "Danh sách tài khoản" và "Nhật ký, số liệu tổng quan"; các luồng đọc/ghi D1, D7 là thành phần của các luồng D1 ↔ 1.0, D7 ↔ 1.0 ở mức đỉnh.

### DFD dưới đỉnh tiến trình 2.0 – Quản lý tài khoản cá nhân

![DFD dưới đỉnh tiến trình 2.0 – Quản lý tài khoản cá nhân](so_do/png/05_dfd_2.png){#hinh-dfd-2}

- **2.1 Đăng ký tài khoản**: chỉ dành cho Khách hàng; đọc D1 kiểm tra trùng tên đăng nhập, ghi tài khoản mới, vai trò luôn là Người mua hàng.
- **2.2 Đăng nhập hệ thống**: cả ba tác nhân dùng chung; đọc thông tin xác thực (mật khẩu băm, vai trò, trạng thái) trong D1, trả kết quả đăng nhập; mọi lần đăng nhập thành công hay thất bại đều ghi nhật ký.
- **2.3 Cập nhật hồ sơ, đổi mật khẩu**: cả ba tác nhân dùng chung; đọc hồ sơ, mật khẩu hiện tại và ghi giá trị mới vào D1 (kiểm tra CCCD không trùng, mật khẩu cũ đúng).
- **2.4 Quản lý sổ địa chỉ**: chỉ dành cho Khách hàng; đọc/ghi D2, bảo đảm tối đa 10 địa chỉ, không trùng, luôn có một địa chỉ mặc định.
- Luồng của Quản trị viên tới 2.3 được vẽ vòng bên phải hộp Nhân viên để không cắt các luồng khác.

**Cân bằng với mức đỉnh**: "Thông tin tài khoản cá nhân" của từng tác nhân được tách thành thông tin đăng ký (chỉ KH), đăng nhập, hồ sơ – mật khẩu, địa chỉ (chỉ KH); "Kết quả xử lý tài khoản" gồm kết quả đăng ký, kết quả đăng nhập, sổ địa chỉ.

### DFD dưới đỉnh tiến trình 3.0 – Quản lý sách và khuyến mãi

![DFD dưới đỉnh tiến trình 3.0 – Quản lý sách và khuyến mãi](so_do/png/06_dfd_3.png){#hinh-dfd-3}

- **3.1 – 3.3** thêm, sửa, xóa sách: ghi vào D3. Sửa sách cũng là cách nhân viên cập nhật số lượng tồn khi nhập thêm hàng. Sửa giá không ảnh hưởng đơn cũ vì đơn đã lưu đơn giá bán riêng. Sách đã có trong đơn hàng không xóa được (bảo đảm bằng khóa ngoại).
- **3.4 – 3.6** thêm, sửa, xóa mã khuyến mãi: ghi vào D4; mã đã dùng trong đơn không xóa được.
- Mọi thao tác thêm, sửa, xóa đều ghi nhật ký vào D7.

**Cân bằng với mức đỉnh**: "Thông tin sách, khuyến mãi" tách thành 6 luồng vào; "Sách cập nhật" gồm sách mới, thông tin đã sửa, sách bị xóa; "Mã khuyến mãi cập nhật" tương tự.

### DFD dưới đỉnh tiến trình 4.0 – Tra cứu sách

![DFD dưới đỉnh tiến trình 4.0 – Tra cứu sách](so_do/png/07_dfd_4.png){#hinh-dfd-4}

Bốn tiến trình con cùng đọc kho D3 và trả kết quả cho Khách hàng: **4.1** xem danh sách sách theo trang; **4.2** tìm kiếm theo từ khóa (so khớp mã sách, tên sách, tác giả); **4.3** lọc theo thể loại, khoảng giá và sắp xếp theo giá hoặc tên (kiểm tra giá tối thiểu không lớn hơn giá tối đa); **4.4** xem chi tiết sách kèm số lượng còn. Tiến trình 4.0 chỉ đọc, không ghi dữ liệu.

**Cân bằng với mức đỉnh**: "Tiêu chí tra cứu sách" = trang danh mục + từ khóa + thể loại, khoảng giá, cách sắp xếp + mã sách; "Thông tin sách" = danh sách sách + kết quả tìm kiếm + danh sách đã lọc + chi tiết sách.

### DFD dưới đỉnh tiến trình 5.0 – Đặt hàng

![DFD dưới đỉnh tiến trình 5.0 – Đặt hàng](so_do/png/08_dfd_5.png){#hinh-dfd-5}

- **5.1 Quản lý giỏ hàng**: đọc giá bìa, số lượng tồn từ D3; số lượng trong giỏ không vượt quá tồn. Giỏ hàng là bản nháp phía người dùng, chưa phải đơn hàng.
- **5.2 Xác định địa chỉ giao hàng**: đọc sổ địa chỉ D2 để khách chọn địa chỉ có sẵn (mặc định được chọn sẵn) hoặc nhập địa chỉ mới.
- **5.3 Kiểm tra mã khuyến mãi**: đọc D4, báo mã hợp lệ (còn hạn) hoặc không hợp lệ.
- **5.4 Lập đơn đặt hàng**: nhận thông tin đơn đặt hàng (sách, số lượng, mã khuyến mãi, địa chỉ giao, phương thức thanh toán, ghi chú); kiểm tra lại tồn kho (D3) và mã khuyến mãi (D4) ngay lúc đặt; chép giá bìa thành đơn giá bán và chụp cứng phần trăm giảm giá vào đơn; lấy địa chỉ khách đã chọn trong D2 (hoặc địa chỉ mới nhập) chép vào đơn, nếu khách tick "lưu vào sổ địa chỉ" thì ghi địa chỉ mới vào D2; ghi đơn mới vào D5 với trạng thái "Chờ duyệt – Chưa thanh toán"; ghi nhật ký; trả đơn đã đặt kèm thông tin chuyển khoản (mã QR) nếu khách chọn chuyển khoản.
- **5.5 Theo dõi đơn, xem hóa đơn**: đọc đơn của khách trong D5 và hóa đơn tương ứng (nếu có) trong D6, trả trạng thái đơn, tình trạng thanh toán/hoàn tiền và hóa đơn bán hàng cho khách xem/in.
- **5.6 Tự hủy đơn hàng**: đọc D5 kiểm tra đơn còn "Chờ duyệt" và "Chưa thanh toán", ghi trạng thái đã hủy và nhật ký.

**Cân bằng với mức đỉnh**: luồng gộp "Thông tin đặt hàng" và "Thông tin đơn hàng" được tách thành các luồng vào/ra của 5.1 – 5.6; các luồng với D2, D3, D4, D5, D6, D7 giữ đúng tên như mức đỉnh ("Đơn hàng mới, đơn đã hủy" gồm "Đơn hàng mới" của 5.4 và "Đơn đã hủy" của 5.6). Kho D2 vẽ lặp ở bên phải để luồng của 5.4 không cắt các luồng khác.

### DFD dưới đỉnh tiến trình 6.0 – Xử lý đơn hàng

![DFD dưới đỉnh tiến trình 6.0 – Xử lý đơn hàng](so_do/png/09_dfd_6.png){#hinh-dfd-6}

- **6.1 Tra cứu đơn hàng**: đọc D5 theo điều kiện lọc (trạng thái, trạng thái thanh toán, khoảng ngày, mã đơn, khách hàng).
- **6.2 Xác nhận thanh toán chuyển khoản**: nhân viên đối chiếu sao kê ngân hàng (nội dung chuyển khoản là mã đơn) rồi xác nhận; chỉ áp dụng cho đơn chuyển khoản chưa hủy, chưa thanh toán.
- **6.3 Duyệt đơn hàng**: đọc chi tiết đơn, trạng thái thanh toán (D5) và số lượng tồn (D3). Nếu đủ hàng và (đơn COD hoặc đã nhận tiền) thì ghi trạng thái "Đã duyệt" và trừ kho; nếu thiếu thì trả "Thông báo không đủ hàng" liệt kê sách thiếu.
- **6.4 Hủy đơn hàng**: đọc D6 để kiểm tra đơn đã có hóa đơn chưa; nếu đơn đã duyệt và chưa có hóa đơn thì hoàn kho vào D3. Nếu đơn đã nhận tiền chuyển khoản, hệ thống đồng thời chuyển trạng thái thanh toán sang "Chờ hoàn tiền".
- **6.5 Xác nhận hoàn tiền**: nhân viên sau khi chuyển trả lại tiền cho khách bấm xác nhận trên đơn "Đã hủy – Chờ hoàn tiền" để chuyển sang "Đã hoàn tiền" và ghi nhật ký vào D7.
- Việc trừ/hoàn kho được cài đặt bằng trigger trên bảng đơn hàng, là nơi duy nhất thay đổi số lượng tồn khi duyệt/hủy.

**Cân bằng với mức đỉnh**: "Thông tin xử lý đơn hàng" = điều kiện lọc + mã đơn đã nhận tiền + mã đơn cần duyệt + mã đơn cần hủy + mã đơn đã hoàn tiền; "Thông tin đơn hàng cần xử lý" = danh sách đơn + thông báo không đủ hàng; "Số lượng tồn mới" gồm trừ kho (6.3) và hoàn kho (6.4).

### DFD dưới đỉnh tiến trình 7.0 – Quản lý hóa đơn

![DFD dưới đỉnh tiến trình 7.0 – Quản lý hóa đơn](so_do/png/10_dfd_7.png){#hinh-dfd-7}

- **7.1 Lập hóa đơn**: nhận mã đơn (đã duyệt; nếu chuyển khoản phải đã nhận tiền; nếu COD nghĩa là đã giao hàng và thu đủ tiền); đọc chi tiết đơn (D5) đã có sẵn phần trăm giảm giá, kiểm tra đơn chưa có hóa đơn (D6), đọc thông tin nhân viên lập từ D1; tính tổng tiền; ghi hóa đơn mới (kèm mã nhân viên lập) vào D6, cập nhật trạng thái thanh toán của đơn thành "Đã thanh toán" và ghi nhật ký.
- **7.2 In hóa đơn**: đọc thông tin hóa đơn (D6) và chi tiết đơn (D5) để xuất hóa đơn bản in (kèm tên nhân viên lập).
- **7.3 Tra cứu hóa đơn**: đọc D6 theo khoảng thời gian, từ khóa, trả danh sách hóa đơn.

**Cân bằng với mức đỉnh**: "Thông tin lập, tra cứu hóa đơn" = mã đơn cần lập hóa đơn + mã hóa đơn cần in + khoảng thời gian, từ khóa; "Hóa đơn bán hàng" = hóa đơn bản in + danh sách hóa đơn; "Thông tin hóa đơn" (D6 → 7.0) gồm hóa đơn đã lập và thông tin hóa đơn.

### DFD dưới đỉnh tiến trình 8.0 – Thống kê, báo cáo

![DFD dưới đỉnh tiến trình 8.0 – Thống kê, báo cáo](so_do/png/11_dfd_8.png){#hinh-dfd-8}

- **8.1 Thống kê doanh thu**: đọc tổng tiền và ngày lập từ D6, nhóm theo ngày hoặc tháng (doanh thu tính trên hóa đơn); đọc D5 để đếm số đơn chờ duyệt, đã duyệt, đã hủy trong khoảng thời gian.
- **8.2 Thống kê sách bán chạy**: đọc danh sách hóa đơn đã lập trong khoảng thời gian từ D6, ghép với chi tiết đơn hàng (D5) và tên sách (D3), xếp hạng theo số lượng bán (bảo đảm đồng bộ số liệu với 8.1).
- **8.3 Thống kê sách sắp hết hàng**: đọc số lượng tồn (D3), liệt kê sách có tồn dưới ngưỡng (mặc định 5).

**Cân bằng với mức đỉnh**: "Tiêu chí thống kê" và "Báo cáo thống kê" được tách thành 3 cặp luồng tương ứng; "D6 → 8.0" gồm "Doanh thu" (8.1) và "Hóa đơn đã lập" (8.2); "Thông tin sách, tồn kho" gồm "Thông tin sách" (8.2) và "Số lượng tồn" (8.3); "Số liệu đơn hàng" gồm "Số đơn theo trạng thái" (8.1) và "Chi tiết đơn hàng" (8.2).

## Từ điển dữ liệu

### Luồng dữ liệu gộp

Để sơ đồ ngữ cảnh và DFD mức đỉnh dễ đọc, một số luồng được gộp. Bảng dưới liệt kê thành phần của từng luồng gộp, đây cũng là căn cứ kiểm tra cân bằng giữa các mức.

Bảng: Thành phần của các luồng dữ liệu gộp {#bang-luong-gop}
<!-- cot: 28,12,60 -->
| Luồng gộp | Tiến trình | Các luồng thành phần (mức dưới đỉnh) |
|---|---|---|
| Thông tin quản trị hệ thống | 1.0 | Điều kiện tra cứu tài khoản; Thông tin tài khoản mới; Thông tin tài khoản cần sửa; Vai trò mới; Mật khẩu mới; Tài khoản cần khóa, mở khóa; Điều kiện lọc nhật ký |
| Kết quả quản trị hệ thống | 1.0 | Danh sách tài khoản; Nhật ký, số liệu tổng quan |
| Thông tin tài khoản cá nhân | 2.0 | Thông tin đăng ký (KH); Thông tin đăng nhập; Thông tin hồ sơ, mật khẩu; Thông tin địa chỉ giao hàng (KH) |
| Kết quả xử lý tài khoản | 2.0 | Kết quả đăng ký (KH); Kết quả đăng nhập; Sổ địa chỉ (KH) |
| Thông tin sách, khuyến mãi | 3.0 | Thông tin sách mới; Thông tin sách cần sửa; Mã sách cần xóa; Thông tin mã khuyến mãi mới; Thông tin mã KM cần sửa; Mã khuyến mãi cần xóa |
| Tiêu chí tra cứu sách | 4.0 | Trang danh mục cần xem; Từ khóa tìm kiếm; Thể loại, khoảng giá, cách sắp xếp; Mã sách |
| Thông tin sách | 4.0 | Danh sách sách; Kết quả tìm kiếm; Danh sách sách đã lọc; Chi tiết sách, số lượng tồn |
| Thông tin đặt hàng | 5.0 | Sách chọn mua, số lượng; Địa chỉ chọn hoặc nhập mới; Mã khuyến mãi; Thông tin đơn đặt hàng; Mã đơn cần xem; Đơn hàng cần hủy |
| Thông tin đơn hàng | 5.0 | Giỏ hàng; Địa chỉ giao hàng; Kết quả kiểm tra mã; Đơn hàng đã đặt, thông tin chuyển khoản; Trạng thái đơn, hóa đơn bán hàng |
| Thông tin xử lý đơn hàng | 6.0 | Điều kiện lọc đơn hàng; Mã đơn đã nhận tiền; Mã đơn cần duyệt; Mã đơn cần hủy; Mã đơn đã hoàn tiền |
| Thông tin đơn hàng cần xử lý | 6.0 | Danh sách đơn hàng; Thông báo không đủ hàng |
| Thông tin lập, tra cứu hóa đơn | 7.0 | Mã đơn cần lập hóa đơn; Mã hóa đơn cần in; Khoảng thời gian, từ khóa |
| Hóa đơn bán hàng | 7.0 | Hóa đơn bán hàng (bản in); Danh sách hóa đơn |
| Tiêu chí thống kê | 8.0 | Khoảng thời gian, kiểu thống kê; Khoảng thời gian, số lượng; Ngưỡng tồn kho |
| Báo cáo thống kê | 8.0 | Báo cáo doanh thu; Danh sách sách bán chạy; Danh sách sách sắp hết |

### Thành phần dữ liệu của các kho

Bảng: Thành phần dữ liệu của các kho {#bang-thanh-phan-kho}
<!-- cot: 20,80 -->
| Kho | Thành phần dữ liệu |
|---|---|
| D1 Tài khoản | Mã tài khoản, tên đăng nhập, mật khẩu (băm), vai trò, trạng thái tài khoản, họ tên, số điện thoại, email, giới tính, ngày sinh, CCCD |
| D2 Sổ địa chỉ | Mã địa chỉ, mã tài khoản, tên người nhận, số điện thoại, số nhà – tên đường, phường/xã, tỉnh/thành, mặc định |
| D3 Sách | Mã sách, tên sách, thể loại, tác giả, nhà xuất bản, giá bìa, số lượng tồn, ảnh bìa |
| D4 Khuyến mãi | Mã khuyến mãi, phần trăm giảm, ngày hết hạn |
| D5 Đơn hàng | Mã đơn, mã tài khoản, mã khuyến mãi, phần trăm giảm, ngày đặt, trạng thái đơn, người nhận, số điện thoại người nhận, địa chỉ giao, ghi chú, phương thức thanh toán, trạng thái thanh toán; {mã sách, số lượng, đơn giá bán} lặp lại cho từng sách trong đơn |
| D6 Hóa đơn | Mã hóa đơn, mã đơn, mã nhân viên lập, tổng tiền, ngày lập |
| D7 Nhật ký hệ thống | Mã nhật ký, mã tài khoản, tên đăng nhập, hành động, đối tượng, mã đối tượng, nội dung, địa chỉ IP, thời gian |

## Phân tích xử lý vòng đời đơn hàng

Đơn hàng có hai thuộc tính trạng thái độc lập: **trạng thái đơn** (Chờ duyệt / Đã duyệt / Đã hủy) quyết định việc trừ – hoàn kho, và **trạng thái thanh toán** (Chưa thanh toán / Đã thanh toán / Chờ hoàn tiền / Đã hoàn tiền). Tách riêng hai trạng thái giúp trigger tồn kho chỉ phụ thuộc vào trạng thái đơn và bảo đảm cập nhật nguyên tử chống xung đột.

Bảng: Chuyển trạng thái đơn hàng hợp lệ {#bang-trang-thai-don}
<!-- cot: 18,26,56 -->
| Từ trạng thái | Sang trạng thái | Điều kiện và tác động |
|---|---|---|
| (mới) | Chờ duyệt | Khách đặt hàng; chỉ kiểm tra tồn kho, chưa trừ kho |
| Chờ duyệt | Đã duyệt | Nhân viên duyệt; mọi sách đủ tồn kho và (đơn COD hoặc đơn chuyển khoản đã nhận tiền); **trừ kho** |
| Chờ duyệt | Đã hủy | Nhân viên hủy, hoặc khách tự hủy khi chưa thanh toán; không đổi kho |
| Đã duyệt | Đã hủy | Nhân viên hủy khi đơn chưa có hóa đơn; **hoàn kho** |
| Đã duyệt | Chờ duyệt | Không cho phép |
| Đã hủy | Bất kỳ | Không cho phép |

Bảng: Chuyển trạng thái thanh toán {#bang-trang-thai-tt}
<!-- cot: 22,22,56 -->
| Từ | Sang | Điều kiện |
|---|---|---|
| Chưa thanh toán | Đã thanh toán | Đơn chuyển khoản: nhân viên xác nhận đã nhận tiền (trước khi duyệt) |
| Chưa thanh toán | Đã thanh toán | Đơn COD: nhân viên xác nhận đã giao hàng & thu đủ tiền khi lập hóa đơn |
| Đã thanh toán | Chờ hoàn tiền | Đơn chuyển khoản đã nhận tiền bị nhân viên hủy (cùng câu cập nhật trạng thái đơn) |
| Chờ hoàn tiền | Đã hoàn tiền | Nhân viên chuyển khoản hoàn lại tiền cho khách và bấm xác nhận hoàn tiền |

Công thức tính tiền thống nhất cho cả đơn hàng và hóa đơn:

- Tạm tính = Σ(số lượng × đơn giá bán) trên các dòng chi tiết đơn.
- Chiết khấu = Tạm tính × phần trăm giảm / 100 (bằng 0 nếu đơn không dùng mã; phần trăm giảm được chụp cứng vào đơn lúc đặt).
- Tổng tiền = Tạm tính − Chiết khấu, làm tròn đến đồng.

Ví dụ với đơn mẫu DH002: sách S002 (79.000 đ × 1) và S005 (189.000 đ × 1), mã KM10 giảm 10% (lưu sẵn 10% trên đơn): tạm tính 268.000 đ, chiết khấu 26.800 đ, tổng tiền 241.200 đ. Nếu sau này mã KM10 bị sửa thành 50%, đơn DH002 và hóa đơn HD002 vẫn giữ nguyên mức giảm 10% và tổng tiền 241.200 đ.
