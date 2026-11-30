package com.bookstore.common.entity;

import jakarta.persistence.MappedSuperclass;
import jakarta.persistence.PostLoad;
import jakarta.persistence.PostPersist;
import jakarta.persistence.Transient;
import org.springframework.data.domain.Persistable;

/**
 * Các bảng dùng khóa chính dạng chuỗi do ứng dụng tự gán (TK001, DH001...).
 * Persistable giúp Spring Data gọi persist() thay vì merge() (tránh SELECT thừa) khi lưu bản ghi mới.
 */
@MappedSuperclass
public abstract class AssignedIdEntity implements Persistable<String> {

    @Transient
    private boolean isNew = true;

    @Override
    public boolean isNew() {
        return isNew;
    }

    @PostLoad
    @PostPersist
    void markNotNew() {
        this.isNew = false;
    }
}
