# 02. Nghiệp vụ & luồng xử lý

> Các sơ đồ viết bằng Mermaid (xem được trên GitHub, hoặc VS Code với extension *Markdown Preview Mermaid Support*).
> Có thể dùng làm bản nháp để vẽ lại bằng draw.io / Visio cho báo cáo (mục I.1: sơ đồ chức năng, ngữ cảnh, DFD mức đỉnh, dưới đỉnh).

## 1. Tác nhân (Actor)

| Actor | Mô tả | Khu vực giao diện |
|---|---|---|
| **Khách vãng lai** | Chưa đăng nhập, chỉ xem / tìm sách | Shop `/` |
| **Người mua hàng** (CUSTOMER) | Có tài khoản: hồ sơ, sổ địa chỉ, đặt hàng (giao tận nơi, COD / chuyển khoản), theo dõi & tự hủy đơn | Shop `/`, `/account` |
| **Nhân viên bán hàng** (STAFF) | Quản lý sách, xác nhận tiền chuyển khoản, duyệt/hủy đơn, lập & in hóa đơn, xem báo cáo | `/staff/*` |
| **Admin** (ADMIN) | Quản lý tài khoản & phân quyền, xem nhật ký hệ thống, không bán hàng | `/admin/*` |

## 2. Sơ đồ phân rã chức năng (BFD)

```mermaid
flowchart TB
    ROOT["HỆ THỐNG QUẢN LÝ BÁN SÁCH<br/>Selling_Book_Management"]
    ROOT --> F1["1. Quản trị hệ thống<br/>(Admin)"]
    ROOT --> F8["8. Tài khoản cá nhân<br/>(Mọi người dùng)"]
    ROOT --> F2["2. Quản lý danh mục sách<br/>(Nhân viên)"]
    ROOT --> F3["3. Tra cứu sách<br/>(Người mua)"]
    ROOT --> F4["4. Đặt hàng<br/>(Người mua)"]
    ROOT --> F5["5. Xử lý đơn hàng<br/>(Nhân viên)"]
    ROOT --> F6["6. Hóa đơn<br/>(Nhân viên)"]
    ROOT --> F7["7. Thống kê – báo cáo<br/>(Nhân viên)"]

    F1 --> F11["1.1 Thêm tài khoản"]
    F1 --> F12["1.2 Sửa thông tin tài khoản"]
    F1 --> F13["1.3 Phân quyền (đổi vai trò)"]
    F1 --> F14["1.4 Đặt lại mật khẩu"]
    F1 --> F15["1.5 Khóa / mở khóa tài khoản"]
    F1 --> F16["1.6 Xem nhật ký hệ thống"]
    F1 --> F17["1.7 Tổng quan hệ thống"]

    F8 --> F81["8.1 Đăng nhập / đăng xuất / đăng ký"]
    F8 --> F82["8.2 Xem & sửa hồ sơ"]
    F8 --> F83["8.3 Đổi mật khẩu"]
    F8 --> F84["8.4 Sổ địa chỉ giao hàng"]

    F2 --> F21["2.1 Thêm sách (kèm ảnh bìa)"]
    F2 --> F22["2.2 Sửa sách"]
    F2 --> F23["2.3 Xóa sách"]
    F2 --> F24["2.4 Quản lý mã khuyến mãi"]

    F3 --> F31["3.1 Xem danh sách / chi tiết sách"]
    F3 --> F32["3.2 Tìm theo tên / mã"]
    F3 --> F33["3.3 Lọc theo thể loại, khoảng giá"]
    F3 --> F34["3.4 Sắp xếp theo giá / tên"]

    F4 --> F42["4.1 Quản lý giỏ hàng"]
    F4 --> F43["4.2 Áp mã khuyến mãi"]
    F4 --> F44["4.3 Chọn / nhập địa chỉ giao hàng"]
    F4 --> F45["4.4 Chọn phương thức thanh toán"]
    F4 --> F46["4.5 Xác nhận đặt hàng"]
    F4 --> F47["4.6 Theo dõi & tự hủy đơn"]

    F5 --> F51["5.1 Xem danh sách đơn theo trạng thái"]
    F5 --> F55["5.2 Xác nhận đã nhận tiền chuyển khoản"]
    F5 --> F52["5.3 Duyệt đơn (trừ kho)"]
    F5 --> F53["5.4 Hủy đơn (hoàn kho)"]

    F6 --> F61["6.1 Lập hóa đơn (COD / chuyển khoản)"]
    F6 --> F62["6.2 In hóa đơn"]
    F6 --> F63["6.3 Tra cứu hóa đơn theo thời gian"]

    F7 --> F71["7.1 Doanh thu theo ngày / tháng"]
    F7 --> F72["7.2 Top sách bán chạy"]
    F7 --> F73["7.3 Sách sắp hết hàng"]
```

## 3. Sơ đồ ngữ cảnh (Context Diagram – DFD mức 0)

