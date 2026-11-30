package com.bookstore.common.exception;

public class ResourceNotFoundException extends BusinessException {

    public ResourceNotFoundException(String resource, String id) {
        super(ErrorCode.NOT_FOUND, "Không tìm thấy " + resource + " có mã " + id);
    }
}
