package com.bookstore.common.enums;

/** Mã hành động ghi vào NHAT_KY_HE_THONG.HanhDong (nhãn tiếng Việt hiển thị ở frontend). */
public enum AuditAction {
    // Đăng nhập & tài khoản cá nhân
    LOGIN_SUCCESS,
    LOGIN_FAILED,
    REGISTER,
    PROFILE_UPDATE,
    PASSWORD_CHANGE,

    // Admin quản lý tài khoản
    USER_CREATE,
    USER_UPDATE,
    USER_ROLE_CHANGE,
    USER_RESET_PASSWORD,
    USER_LOCK,
    USER_UNLOCK,

    // Đơn hàng & thanh toán
    ORDER_CREATE,
    ORDER_CANCEL_BY_CUSTOMER,
    ORDER_APPROVE,
    ORDER_CANCEL,
    ORDER_SHIP,
    ORDER_DELIVERY_FAILED,
    PAYMENT_CONFIRM,
    PAYMENT_REFUND,
    INVOICE_CREATE,

    // Danh mục
    BOOK_CREATE,
    BOOK_UPDATE,
    BOOK_DELETE,
    PROMOTION_CREATE,
    PROMOTION_UPDATE,
    PROMOTION_DELETE
}
