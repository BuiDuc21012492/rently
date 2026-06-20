package com.shario.repository;

import com.shario.entity.CategoryEntity;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Persistence access for product categories.
 */
public interface CategoryRepository extends JpaRepository<CategoryEntity, UUID> {
}
