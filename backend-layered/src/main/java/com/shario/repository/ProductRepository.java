package com.shario.repository;

import com.shario.entity.ProductEntity;
import com.shario.entity.ProductStatus;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

/**
 * Persistence access for products and product search.
 */
public interface ProductRepository extends JpaRepository<ProductEntity, UUID>, JpaSpecificationExecutor<ProductEntity> {

    long countByOwnerId(UUID ownerId);

    long countByStatus(ProductStatus status);

    @org.springframework.data.jpa.repository.Query("SELECT p.category.id, COUNT(p) FROM ProductEntity p WHERE p.status = :status GROUP BY p.category.id")
    java.util.List<Object[]> countProductsGroupedByCategory(@org.springframework.data.repository.query.Param("status") ProductStatus status);

    java.util.List<ProductEntity> findByOwnerEmailOrderByCreatedAtDesc(String email);

    org.springframework.data.domain.Page<ProductEntity> findByStatusOrderByCreatedAtDesc(ProductStatus status, org.springframework.data.domain.Pageable pageable);
}
