package com.bookstore.common.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ErrorCode {
    VALIDATION_ERROR(HttpStatus.BAD_REQUEST, "Dữ liệu không hợp lệ"),
    PROMOTION_INVALID(HttpStatus.BAD_REQUEST, "Mã khuyến mãi không tồn tại hoặc đã hết hạn"),
    INSUFFICIENT_PAYMENT(HttpStatus.BAD_REQUEST, "Tiền khách đưa không đủ để thanh toán"),
    PASSWORD_MISMATCH(HttpStatus.BAD_REQUEST, "Mật khẩu xác nhận không khớp"),
    WRONG_PASSWORD(HttpStatus.BAD_REQUEST, "Mật khẩu hiện tại không đúng"),
    SELF_ACTION_FORBIDDEN(HttpStatus.BAD_REQUEST, "Không thể thực hiện thao tác này với chính tài khoản của bạn"),
    LAST_ADMIN(HttpStatus.BAD_REQUEST, "Hệ thống phải còn ít nhất một Admin đang hoạt động"),
    ADDRESS_REQUIRED(HttpStatus.BAD_REQUEST, "Vui lòng chọn hoặc nhập địa chỉ giao hàng"),
    ADDRESS_LIMIT(HttpStatus.BAD_REQUEST, "Sổ địa chỉ chỉ lưu được tối đa 10 địa chỉ"),

    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "Bạn cần đăng nhập để tiếp tục"),
    INVALID_CREDENTIALS(HttpStatus.UNAUTHORIZED, "Tên đăng nhập hoặc mật khẩu không đúng"),
    ACCOUNT_LOCKED(HttpStatus.FORBIDDEN, "Tài khoản đã bị khóa, vui lòng liên hệ quản trị viên"),
    FORBIDDEN(HttpStatus.FORBIDDEN, "Bạn không có quyền thực hiện chức năng này"),

    NOT_FOUND(HttpStatus.NOT_FOUND, "Không tìm thấy dữ liệu"),

    USERNAME_EXISTS(HttpStatus.CONFLICT, "Tên đăng nhập đã tồn tại"),
    CCCD_EXISTS(HttpStatus.CONFLICT, "Số CCCD đã được dùng cho tài khoản khác"),
    ADDRESS_DUPLICATE(HttpStatus.CONFLICT, "Địa chỉ này đã có trong sổ địa chỉ"),
    BOOK_ID_EXISTS(HttpStatus.CONFLICT, "Mã sách đã tồn tại"),
    PROMOTION_ID_EXISTS(HttpStatus.CONFLICT, "Mã khuyến mãi đã tồn tại"),
    BOOK_IN_USE(HttpStatus.CONFLICT, "Sách đã có trong đơn hàng, không thể xóa"),
    PROMOTION_IN_USE(HttpStatus.CONFLICT, "Mã khuyến mãi đã được dùng trong đơn hàng, không thể xóa"),
    OUT_OF_STOCK(HttpStatus.CONFLICT, "Không đủ hàng"),
    ORDER_STATUS_CONFLICT(HttpStatus.CONFLICT, "Trạng thái đơn hàng không cho phép thao tác này"),
    ORDER_HAS_INVOICE(HttpStatus.CONFLICT, "Đơn hàng đã lập hóa đơn, không thể hủy"),
    PAYMENT_REQUIRED(HttpStatus.CONFLICT, "Đơn chuyển khoản cần xác nhận đã nhận tiền trước khi duyệt"),
    PAYMENT_CONFLICT(HttpStatus.CONFLICT, "Trạng thái thanh toán không cho phép thao tác này"),
    INVOICE_EXISTS(HttpStatus.CONFLICT, "Đơn hàng này đã được lập hóa đơn"),
    DATA_CONFLICT(HttpStatus.CONFLICT, "Dữ liệu vi phạm ràng buộc"),

    INTERNAL_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Lỗi hệ thống, vui lòng thử lại sau");

    private final HttpStatus status;
    private final String defaultMessage;

    ErrorCode(HttpStatus status, String defaultMessage) {
        this.status = status;
        this.defaultMessage = defaultMessage;
    }
}
