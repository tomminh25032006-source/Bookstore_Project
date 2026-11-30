package com.bookstore.modules.order.repository;

import com.bookstore.modules.order.entity.OrderItem;
import com.bookstore.modules.order.entity.OrderItemId;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderItemRepository extends JpaRepository<OrderItem, OrderItemId> {

    boolean existsByIdMaSach(String maSach);
}