```mermaid
flowchart LR
    KH["NGƯỜI MUA HÀNG"]
    NV["NHÂN VIÊN BÁN HÀNG"]
    AD["ADMIN"]
    SYS(("0<br/>HỆ THỐNG<br/>QUẢN LÝ<br/>BÁN SÁCH"))

    KH -- "Thông tin đăng ký / đăng nhập, hồ sơ<br/>Địa chỉ giao hàng<br/>Từ khóa, khoảng giá<br/>Đơn đặt hàng, mã KM, phương thức TT" --> SYS
    SYS -- "Danh sách / chi tiết sách<br/>Kết quả kiểm tra mã KM<br/>Thông tin chuyển khoản (QR)<br/>Trạng thái đơn & thanh toán" --> KH

    NV -- "Thông tin sách, mã KM<br/>Xác nhận đã nhận tiền<br/>Quyết định duyệt / hủy / hoàn tiền<br/>Khoảng thời gian tra cứu" --> SYS
    SYS -- "Danh sách đơn chờ duyệt<br/>Hóa đơn bán hàng<br/>Báo cáo doanh thu, sách bán chạy<br/>Thông báo 'Không đủ hàng'" --> NV

    AD -- "Thông tin tài khoản<br/>Vai trò phân quyền<br/>Điều kiện lọc nhật ký" --> SYS
    SYS -- "Danh sách tài khoản<br/>Nhật ký hệ thống<br/>Số liệu tổng quan" --> AD
```

## 4. DFD mức đỉnh (mức 1)

Kho dữ liệu: **D1** NGUOI_DUNG · **D2** SACH · **D3** KHUYEN_MAI · **D4** DON_HANG + CHI_TIET_DON_HANG · **D5** HOA_DON · **D6** DIA_CHI · **D7** NHAT_KY_HE_THONG

```mermaid
flowchart LR
    KH["NGƯỜI MUA"]
    NV["NHÂN VIÊN"]
    AD["ADMIN"]

    P1(("1.0<br/>Quản trị<br/>hệ thống"))
    P8(("8.0<br/>Tài khoản<br/>cá nhân"))
    P2(("2.0<br/>Quản lý<br/>danh mục sách"))
    P3(("3.0<br/>Tra cứu<br/>sách"))
    P4(("4.0<br/>Đặt<br/>hàng"))
    P5(("5.0<br/>Xử lý<br/>đơn hàng"))
    P6(("6.0<br/>Lập & tra cứu<br/>hóa đơn"))
    P7(("7.0<br/>Thống kê<br/>báo cáo"))

    D1[("D1 NGUOI_DUNG")]
    D2[("D2 SACH")]
    D3[("D3 KHUYEN_MAI")]
    D4[("D4 DON_HANG / CTDH")]
    D5[("D5 HOA_DON")]
    D6[("D6 DIA_CHI")]
    D7[("D7 NHAT_KY")]

    AD -- "TT tài khoản, vai trò, bộ lọc nhật ký" --> P1
    P1 -- "DS tài khoản, nhật ký, tổng quan" --> AD
    P1 <--> D1
    D7 --> P1

    KH -- "Đăng nhập, hồ sơ, địa chỉ" --> P8
    NV -- "Đăng nhập, hồ sơ" --> P8
    P8 <--> D1
    P8 <--> D6

    NV -- "TT sách, mã KM" --> P2
    P2 --> D2
    P2 --> D3

    KH -- "Từ khóa, khoảng giá" --> P3
    D2 --> P3
    P3 -- "DS sách" --> KH

    KH -- "Giỏ hàng, mã KM, địa chỉ, PT thanh toán" --> P4
    D2 -- "Giá bìa, tồn" --> P4
    D3 -- "% giảm, hạn" --> P4
    D6 -- "Địa chỉ đã lưu" --> P4
    P4 -- "Đơn 'Chờ duyệt' + địa chỉ giao" --> D4
    P4 -- "Mã đơn, QR chuyển khoản" --> KH

    NV -- "Xác nhận tiền, duyệt / hủy" --> P5
    D4 <--> P5
    P5 <-- "Trừ / hoàn tồn kho" --> D2
    P5 -- "Trạng thái đơn & thanh toán" --> KH

    NV -- "Mã đơn lập hóa đơn, khoảng TG" --> P6
    D4 <--> P6
    D3 --> P6
    P6 --> D5
    P6 -- "Hóa đơn" --> NV

    D5 --> P7
    D4 --> P7
    D2 --> P7
    P7 -- "Báo cáo" --> NV

    P1 -. "ghi nhật ký" .-> D7
    P8 -. "ghi nhật ký" .-> D7
    P2 -. "ghi nhật ký" .-> D7
    P4 -. "ghi nhật ký" .-> D7
    P5 -. "ghi nhật ký" .-> D7
    P6 -. "ghi nhật ký" .-> D7
```

## 5. DFD dưới đỉnh (mức 2)

### 5.1 Tiến trình 4.0 – Đặt hàng
```mermaid
flowchart LR
    KH["NGƯỜI MUA"]
    P41(("4.1<br/>Chọn sách<br/>vào giỏ"))
    P42(("4.2<br/>Kiểm tra<br/>mã KM"))
    P43(("4.3<br/>Kiểm tra<br/>giỏ hàng"))
    P45(("4.4<br/>Xác định<br/>địa chỉ giao"))
    P44(("4.5<br/>Tạo<br/>đơn hàng"))
    D2[("D2 SACH")]
    D3[("D3 KHUYEN_MAI")]
    D4[("D4 DON_HANG / CTDH")]
    D6[("D6 DIA_CHI")]
    D7[("D7 NHAT_KY")]

    KH -- "Mã sách, số lượng" --> P41
    D2 -- "Giá bìa, tồn" --> P41
    KH -- "Mã KM" --> P42
    D3 -- "% giảm, ngày hết hạn" --> P42
    P42 -- "Hợp lệ / Không hợp lệ" --> KH
    P41 -- "Giỏ hàng" --> P43
    D2 -- "Tồn hiện tại" --> P43
    KH -- "Chọn MaDC hoặc nhập địa chỉ mới" --> P45
    D6 -- "Địa chỉ đã lưu" --> P45
    P45 -- "Lưu địa chỉ mới (nếu chọn)" --> D6
    P43 -- "Giỏ hợp lệ" --> P44
    P42 -- "MaKM hợp lệ" --> P44
    P45 -- "Người nhận, SĐT, địa chỉ" --> P44
    KH -- "PT thanh toán, ghi chú" --> P44
    P44 -- "DON_HANG (Chờ duyệt, Chưa thanh toán)<br/>CTDH (DonGiaBan = GiaBia)" --> D4
    P44 -- "ORDER_CREATE" --> D7
    P44 -- "Mã đơn, tổng tiền, QR (nếu chuyển khoản)" --> KH
```

