package com.bookstore;

import com.bookstore.common.enums.AccountStatus;
import com.bookstore.common.enums.Role;
import com.bookstore.modules.book.entity.Book;
import com.bookstore.modules.book.repository.BookRepository;
import com.bookstore.modules.promotion.entity.Promotion;
import com.bookstore.modules.promotion.repository.PromotionRepository;
import com.bookstore.modules.user.entity.User;
import com.bookstore.modules.user.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestInstance;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Kiểm thử tích hợp toàn bộ luồng qua HTTP trên H2 (chế độ MSSQLServer).
 * Lưu ý: H2 không có trigger trg_DonHang_CapNhatKho nên tồn kho không đổi khi duyệt – phần đó cần
 * kiểm thử trên SQL Server thật (database/scripts/07_report_queries.sql).
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class ApiSmokeTest {

    @Autowired
    private MockMvc mvc;
    @Autowired
    private ObjectMapper json;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private BookRepository bookRepository;
    @Autowired
    private PromotionRepository promotionRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeAll
    void seed() {
        String hash = passwordEncoder.encode("123456");
        userRepository.save(user("TK001", "admin", hash, Role.ADMIN));
        userRepository.save(user("TK002", "nv01", hash, Role.STAFF));
        userRepository.save(user("TK003", "khach01", hash, Role.CUSTOMER));
        userRepository.save(user("TK004", "khach02", hash, Role.CUSTOMER));

        bookRepository.save(Book.builder().maSach("S002").tenSach("Nhà Giả Kim").theLoai("Tiểu thuyết")
                .tacGia("Paulo Coelho").giaBia(BigDecimal.valueOf(79000)).soLuongTon(40).build());
        bookRepository.save(Book.builder().maSach("S005").tenSach("Sapiens").theLoai("Lịch sử")
                .tacGia("Yuval Noah Harari").giaBia(BigDecimal.valueOf(189000)).soLuongTon(25).build());
        bookRepository.save(Book.builder().maSach("S006").tenSach("Clean Code").theLoai("Công nghệ thông tin")
                .tacGia("Robert C. Martin").giaBia(BigDecimal.valueOf(450000)).soLuongTon(5).build());

        Promotion km = new Promotion();
        km.setMaKM("KM10");
        km.setPhanTramGiam(BigDecimal.TEN);
        km.setNgayHetHan(LocalDate.now().plusMonths(1));
        promotionRepository.save(km);
        Promotion expired = new Promotion();
        expired.setMaKM("KM20");
        expired.setPhanTramGiam(BigDecimal.valueOf(20));
        expired.setNgayHetHan(LocalDate.now().minusDays(1));
        promotionRepository.save(expired);
    }

    @Test
    void luongMuaHang_datDuyetLapHoaDon() throws Exception {
        String khach = login("khach01");
        String nv = login("nv01");

        // Tra cứu công khai: tìm theo tên + lọc khoảng giá, có phân trang
        mvc.perform(get("/api/books").param("keyword", "Nhà").param("minPrice", "50000").param("maxPrice", "100000"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].maSach").value("S002"))
                .andExpect(jsonPath("$.data.totalItems").value(1));

        // Mã hết hạn bị từ chối
        call(post("/api/promotions/validate"), khach, "{\"maKM\":\"KM20\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("PROMOTION_INVALID"));

        // Đặt hàng: (79.000 + 189.000) − 10% = 241.200
        JsonNode order = body(call(post("/api/orders"), khach,
                "{\"items\":[{\"maSach\":\"S002\",\"soLuong\":1},{\"maSach\":\"S005\",\"soLuong\":1}],\"maKM\":\"km10\","
                        + COD_DELIVERY + "}")
                .andExpect(status().isCreated()));
        String maDon = order.at("/data/maDon").asText();
        assertThat(maDon).startsWith("DH");
        assertThat(order.at("/data/trangThai").asText()).isEqualTo("PENDING");
        assertThat(order.at("/data/tongTien").decimalValue()).isEqualByComparingTo("241200");
        assertThat(order.at("/data/giaoHang/diaChi").asText())
                .isEqualTo("273 An Dương Vương, Phường Chợ Quán, TP. Hồ Chí Minh");
        assertThat(order.at("/data/trangThaiTT").asText()).isEqualTo("UNPAID");

        // Người mua khác không xem được đơn này
        call(get("/api/orders/my/" + maDon), login("khach02"), null).andExpect(status().isNotFound());

        // Người mua không gọi được API nhân viên
        call(get("/api/staff/orders"), khach, null).andExpect(status().isForbidden());

        // Chưa duyệt thì chưa lập hóa đơn được
        call(post("/api/staff/invoices"), nv, "{\"maDon\":\"" + maDon + "\"}")
                .andExpect(status().isConflict());

        // Nhân viên duyệt
        call(patch("/api/staff/orders/" + maDon + "/approve"), nv, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.trangThai").value("APPROVED"));

        // Duyệt lần 2 -> xung đột trạng thái
        call(patch("/api/staff/orders/" + maDon + "/approve"), nv, null)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("ORDER_STATUS_CONFLICT"));

        // Đã duyệt nhưng chưa bàn giao vận chuyển thì chưa lập hóa đơn được
        call(post("/api/staff/invoices"), nv, "{\"maDon\":\"" + maDon + "\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("ORDER_STATUS_CONFLICT"));

        // Bàn giao vận chuyển -> Đang giao
        call(patch("/api/staff/orders/" + maDon + "/ship"), nv, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.trangThai").value("SHIPPING"));

        // Đang giao thì không hủy trực tiếp được
        call(patch("/api/staff/orders/" + maDon + "/cancel"), nv, "{\"lyDo\":\"Khách yêu cầu hủy\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("ORDER_STATUS_CONFLICT"));

        // Giao thành công: lập hóa đơn COD (thu đủ tiền mặt) -> Hoàn thành
        JsonNode invoice = body(call(post("/api/staff/invoices"), nv,
                "{\"maDon\":\"" + maDon + "\"}").andExpect(status().isCreated()));
        assertThat(invoice.at("/data/tongTien").decimalValue()).isEqualByComparingTo("241200");
        assertThat(invoice.at("/data/nguoiLap").asText()).isEqualTo("nv01");
        assertThat(invoice.at("/data/order/trangThai").asText()).isEqualTo("COMPLETED");
        assertThat(invoice.at("/data/order/trangThaiTT").asText()).isEqualTo("PAID");
        String maHoaDon = invoice.at("/data/maHoaDon").asText();

        // Khách xem được hóa đơn của mình; khách khác bị chặn
        call(get("/api/orders/my/" + maDon + "/invoice"), khach, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.maHoaDon").value(maHoaDon))
                .andExpect(jsonPath("$.data.nguoiLap").value("nv01"));
        call(get("/api/orders/my/" + maDon + "/invoice"), login("khach02"), null)
                .andExpect(status().isNotFound());

        // Sửa % giảm của KM10 lên 50% không làm thay đổi đơn cũ DH đã đặt
        call(put("/api/staff/promotions/KM10"), nv,
                "{\"maKM\":\"KM10\",\"phanTramGiam\":50,\"ngayHetHan\":\"" + LocalDate.now().plusMonths(1) + "\"}")
                .andExpect(status().isOk());
        call(get("/api/orders/my/" + maDon), khach, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.tongTien").value(241200))
                .andExpect(jsonPath("$.data.khuyenMai.phanTramGiam").value(10));
        call(put("/api/staff/promotions/KM10"), nv,
                "{\"maKM\":\"KM10\",\"phanTramGiam\":10,\"ngayHetHan\":\"" + LocalDate.now().plusMonths(1) + "\"}")
                .andExpect(status().isOk());

        // Đơn đã hoàn thành không hủy được
        call(patch("/api/staff/orders/" + maDon + "/cancel"), nv, "{\"lyDo\":\"Khách yêu cầu hủy\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("ORDER_STATUS_CONFLICT"));

        // Tra cứu hóa đơn theo ngày hôm nay + xem chi tiết để in
        call(get("/api/staff/invoices").param("from", LocalDate.now().toString())
                .param("to", LocalDate.now().toString()), nv, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].maHoaDon").value(maHoaDon));
        call(get("/api/staff/invoices/" + maHoaDon), nv, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.order.items.length()").value(2));

        // Danh sách đơn của nhân viên kèm mã hóa đơn
        call(get("/api/staff/orders").param("keyword", maDon), nv, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].maHoaDon").value(maHoaDon));

        // Báo cáo tổng quan + top sách bán chạy (đồng bộ theo HOA_DON)
        call(get("/api/staff/reports/summary"), nv, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.soHoaDon").isNumber());
        call(get("/api/staff/reports/top-books"), nv, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].maSach").isNotEmpty());

        // Nhật ký ghi lại việc nhân viên duyệt đơn này
        call(get("/api/admin/logs").param("hanhDong", "ORDER_APPROVE").param("keyword", maDon), login("admin"), null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].tenDangNhap").value("nv01"))
                .andExpect(jsonPath("$.data.items[0].maDoiTuong").value(maDon));
    }

    @Test
    void chuyenKhoan_phaiXacNhanTienTruocKhiDuyet_vaLuongHoanTienKhiHuy() throws Exception {
        String khach = login("khach01");
        String nv = login("nv01");

        // Dùng địa chỉ trong sổ địa chỉ
        String maDC = body(call(post("/api/profile/addresses"), khach,
                "{\"tenNguoiNhan\":\"Nguyễn Văn An\",\"soDienThoai\":\"0912345678\",\"diaChiCuThe\":\"12 Nguyễn Văn Bảo\","
                        + "\"phuongXa\":\"Phường Hạnh Thông\",\"tinhThanh\":\"TP. Hồ Chí Minh\"}")
                .andExpect(status().isCreated())).at("/data/maDC").asText();

        String maDon = body(call(post("/api/orders"), khach,
                "{\"items\":[{\"maSach\":\"S002\",\"soLuong\":1}],\"maDC\":\"" + maDC
                        + "\",\"phuongThucTT\":\"BANK_TRANSFER\",\"ghiChu\":\"Gọi trước khi giao\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.giaoHang.diaChi").value("12 Nguyễn Văn Bảo, Phường Hạnh Thông, TP. Hồ Chí Minh"))
                .andExpect(jsonPath("$.data.phuongThucTT").value("BANK_TRANSFER"))).at("/data/maDon").asText();

        call(patch("/api/staff/orders/" + maDon + "/approve"), nv, null)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("PAYMENT_REQUIRED"));

        call(patch("/api/staff/orders/" + maDon + "/confirm-payment"), nv, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.trangThaiTT").value("PAID"));

        call(patch("/api/staff/orders/" + maDon + "/approve"), nv, null).andExpect(status().isOk());

        // Đã duyệt thì người mua không tự hủy được nữa (phải liên hệ nhà sách)
        call(patch("/api/orders/my/" + maDon + "/cancel"), khach, "{\"lyDo\":\"Khách yêu cầu hủy\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("ORDER_STATUS_CONFLICT"));

        call(patch("/api/staff/orders/" + maDon + "/ship"), nv, null).andExpect(status().isOk());

        call(post("/api/staff/invoices"), nv, "{\"maDon\":\"" + maDon + "\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.order.trangThai").value("COMPLETED"))
                .andExpect(jsonPath("$.data.tongTien").value(79000))
                .andExpect(jsonPath("$.data.nguoiLap").value("nv01"))
                .andExpect(jsonPath("$.data.order.ghiChu").value("Gọi trước khi giao"));

        // Luồng hủy đơn chuyển khoản đã nhận tiền -> Chờ hoàn tiền -> Xác nhận đã hoàn tiền
        String maDonHuy = body(call(post("/api/orders"), khach,
                "{\"items\":[{\"maSach\":\"S002\",\"soLuong\":1}],\"maDC\":\"" + maDC
                        + "\",\"phuongThucTT\":\"BANK_TRANSFER\"}")
                .andExpect(status().isCreated())).at("/data/maDon").asText();
        call(patch("/api/staff/orders/" + maDonHuy + "/confirm-payment"), nv, null).andExpect(status().isOk());
        call(patch("/api/staff/orders/" + maDonHuy + "/cancel"), nv, "{\"lyDo\":\"Khách yêu cầu hủy\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.trangThai").value("CANCELLED"))
                .andExpect(jsonPath("$.data.trangThaiTT").value("PENDING_REFUND"));
        call(patch("/api/staff/orders/" + maDonHuy + "/confirm-refund"), nv, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.trangThaiTT").value("REFUNDED"));
        call(get("/api/admin/logs").param("hanhDong", "PAYMENT_REFUND").param("keyword", maDonHuy), login("admin"), null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].maDoiTuong").value(maDonHuy));

        // Người mua tự hủy đơn chờ duyệt đã xác nhận tiền -> Chờ hoàn tiền
        String maDonKhachHuy = datDonChuyenKhoan(khach, maDC);
        call(patch("/api/staff/orders/" + maDonKhachHuy + "/confirm-payment"), nv, null).andExpect(status().isOk());
        call(patch("/api/orders/my/" + maDonKhachHuy + "/cancel"), khach, "{\"lyDo\":\"Khách yêu cầu hủy\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.trangThai").value("CANCELLED"))
                .andExpect(jsonPath("$.data.trangThaiTT").value("PENDING_REFUND"));

        // Khách chuyển tiền rồi tự hủy trước khi NV xác nhận -> NV xác nhận tiền -> Chờ hoàn tiền
        String maDonTreo = datDonChuyenKhoan(khach, maDC);
        call(patch("/api/orders/my/" + maDonTreo + "/cancel"), khach, "{\"lyDo\":\"Khách yêu cầu hủy\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.trangThaiTT").value("UNPAID"));
        call(patch("/api/staff/orders/" + maDonTreo + "/confirm-payment"), nv, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.trangThai").value("CANCELLED"))
                .andExpect(jsonPath("$.data.trangThaiTT").value("PENDING_REFUND"));

        // Giao thất bại đơn chuyển khoản đã trả -> Đã hủy, Chờ hoàn tiền, có nhật ký
        String maDonThatBai = datDonChuyenKhoan(khach, maDC);
        call(patch("/api/staff/orders/" + maDonThatBai + "/confirm-payment"), nv, null).andExpect(status().isOk());
        call(patch("/api/staff/orders/" + maDonThatBai + "/approve"), nv, null).andExpect(status().isOk());
        call(patch("/api/staff/orders/" + maDonThatBai + "/delivery-failed"), nv, "{\"lyDo\":\"Khách từ chối nhận\"}")
                .andExpect(status().isConflict());
        call(patch("/api/staff/orders/" + maDonThatBai + "/ship"), nv, null).andExpect(status().isOk());
        call(patch("/api/staff/orders/" + maDonThatBai + "/delivery-failed"), nv, "{\"lyDo\":\"\"}")
                .andExpect(status().isBadRequest());
        call(patch("/api/staff/orders/" + maDonThatBai + "/delivery-failed"), nv, "{\"lyDo\":\"Khách từ chối nhận\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.trangThai").value("CANCELLED"))
                .andExpect(jsonPath("$.data.trangThaiTT").value("PENDING_REFUND"))
                .andExpect(jsonPath("$.data.lyDoHuy").value("Khách từ chối nhận"));
        call(get("/api/admin/logs").param("hanhDong", "ORDER_DELIVERY_FAILED").param("keyword", maDonThatBai),
                login("admin"), null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].maDoiTuong").value(maDonThatBai));
    }

    private String datDonChuyenKhoan(String khach, String maDC) throws Exception {
        return body(call(post("/api/orders"), khach,
                "{\"items\":[{\"maSach\":\"S002\",\"soLuong\":1}],\"maDC\":\"" + maDC
                        + "\",\"phuongThucTT\":\"BANK_TRANSFER\"}")
                .andExpect(status().isCreated())).at("/data/maDon").asText();
    }

    @Test
    void hoSo_vaSoDiaChi() throws Exception {
        String khach = login("khach02");

        call(put("/api/profile"), khach, "{\"hoTen\":\"Lê Thị Bình\",\"soDienThoai\":\"0987654321\",\"email\":\"binh@gmail.com\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.hoTen").value("Lê Thị Bình"));
        call(put("/api/profile"), khach, "{\"soDienThoai\":\"12345\"}")
                .andExpect(status().isBadRequest());

        String first = body(call(post("/api/profile/addresses"), khach, address("45 Trần Phú", false))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.macDinh").value(true))).at("/data/maDC").asText();
        String second = body(call(post("/api/profile/addresses"), khach, address("10 Lê Lợi", true))
                .andExpect(status().isCreated())).at("/data/maDC").asText();

        // Địa chỉ mặc định mới lên đầu, địa chỉ cũ bỏ mặc định
        call(get("/api/profile/addresses"), khach, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].maDC").value(second))
                .andExpect(jsonPath("$.data[1].macDinh").value(false));

        // Xóa địa chỉ mặc định -> địa chỉ còn lại thành mặc định
        call(delete("/api/profile/addresses/" + second), khach, null).andExpect(status().isOk());
        call(get("/api/profile/addresses"), khach, null)
                .andExpect(jsonPath("$.data[0].maDC").value(first))
                .andExpect(jsonPath("$.data[0].macDinh").value(true));

        // Nhân viên không có sổ địa chỉ, nhưng vẫn xem / sửa được hồ sơ của mình
        call(get("/api/profile/addresses"), login("nv01"), null).andExpect(status().isForbidden());
        call(get("/api/profile"), login("nv01"), null).andExpect(status().isOk());

        // Đổi mật khẩu sai mật khẩu cũ
        call(put("/api/auth/change-password"), khach, "{\"matKhauCu\":\"sai\",\"matKhauMoi\":\"1234567\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("WRONG_PASSWORD"));
    }

    @Test
    void datHangVuotTon_vaNguoiMuaTuHuyDonChoDuyet() throws Exception {
        String khach = login("khach02");

        call(post("/api/orders"), khach, "{\"items\":[{\"maSach\":\"S006\",\"soLuong\":10}]," + COD_DELIVERY + "}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("OUT_OF_STOCK"))
                .andExpect(jsonPath("$.details[0].ton").value(5));

        // Thiếu địa chỉ giao hàng
        call(post("/api/orders"), khach, "{\"items\":[{\"maSach\":\"S006\",\"soLuong\":1}],\"phuongThucTT\":\"COD\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("ADDRESS_REQUIRED"));

        String maDon = body(call(post("/api/orders"), khach,
                "{\"items\":[{\"maSach\":\"S006\",\"soLuong\":1}]," + COD_DELIVERY + "}")
                .andExpect(status().isCreated())).at("/data/maDon").asText();

        // Hủy phải có lý do
        call(patch("/api/orders/my/" + maDon + "/cancel"), khach, "{}")
                .andExpect(status().isBadRequest());
        call(patch("/api/orders/my/" + maDon + "/cancel"), khach, null)
                .andExpect(status().isBadRequest());

        call(patch("/api/orders/my/" + maDon + "/cancel"), khach, "{\"lyDo\":\"Khách yêu cầu hủy\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.trangThai").value("CANCELLED"))
                .andExpect(jsonPath("$.data.lyDoHuy").value("Khách yêu cầu hủy"));

        call(get("/api/orders/my").param("trangThai", "CANCELLED"), khach, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].maDon").value(maDon));
    }

    @Test
    void admin_khoaTaiKhoan_vaPhanQuyen() throws Exception {
        String admin = login("admin");

        mvc.perform(get("/api/admin/users")).andExpect(status().isUnauthorized());
        call(get("/api/admin/users"), login("nv01"), null).andExpect(status().isForbidden());

        String maTK = body(call(post("/api/admin/users"), admin,
                "{\"tenDangNhap\":\"nv02\",\"matKhau\":\"123456\",\"vaiTro\":\"STAFF\"}")
                .andExpect(status().isCreated())).at("/data/maTK").asText();

        call(post("/api/admin/users"), admin, "{\"tenDangNhap\":\"nv02\",\"matKhau\":\"123456\",\"vaiTro\":\"STAFF\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("USERNAME_EXISTS"));

        call(patch("/api/admin/users/" + maTK + "/role"), admin, "{\"vaiTro\":\"CUSTOMER\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.vaiTro").value("CUSTOMER"));

        String tokenBeforeLock = login("nv02");
        call(patch("/api/admin/users/" + maTK + "/lock"), admin, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.trangThai").value("LOCKED"));

        // Bị khóa: không đăng nhập được, token cũ cũng mất hiệu lực ngay
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tenDangNhap\":\"nv02\",\"matKhau\":\"123456\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCOUNT_LOCKED"));
        call(get("/api/auth/me"), tokenBeforeLock, null).andExpect(status().isUnauthorized());

        // Admin không tự khóa chính mình
        call(patch("/api/admin/users/TK001/lock"), admin, null).andExpect(status().isBadRequest());

        call(patch("/api/admin/users/" + maTK + "/unlock"), admin, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.trangThai").value("ACTIVE"));
    }

    @Test
    void dangKy_luonLaNguoiMuaHang() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tenDangNhap\":\"khachmoi\",\"matKhau\":\"123456\",\"xacNhanMatKhau\":\"123456\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.vaiTro").value("CUSTOMER"));

        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tenDangNhap\":\"a\",\"matKhau\":\"1\",\"xacNhanMatKhau\":\"1\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void admin_tongQuan_vaNhatKyDangNhapThatBai() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tenDangNhap\":\"nv01\",\"matKhau\":\"sai-mat-khau\"}"))
                .andExpect(status().isUnauthorized());
        String admin = login("admin");

        call(get("/api/admin/logs").param("hanhDong", "LOGIN_FAILED").param("keyword", "nv01"), admin, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].noiDung").value("Sai mật khẩu"))
                .andExpect(jsonPath("$.data.items[0].maTK").value("TK002"));

        call(get("/api/admin/overview"), admin, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.tongTaiKhoan").isNumber())
                .andExpect(jsonPath("$.data.theoVaiTro.STAFF").isNumber())
                .andExpect(jsonPath("$.data.hoatDongGanDay").isArray());

        // Nhân viên không xem được nhật ký
        call(get("/api/admin/logs"), login("nv01"), null).andExpect(status().isForbidden());
    }

    // ---------------- helpers ----------------

    private static final String COD_DELIVERY = "\"phuongThucTT\":\"COD\",\"giaoHang\":{\"tenNguoiNhan\":\"Nguyễn Văn An\","
            + "\"soDienThoai\":\"0912345678\",\"diaChiCuThe\":\"273 An Dương Vương\",\"phuongXa\":\"Phường Chợ Quán\","
            + "\"tinhThanh\":\"TP. Hồ Chí Minh\"}";

    private static String address(String street, boolean macDinh) {
        return "{\"tenNguoiNhan\":\"Lê Thị Bình\",\"soDienThoai\":\"0987654321\",\"diaChiCuThe\":\"" + street
                + "\",\"phuongXa\":\"Phường Hải Châu\",\"tinhThanh\":\"TP. Đà Nẵng\",\"macDinh\":" + macDinh + "}";
    }

    private static User user(String id, String username, String hash, Role role) {
        return User.builder().maTK(id).tenDangNhap(username).matKhau(hash).vaiTro(role)
                .trangThaiTK(AccountStatus.ACTIVE).build();
    }

    private String login(String username) throws Exception {
        JsonNode res = body(mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tenDangNhap\":\"" + username + "\",\"matKhau\":\"123456\"}"))
                .andExpect(status().isOk()));
        return res.at("/data/accessToken").asText();
    }

    private ResultActions call(MockHttpServletRequestBuilder request, String token, String content) throws Exception {
        request.header("Authorization", "Bearer " + token);
        if (content != null) {
            request.contentType(MediaType.APPLICATION_JSON).content(content);
        }
        return mvc.perform(request);
    }

    private JsonNode body(ResultActions result) throws Exception {
        return json.readTree(result.andReturn().getResponse().getContentAsByteArray());
    }
}
