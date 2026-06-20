package com.shario.repository;

import com.shario.entity.ProductImageEntity;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Persistence access for product images.
 */
public interface ProductImageRepository extends JpaRepository<ProductImageEntity, UUID> {

    @Modifying
    @Query("DELETE FROM ProductImageEntity pi WHERE pi.product.id = :productId")
    void deleteByProductId(@Param("productId") UUID productId);
}