### 5.2 Tiến trình 5.0 – Xử lý đơn hàng
```mermaid
flowchart LR
    NV["NHÂN VIÊN"]
    KH["NGƯỜI MUA"]
    P51(("5.1<br/>Lấy DS đơn<br/>theo trạng thái"))
    P55(("5.2<br/>Xác nhận<br/>nhận tiền CK"))
    P52(("5.3<br/>Kiểm tra<br/>điều kiện duyệt"))
    P53(("5.4<br/>Duyệt đơn<br/>& trừ kho"))
    P54(("5.5<br/>Hủy đơn<br/>& hoàn kho"))
    P56(("5.6<br/>Giao hàng"))
    D2[("D2 SACH")]
    D4[("D4 DON_HANG / CTDH")]
    D7[("D7 NHAT_KY")]

    NV -- "Bộ lọc trạng thái / thanh toán" --> P51
    D4 --> P51
    P51 -- "DS đơn" --> NV
    NV -- "Đối chiếu sao kê, xác nhận" --> P55
    P55 -- "TrangThaiTT = Đã thanh toán<br/>(đơn đã hủy: Chờ hoàn tiền)" --> D4
    NV -- "Yêu cầu duyệt" --> P52
    D4 -- "CTDH, PT & trạng thái TT" --> P52
    D2 -- "SoLuongTon" --> P52
    P52 -- "Đủ hàng & (COD hoặc đã nhận tiền)" --> P53
    P52 -- "'Không đủ hàng' / 'Cần xác nhận tiền'" --> NV
    P53 -- "TrangThai = Đã duyệt" --> D4
    P53 -- "SoLuongTon -= SL (trigger)" --> D2
    NV -- "Yêu cầu hủy (Chờ duyệt / Đã duyệt)" --> P54
    P54 -- "TrangThai = Đã hủy" --> D4
    P54 -- "SoLuongTon += SL (nếu đã duyệt)" --> D2
    P55 -- "PAYMENT_CONFIRM" --> D7
    P53 -- "ORDER_APPROVE" --> D7
    P54 -- "ORDER_CANCEL (+ cần hoàn tiền)" --> D7
    P53 -- "Thông báo đã duyệt" --> KH
    P54 -- "Thông báo đã hủy" --> KH
    NV -- "Bàn giao vận chuyển /<br/>giao thất bại + lý do" --> P56
    P56 -- "TrangThai = Đang giao / Đã hủy<br/>(+ Chờ hoàn tiền nếu đã trả)" --> D4
    P56 -- "SoLuongTon += SL (giao thất bại, trigger)" --> D2
    P56 -- "ORDER_SHIP / ORDER_DELIVERY_FAILED" --> D7
    P56 -- "Thông báo đang giao / giao thất bại" --> KH
```

### 5.3 Tiến trình 6.0 – Hóa đơn
```mermaid
flowchart LR
    NV["NHÂN VIÊN"]
    P61(("6.1<br/>Tính<br/>tổng tiền"))
    P62(("6.2<br/>Kiểm tra<br/>thanh toán"))
    P63(("6.3<br/>Lưu &<br/>in hóa đơn"))
    P64(("6.4<br/>Tra cứu<br/>hóa đơn"))
    D3[("D3 KHUYEN_MAI")]
    D4[("D4 DON_HANG / CTDH")]
    D5[("D5 HOA_DON")]
    D7[("D7 NHAT_KY")]

    NV -- "Mã đơn (Đang giao, đã giao thành công)" --> P61
    D4 -- "SL, DonGiaBan, PhanTramGiam, PT TT" --> P61
    P61 -- "TongTien" --> P62
    P62 -- "TongTien, MaNV" --> P63
    P63 --> D5
    P63 -- "TrangThai = Hoàn thành,<br/>TrangThaiTT = Đã thanh toán" --> D4
    P63 -- "INVOICE_CREATE" --> D7
    P63 -- "Hóa đơn in" --> NV
    NV -- "Từ ngày – đến ngày" --> P64
    D5 --> P64
    P64 -- "DS hóa đơn" --> NV
```

