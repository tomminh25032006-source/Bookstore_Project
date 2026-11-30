package com.bookstore.modules.promotion.repository;

import com.bookstore.modules.promotion.entity.Promotion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface PromotionRepository extends JpaRepository<Promotion, String> {

    List<Promotion> findAllByOrderByNgayHetHanDesc();

    List<Promotion> findByNgayHetHanGreaterThanEqualOrderByNgayHetHanAsc(LocalDate date);
}
