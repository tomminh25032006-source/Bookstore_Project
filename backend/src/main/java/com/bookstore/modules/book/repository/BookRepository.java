package com.bookstore.modules.book.repository;

import com.bookstore.modules.book.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface BookRepository extends JpaRepository<Book, String>, JpaSpecificationExecutor<Book> {

    @Query("select distinct b.theLoai from Book b order by b.theLoai")
    List<String> findAllCategories();

    List<Book> findBySoLuongTonLessThanEqualOrderBySoLuongTonAscMaSachAsc(int threshold);
}