### 5.4 Tiến trình 1.0 – Quản trị hệ thống & 8.0 – Tài khoản cá nhân
```mermaid
flowchart LR
    AD["ADMIN"]
    U["NGƯỜI DÙNG<br/>(mọi vai trò)"]
    P11(("1.1–1.5<br/>Quản lý<br/>tài khoản"))
    P16(("1.6<br/>Xem<br/>nhật ký"))
    P17(("1.7<br/>Tổng quan"))
    P81(("8.1<br/>Đăng nhập"))
    P82(("8.2–8.3<br/>Hồ sơ &<br/>mật khẩu"))
    P84(("8.4<br/>Sổ<br/>địa chỉ"))
    D1[("D1 NGUOI_DUNG")]
    D6[("D6 DIA_CHI")]
    D7[("D7 NHAT_KY")]

    AD -- "Thêm / sửa / phân quyền / khóa" --> P11
    P11 <--> D1
    P11 -- "USER_*" --> D7
    AD -- "Bộ lọc: người, hành động, thời gian" --> P16
    D7 --> P16
    P16 -- "DS nhật ký" --> AD
    D1 --> P17
    D7 --> P17
    P17 -- "Số tài khoản, hoạt động hôm nay,<br/>đăng nhập thất bại" --> AD

    U -- "Tên đăng nhập, mật khẩu" --> P81
    D1 -- "Mật khẩu băm, trạng thái TK" --> P81
    P81 -- "LOGIN_SUCCESS / LOGIN_FAILED" --> D7
    P81 -- "JWT / thông báo lỗi" --> U
    U -- "Họ tên, SĐT, email, mật khẩu mới" --> P82
    P82 <--> D1
    P82 -- "PROFILE_UPDATE / PASSWORD_CHANGE" --> D7
    U -- "Địa chỉ (chỉ người mua)" --> P84
    P84 <--> D6
```

## 6. Vòng đời đơn hàng (State diagram)

### 6.1 Trạng thái đơn hàng (`TrangThai`)
```mermaid
stateDiagram-v2
    [*] --> ChoDuyet: Người mua xác nhận đặt hàng
    ChoDuyet: Chờ duyệt
    DaDuyet: Đã duyệt
    DangGiao: Đang giao
    HoanThanh: Hoàn thành
    DaHuy: Đã hủy
    ChoDuyet --> DaDuyet: NV duyệt [tồn ≥ SL đặt và (COD hoặc đã nhận tiền CK)]\n/ trigger trừ kho
    ChoDuyet --> ChoDuyet: NV duyệt [thiếu hàng hoặc CK chưa nhận tiền]\n/ báo lỗi
    ChoDuyet --> DaHuy: NV hủy, hoặc Người mua tự hủy\n/ không đổi kho
    DaDuyet --> DangGiao: NV bàn giao vận chuyển
    DaDuyet --> DaHuy: NV hủy\n/ trigger hoàn kho
    DangGiao --> HoanThanh: NV xác nhận giao thành công\n/ tạo HOA_DON
    DangGiao --> DaHuy: NV ghi nhận giao thất bại [hàng đã về kho]\n/ trigger hoàn kho
    HoanThanh --> [*]
    DaHuy --> [*]
```

### 6.2 Trạng thái thanh toán (`TrangThaiTT`)
```mermaid
stateDiagram-v2
    [*] --> ChuaTT: Đặt hàng
    ChuaTT: Chưa thanh toán
    DaTT: Đã thanh toán
    ChoHoan: Chờ hoàn tiền
    DaHoan: Đã hoàn tiền
    ChuaTT --> DaTT: [Chuyển khoản] NV xác nhận đã nhận tiền (trước khi duyệt)
    ChuaTT --> DaTT: [COD] NV xác nhận giao thành công (người giao đã thu tiền)
    ChuaTT --> ChoHoan: [Chuyển khoản, đơn đã hủy] NV xác nhận đã nhận tiền
    DaTT --> ChoHoan: Đơn bị hủy / giao thất bại
    ChoHoan --> DaHoan: NV chuyển trả và xác nhận hoàn tiền
```

Bảng chuyển trạng thái đơn hợp lệ:

| Từ \ Sang | Chờ duyệt | Đã duyệt | Đang giao | Hoàn thành | Đã hủy |
|---|---|---|---|---|---|
| Chờ duyệt | – | ✔ đủ hàng **và** (COD hoặc CK đã nhận tiền) – trừ kho | ✘ | ✘ | ✔ nhân viên hoặc người mua tự hủy – không đổi kho |
| Đã duyệt | ✘ | – | ✔ nhân viên bàn giao vận chuyển | ✘ | ✔ nhân viên – hoàn kho |
| Đang giao | ✘ | ✘ | – | ✔ nhân viên xác nhận giao thành công – lập hóa đơn | ✔ nhân viên ghi nhận giao thất bại – hoàn kho |
| Hoàn thành | ✘ | ✘ | ✘ | – | ✘ (đổi trả ngoài phạm vi) |
| Đã hủy | ✘ | ✘ | ✘ | ✘ | – |

Nhà sách **tự giao hàng** bằng nhân viên giao hàng của mình (vận chuyển bên thứ ba ngoài phạm vi), nên đơn COD thu tiền mặt ngay khi giao. Đơn đã thanh toán mà bị hủy (ở bất kỳ bước nào) đều chuyển sang **Chờ hoàn tiền**.

| Bước | COD | Chuyển khoản trước |
|---|---|---|
| Đặt hàng | Chờ duyệt, Chưa thanh toán | Như COD, hiện mã QR |
| Trả tiền | Chưa trả | Khách chuyển → NV đối chiếu sao kê → Đã thanh toán |
| Duyệt | Duyệt ngay | Phải Đã thanh toán |
| Giao thành công | Thu tiền mặt, lập hóa đơn → Hoàn thành, Đã thanh toán | Lập hóa đơn → Hoàn thành |
| Giao thất bại | Đã hủy, hoàn kho, không phải hoàn tiền | Đã hủy, hoàn kho → Chờ hoàn tiền |

## 7. Quy tắc nghiệp vụ (Business rules)

