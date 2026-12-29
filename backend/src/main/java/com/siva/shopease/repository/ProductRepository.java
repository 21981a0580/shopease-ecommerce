package com.siva.shopease.repository;

import com.siva.shopease.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    long countByCategoryId(Long categoryId);

    @Query("""
        SELECT p FROM Product p
        WHERE (:includeInactive = true OR p.active = true)
          AND (:categoryId IS NULL OR p.category.id = :categoryId)
          AND (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(p.description) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY p.id DESC
    """)
    List<Product> searchProducts(
            @Param("categoryId") Long categoryId,
            @Param("search") String search,
            @Param("includeInactive") boolean includeInactive
    );
}
