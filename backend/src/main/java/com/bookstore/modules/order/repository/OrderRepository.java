package com.bookstore.modules.order.repository;

import com.bookstore.common.enums.OrderStatus;
import com.bookstore.common.enums.PaymentStatus;
import com.bookstore.modules.order.entity.Order;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, String>, JpaSpecificationExecutor<Order> {

    @EntityGraph(attributePaths = {"user", "khuyenMai", "items", "items.book"})
    Optional<Order> findWithDetailsByMaDon(String maDon);

    /**
     * QĐ-2: chuyển trạng thái có điều kiện. Trả về 0 nếu đơn đã bị người khác xử lý trước.
     * Câu UPDATE này kích hoạt trigger trg_DonHang_CapNhatKho (trừ / hoàn kho).
     * clearAutomatically để lần đọc sau lấy lại SoLuongTon mới do trigger cập nhật.
     */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update DonHang o set o.trangThai = :to where o.maDon = :maDon and o.trangThai = :from")
    int updateStatus(@Param("maDon") String maDon, @Param("from") OrderStatus from, @Param("to") OrderStatus to);

    /**
     * Xác nhận đã nhận tiền chuyển khoản – chỉ đổi TrangThaiTT nên trigger kho không làm gì.
     * Điều kiện "chưa hủy và đang chưa thanh toán" để tránh xác nhận trùng.
     */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update DonHang o set o.trangThaiTT = :to where o.maDon = :maDon and o.trangThaiTT = :from "
            + "and o.trangThai <> :cancelled")
    int updatePaymentStatus(@Param("maDon") String maDon, @Param("from") PaymentStatus from,
                            @Param("to") PaymentStatus to, @Param("cancelled") OrderStatus cancelled);

    /**
     * Hủy đơn (nhân viên hủy, khách tự hủy, giao thất bại): đổi trạng thái, thanh toán và lưu lý do trong một câu UPDATE.
     * Trả về 0 nếu đơn vừa bị xử lý song song. Trigger hoàn kho nếu trước đó Đã duyệt / Đang giao.
     */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update DonHang o set o.trangThai = :cancelled, o.trangThaiTT = :toPayment, o.lyDoHuy = :lyDo "
            + "where o.maDon = :maDon and o.trangThai = :fromStatus and o.trangThaiTT = :fromPayment")
    int cancelOrder(@Param("maDon") String maDon,
                    @Param("fromStatus") OrderStatus fromStatus,
                    @Param("fromPayment") PaymentStatus fromPayment,
                    @Param("cancelled") OrderStatus cancelled,
                    @Param("toPayment") PaymentStatus toPayment,
                    @Param("lyDo") String lyDo);

    /**
     * Đổi trạng thái thanh toán của đơn đã hủy: Chờ hoàn tiền → Đã hoàn tiền, hoặc
     * Chưa thanh toán → Chờ hoàn tiền (khách đã chuyển khoản rồi mới hủy). Không đổi kho.
     */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update DonHang o set o.trangThaiTT = :toPayment "
            + "where o.maDon = :maDon and o.trangThai = :cancelled and o.trangThaiTT = :fromPayment")
    int updateRefundStatus(@Param("maDon") String maDon,
                           @Param("cancelled") OrderStatus cancelled,
                           @Param("fromPayment") PaymentStatus fromPayment,
                           @Param("toPayment") PaymentStatus toPayment);

    /**
     * Giao thành công: Đang giao → Hoàn thành và ghi nhận đã thanh toán (COD thu tiền khi giao).
     * Trả về 0 nếu đơn không còn ở trạng thái đang giao (vừa bị xử lý song song). Không đổi kho.
     */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update DonHang o set o.trangThai = :completed, o.trangThaiTT = :paid "
            + "where o.maDon = :maDon and o.trangThai = :shipping")
    int completeIfShipping(@Param("maDon") String maDon,
                           @Param("shipping") OrderStatus shipping,
                           @Param("completed") OrderStatus completed,
                           @Param("paid") PaymentStatus paid);

    boolean existsByKhuyenMaiMaKM(String maKM);
}