| Mã | Quy tắc | Nơi thực thi |
|---|---|---|
| BR-01 | Tên đăng nhập không trùng | UNIQUE + `UserService` |
| BR-02 | Vai trò ∈ {Admin, Nhân viên bán hàng, Người mua hàng} | CHECK + enum |
| BR-03 | Mật khẩu lưu dạng băm BCrypt, tối thiểu 6 ký tự | `AuthService` / DTO |
| BR-04 | Người tự đăng ký luôn là "Người mua hàng" | `AuthService.register` |
| BR-05 | Tài khoản không bị xóa, chỉ khóa / mở khóa; Admin không tự khóa / tự đổi vai trò của mình; hệ thống luôn còn ≥ 1 Admin đang hoạt động | `UserService` |
| BR-06 | Giá bìa ≥ 0, tồn ≥ 0 | CHECK + DTO |
| BR-07 | Không xóa sách đã có trong đơn hàng | FK + `BookService` |
| BR-08 | Một đơn có nhiều sách, mỗi sách xuất hiện 1 lần, SL > 0 | PK kép CTDH + gộp dòng trùng trong `OrderService` |
| BR-09 | Khi đặt: SL đặt ≤ tồn hiện tại (chỉ kiểm tra, **chưa trừ**) | `OrderService.create` |
| BR-10 | Đơn giá bán = giá bìa tại thời điểm đặt | `OrderService.create` |
| BR-11 | Mã KM hợp lệ khi tồn tại và `NgayHetHan ≥ hôm nay`; mỗi đơn tối đa 1 mã | `PromotionService.validate` |
| BR-12 | Duyệt đơn: chỉ từ "Chờ duyệt"; mọi sách đều tồn ≥ SL; trừ kho | `OrderService.approve` + trigger |
| BR-13 | Nhân viên hủy đơn: từ "Chờ duyệt" (không đổi kho) hoặc "Đã duyệt" (hoàn kho). Đơn "Đang giao" không hủy trực tiếp mà ghi nhận giao thất bại (BR-28); đơn "Hoàn thành" không hủy được | `OrderService.cancel` + trigger |
| BR-14 | Lập hóa đơn = xác nhận giao thành công: chỉ cho đơn "Đang giao", mỗi đơn 1 hóa đơn; lập xong đơn chuyển "Hoàn thành" | UNIQUE(MaDon) + `InvoiceService` |
| BR-15 | `TongTien = Σ(SL × DonGiaBan) × (1 − PhanTramGiam/100)`, làm tròn đến đồng; `PhanTramGiam` chụp cứng vào đơn lúc đặt | `OrderService.create` + `OrderPricingService` |
| BR-16 | Lập hóa đơn lưu `MaNV` (nhân viên lập); với COD xác nhận đã giao & thu đủ tiền, với chuyển khoản phải `Đã thanh toán`. Thời điểm lập là lúc giao hàng cho người mua (chuyển giao quyền sở hữu) | `InvoiceService.create` |
| BR-17 | Doanh thu và sách bán chạy đều tính trên các đơn đã lập `HOA_DON` (theo `NgayLap`) | `ReportRepository` |
| BR-18 | Mỗi đơn bắt buộc có địa chỉ giao (chọn từ sổ địa chỉ hoặc nhập mới); địa chỉ được **chép** vào đơn | `OrderService.applyDelivery` |
| BR-19 | Chỉ đơn **chuyển khoản**, chưa thanh toán mới được "xác nhận đã nhận tiền". Đơn đã hủy mà khách đã chuyển tiền: xác nhận xong chuyển thẳng sang `Chờ hoàn tiền` | `OrderService.confirmPayment` + UPDATE có điều kiện |
| BR-20 | Đơn chuyển khoản phải "Đã thanh toán" thì mới được duyệt | `OrderService.approve` |
| BR-21 | Hủy đơn (hoặc giao thất bại) khi đã nhận tiền → chuyển nguyên tử sang `Đã hủy + Chờ hoàn tiền`; nhân viên hoàn tiền xong bấm xác nhận → `Đã hoàn tiền` (ghi nhật ký `PAYMENT_REFUND`). Khách hàng được xem/in hóa đơn của đơn mình | `OrderService.cancel/confirmRefund`, `InvoiceService.getMine` |
| BR-22 | Người mua tự hủy được mọi đơn "Chờ duyệt" (nhà sách chưa xử lý); đơn đã thanh toán chuyển sang `Chờ hoàn tiền`. Từ "Đã duyệt" trở đi phải liên hệ nhà sách hoặc từ chối nhận hàng | `OrderService.cancelMine` |
| BR-23 | Sổ địa chỉ tối đa 10 địa chỉ; luôn có đúng 1 địa chỉ mặc định (địa chỉ đầu tiên tự là mặc định, xóa mặc định thì địa chỉ khác thay thế) | `ProfileService` |
| BR-26 | Không lưu 2 địa chỉ trùng nhau (cùng người nhận, SĐT, số nhà, phường/xã, tỉnh/thành; không phân biệt hoa/thường, khoảng trắng). Thêm/sửa trùng → báo lỗi; tick "Lưu địa chỉ" lúc đặt hàng mà trùng hoặc sổ đã đầy → bỏ qua, vẫn đặt hàng bình thường | `ProfileService` |
| BR-27 | Hồ sơ: giới tính Nam/Nữ/Khác, ngày sinh trước hôm nay (từ 1900), CCCD đúng 12 chữ số và không trùng tài khoản khác. Tên đăng nhập không đổi được | DTO + Zod, `ProfileService.updateProfile` |
| BR-24 | Số điện thoại dạng `0xxxxxxxxx` hoặc `+84xxxxxxxxx` | DTO + Zod |
| BR-25 | Nhật ký chỉ thêm mới, không sửa / xóa; chỉ Admin được xem | `AuditLogService`, `/api/admin/logs` |
| BR-28 | Bàn giao vận chuyển chỉ từ "Đã duyệt". Giao thất bại (khách từ chối nhận, không liên lạc được...) chỉ từ "Đang giao", ghi khi hàng đã về kho, bắt buộc có lý do (ghi nhật ký); trigger hoàn kho | `OrderService.ship/deliveryFailed` + trigger |
| BR-29 | Mọi lần hủy đơn (nhân viên hủy, người mua tự hủy, giao thất bại) **bắt buộc có lý do** (tối đa 200 ký tự); lý do lưu vào `DON_HANG.LyDoHuy`, ghi vào nhật ký, hiện cho người mua và nhân viên | `OrderService.cancel/cancelMine/deliveryFailed` + DTO `CancelReasonRequest` |

## 8. Đặc tả use case & luồng xử lý chi tiết

### UC-01 Đăng nhập
Xem sơ đồ tuần tự ở [01_kien_truc_he_thong.md §5](01_kien_truc_he_thong.md). Ngoại lệ: sai thông tin → 401; tài khoản bị khóa → 403 `ACCOUNT_LOCKED`; vào khu vực `/admin` bằng tài khoản không phải Admin → 403, hiển thị trang "Không có quyền". **Mọi lần đăng nhập thành công / thất bại đều ghi nhật ký** (kèm lý do: sai mật khẩu, tên không tồn tại, tài khoản bị khóa).

### UC-02 Admin quản lý tài khoản
- **Tiền điều kiện:** đăng nhập vai trò Admin.
- **Luồng chính:** Xem danh sách (tìm theo mã / tên đăng nhập, lọc vai trò, lọc trạng thái; hiển thị họ tên, SĐT, email) → Thêm (tên đăng nhập, mật khẩu, vai trò) / Sửa (tên đăng nhập, vai trò = phân quyền) / Đặt lại mật khẩu / Khóa – Mở khóa (có hộp thoại xác nhận).
- **Ngoại lệ:** trùng tên đăng nhập → 409 `USERNAME_EXISTS`; vi phạm BR-05 → 400 `SELF_ACTION_FORBIDDEN` / `LAST_ADMIN`.
- **Hậu điều kiện:** mỗi thao tác ghi 1 dòng nhật ký (`USER_CREATE`, `USER_ROLE_CHANGE`, `USER_LOCK`…), nội dung ghi rõ giá trị cũ → mới.

### UC-03 Nhân viên quản lý sách
- Thêm / sửa: Mã sách, Tên, Thể loại, Tác giả, NXB, Giá bìa, Số lượng tồn (nhập hàng bằng cách sửa số tồn), Ảnh bìa (link).
- Xóa: vi phạm BR-07 → 409 `BOOK_IN_USE`.
- Sửa giá **không** ảnh hưởng đơn cũ (BR-10). Nhật ký ghi lại thay đổi tồn kho / giá.

### UC-04 Tra cứu sách
`GET /api/books?keyword=&theLoai=&minPrice=&maxPrice=&sort=giaBia,asc&page=0&size=12`
- `keyword` so khớp `MaSach`, `TenSach` hoặc `TacGia` (LIKE).
- Validate `minPrice ≤ maxPrice` ở client và server.
- Hiển thị "Còn n" / "Hết hàng" theo `SoLuongTon`.

### UC-05 Đặt hàng (giao hàng + thanh toán)
- **Tiền điều kiện:** đăng nhập vai trò Người mua, giỏ hàng có sách.
- **Luồng chính:**
  1. Chọn địa chỉ trong sổ địa chỉ (mặc định được chọn sẵn) **hoặc** nhập địa chỉ mới (có thể tick "Lưu vào sổ địa chỉ").
  2. Chọn phương thức: **Thanh toán khi nhận hàng (COD)** hoặc **Chuyển khoản**.
  3. Nhập mã khuyến mãi (tùy chọn), ghi chú (tùy chọn).
  4. Bấm "Đặt hàng" → hệ thống kiểm tra tồn kho, mã KM, địa chỉ → tạo đơn "Chờ duyệt / Chưa thanh toán".
  5. Đơn chuyển khoản: trang chi tiết đơn hiện **mã QR + số tài khoản + nội dung = mã đơn**.
- **Ngoại lệ:** thiếu địa chỉ → 400 `ADDRESS_REQUIRED`; thiếu hàng → 409 `OUT_OF_STOCK`; mã KM sai → 400 `PROMOTION_INVALID`.

```mermaid
sequenceDiagram
    actor KH as Người mua
    participant FE as React (CheckoutPage)
    participant OS as OrderService
    participant PR as ProfileService
    participant AL as AuditLogService
    participant DB as SQL Server

    FE->>PR: GET /api/profile/addresses
    PR-->>FE: Sổ địa chỉ (mặc định đứng đầu)
    KH->>FE: Chọn địa chỉ / nhập mới, chọn COD hoặc Chuyển khoản
    FE->>OS: POST /api/orders {items, maKM, maDC | giaoHang, luuDiaChi, ghiChu, phuongThucTT}
    activate OS
    OS->>DB: SELECT SACH WHERE MaSach IN (...)
    OS->>OS: Kiểm tra tồn kho (BR-09), mã KM (BR-11)
    alt Chọn địa chỉ có sẵn
        OS->>PR: findOwnedAddress(maTK, maDC)
    else Nhập địa chỉ mới
        OS->>PR: createAddress(...) nếu luuDiaChi = true
    end
    OS->>DB: INSERT DON_HANG (Chờ duyệt, Chưa thanh toán,<br/>TenNguoiNhan, SdtNguoiNhan, DiaChiGiao, PhuongThucTT)
    OS->>DB: INSERT CHI_TIET_DON_HANG (DonGiaBan = GiaBia)
    deactivate OS
    OS-->>FE: 201 OrderDetail
    Note over OS,AL: Sau khi commit
    OS->>AL: ORDER_CREATE
    FE->>FE: Xóa giỏ → trang chi tiết đơn<br/>(hiện QR nếu Chuyển khoản)
```

### UC-06 Xác nhận đã nhận tiền chuyển khoản
- **Tác nhân:** Nhân viên. **Tiền điều kiện:** đơn chuyển khoản, chưa hủy, "Chưa thanh toán".
- **Luồng:** Nhân viên đối chiếu sao kê ngân hàng (nội dung = mã đơn, số tiền = tổng thanh toán) → bấm **"Xác nhận đã nhận tiền"** → `TrangThaiTT = Đã thanh toán` (UPDATE có điều kiện, không đụng trigger kho) → ghi nhật ký `PAYMENT_CONFIRM`.
- **Ngoại lệ:** đơn COD / đã hủy / đã xác nhận → 409 `PAYMENT_CONFLICT`.

### UC-07 Duyệt đơn
```mermaid
sequenceDiagram
    actor NV as Nhân viên
    participant FE as React (OrderManagePage)
    participant OS as OrderService (@Transactional)
    participant DB as SQL Server (+trigger)

    NV->>FE: Bấm "Duyệt" đơn
    FE->>OS: PATCH /api/staff/orders/{maDon}/approve
    OS->>DB: SELECT đơn + CTDH + SACH
    alt Đơn không ở "Chờ duyệt"
        OS-->>FE: 409 ORDER_STATUS_CONFLICT
    else Chuyển khoản chưa nhận tiền
        OS-->>FE: 409 PAYMENT_REQUIRED
    else Có sách tồn < SL đặt
        OS-->>FE: 409 OUT_OF_STOCK [{S006, ton 5, dat 10}]
    else Hợp lệ
        OS->>DB: UPDATE DON_HANG SET TrangThai='Đã duyệt'<br/>WHERE MaDon=? AND TrangThai='Chờ duyệt'
        DB->>DB: trg_DonHang_CapNhatKho: SoLuongTon -= SL
        alt Trigger RAISERROR (bị tranh chấp đồng thời)
            DB-->>OS: SQLException "Không đủ hàng"
            OS-->>FE: 409 OUT_OF_STOCK
        else Thành công
            OS-->>FE: 200 {maDon, trangThai: "APPROVED"}
            Note over OS: Ghi nhật ký ORDER_APPROVE (biết nhân viên nào duyệt)
        end
    end
```

### UC-08 Hủy đơn
- **Nhân viên:** kiểm tra trạng thái theo bảng §6; đơn "Đang giao" / "Hoàn thành" → 409 `ORDER_STATUS_CONFLICT`. Đơn đã nhận tiền vẫn hủy được, giao diện nhắc **hoàn tiền cho khách**, nhật ký ghi "chờ hoàn tiền".
- **Giao thất bại:** đơn "Đang giao", khi hàng đã về kho, nhân viên chọn lý do → `PATCH /api/staff/orders/{maDon}/delivery-failed` (BR-28).
- **Người mua tự hủy:** mọi đơn "Chờ duyệt" (BR-22).
- Mọi trường hợp hủy đều phải chọn / nhập **lý do** (BR-29): body `{ "lyDo": "..." }`, thiếu lý do → 400.
- `UPDATE ... SET TrangThai='Đã hủy' WHERE MaDon=? AND TrangThai=<trạng thái hiện tại>` → trigger tự hoàn kho nếu trước đó "Đã duyệt" hoặc "Đang giao".

### UC-09 Bàn giao vận chuyển, xác nhận giao thành công & in hóa đơn
- Đơn "Đã duyệt" → nhân viên bấm **Bàn giao vận chuyển** (`PATCH .../ship`) → "Đang giao".
- Nhân viên giao hàng báo giao được → nhân viên bấm **Giao thành công** → trang lập hóa đơn:
```mermaid
sequenceDiagram
    actor NV as Nhân viên
    participant FE as React (CreateInvoicePage)
    participant IS as InvoiceService
    participant DB as SQL Server

    NV->>FE: Chọn đơn "Đang giao" đã giao thành công
    FE->>IS: GET /api/staff/invoices/preview?maDon=DH002
    IS-->>FE: {tamTinh, chietKhau, tongTien, phuongThucTT, trangThaiTT}
    alt COD (đã giao & thu đủ tiền)
        FE->>IS: POST /api/staff/invoices {maDon}
    else Chuyển khoản (đã nhận tiền)
        FE->>IS: POST /api/staff/invoices {maDon}
    end
    IS->>DB: INSERT HOA_DON (kèm MaNV), DON_HANG.TrangThai = 'Hoàn thành', TrangThaiTT = 'Đã thanh toán'
    IS-->>FE: 201 InvoiceDetail
    FE->>FE: Mở InvoicePrintView → window.print()
```
Nội dung hóa đơn in: tên nhà sách, mã hóa đơn, mã đơn, ngày lập, tài khoản đặt, nhân viên lập, người nhận + SĐT + địa chỉ giao, phương thức thanh toán, bảng chi tiết (tên sách, SL, đơn giá, thành tiền), tạm tính, chiết khấu (mã KM, %), tổng tiền.

### UC-10 Tra cứu hóa đơn
`GET /api/staff/invoices?from=2026-10-01&to=2026-10-31&keyword=DH001&page=0` – lọc theo `NgayLap` (bao gồm cả ngày `to`), tìm theo mã hóa đơn / mã đơn / khách. Xem chi tiết → có nút "In lại".

### UC-11 Thống kê – báo cáo (hiển thị ở trang Tổng quan của nhân viên)
| Báo cáo | Tham số | Nguồn | Hiển thị |
|---|---|---|---|
| Tổng quan | from, to | HOA_DON, DON_HANG | Thẻ KPI: doanh thu, tổng số đơn (mọi trạng thái), số đơn hoàn thành, số đơn đã hủy |
| Doanh thu | from, to, groupBy = DAY \| MONTH | HOA_DON | Biểu đồ cột |
| Top bán chạy | from, to, limit = 5 | CTDH ⨝ HOA_DON (theo NgayLap) ⨝ SACH | Bảng có thanh tỉ lệ |
| Sắp hết hàng | threshold = 5 | SACH | Bảng cảnh báo |

### UC-12 Hồ sơ cá nhân & đổi mật khẩu (mọi vai trò)
- Người mua: `/account` (tab Thông tin / Sổ địa chỉ / Đổi mật khẩu). Nhân viên: `/staff/profile`. Admin: `/admin/profile`.
- Sửa họ tên, giới tính, ngày sinh, CCCD (BR-27), SĐT (BR-24), email → `PUT /api/profile` → ghi `PROFILE_UPDATE`. Tên trên header cập nhật ngay.
- Đổi mật khẩu: nhập mật khẩu hiện tại + mới + xác nhận; sai mật khẩu hiện tại → 400 `WRONG_PASSWORD`; thành công ghi `PASSWORD_CHANGE`.

### UC-13 Sổ địa chỉ (người mua)
- Thêm / sửa / xóa / đặt mặc định; tối đa 10 địa chỉ (BR-23), không trùng (BR-26); danh sách dài thì cuộn trong khung. Địa chỉ gồm: người nhận, SĐT, Tỉnh/Thành (chọn trong 34 đơn vị), Phường/Xã, số nhà – tên đường.
- Xóa địa chỉ không ảnh hưởng đơn cũ vì đơn đã chép địa chỉ (QĐ-8).

### UC-14 Nhật ký hệ thống & Tổng quan (Admin)
- `/admin/dashboard`: 4 thẻ số tài khoản (tổng, Admin, Nhân viên bán hàng, Người mua hàng); cảnh báo khi hôm nay có ≥ 5 lần **đăng nhập thất bại**; 10 hoạt động gần nhất (tự làm mới 30 giây).
- `/admin/logs`: lọc theo từ khóa (tên đăng nhập, mã đơn, mã sách, nội dung), loại hành động (nhóm: đăng nhập, quản trị tài khoản, đơn hàng & thanh toán, danh mục), khoảng thời gian; phân trang 20 dòng.
- Chỉ xem, không có nút sửa / xóa (BR-25).

## 9. Kịch bản demo (khớp dữ liệu mẫu trong `bookstore_db.sql`)
1. `khach01` đăng nhập → vào **Tài khoản** sửa SĐT, xem **Sổ địa chỉ** (2 địa chỉ, 1 mặc định).
2. Tìm "Nhà" → lọc giá 50.000–200.000 → thêm S002, S005 vào giỏ → **Thanh toán**: giữ địa chỉ mặc định, chọn **COD**, áp `KM10` (thử `KM20` – báo hết hạn) → đặt hàng.
3. Đặt thêm 1 đơn chọn **"Giao đến địa chỉ khác"** (tick lưu vào sổ địa chỉ) + **Chuyển khoản** → trang chi tiết đơn hiện mã QR.
4. `nv01` đăng nhập → **Đơn hàng** → thử duyệt đơn chuyển khoản → báo "cần xác nhận tiền" → bấm **Xác nhận đã nhận tiền** → **Duyệt** → **Bàn giao vận chuyển** → **Giao thành công** → in (hóa đơn có địa chỉ giao và nhân viên lập).
5. Duyệt đơn COD → **Bàn giao vận chuyển** → **Giao thành công** (**Xác nhận đã giao, thu COD & lập hóa đơn**) → in. Thử thêm một đơn → bàn giao → **Giao thất bại** (khách từ chối nhận) → tồn kho được hoàn. Đơn mẫu **DH005** (chuyển khoản, chưa nhận tiền) dùng để demo bước 4 nếu cần. Khách mở **Đơn hàng của tôi** xem/in lại hóa đơn.
6. Duyệt **DH003** (đặt 10 Clean Code, tồn 5) → báo "Không đủ hàng".
7. Tra cứu hóa đơn tháng 10/2026 → vào **Tổng quan** xem doanh thu, top sách bán chạy (chọn "Năm nay").
8. `khach02` đặt 1 cuốn COD rồi tự hủy ở "Đơn hàng của tôi".
9. Thử đăng nhập `khach03` (bị khóa) và đăng nhập `nv01` sai mật khẩu.
10. `admin` đăng nhập ở `/admin/login` → **Tổng quan** (có cảnh báo nếu ≥ 5 lần đăng nhập thất bại) → **Nhật ký hệ thống** lọc "Duyệt đơn" để biết nhân viên nào đã duyệt → **Tài khoản**: thêm `nv02` → đổi vai trò → khóa → mở khóa → xem lại nhật ký.
